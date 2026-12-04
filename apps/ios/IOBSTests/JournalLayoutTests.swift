import XCTest
import SwiftUI
@testable import IOBS

@MainActor final class JournalLayoutTests: XCTestCase {
    func testJournalPersistenceAccountIsolationAndPortableDataset() throws {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: folder) }
        let journal = JournalStore(directory: folder)
        let first = UUID(), second = UUID()
        journal.load(owner: first)
        var entry = JournalEntry(); entry.moment = "Made time to help a neighbour"; entry.principles = [.offer, .influence]; entry.nextStep = "Check in next week"
        journal.save(entry); XCTAssertNil(journal.error); XCTAssertEqual(journal.entries.count, 1)
        entry.reflection = "They felt able to ask for help"; journal.save(entry)
        XCTAssertEqual(journal.entries.count, 1)
        journal.load(owner: second); XCTAssertTrue(journal.entries.isEmpty)
        journal.load(owner: nil); XCTAssertTrue(journal.entries.isEmpty)
        journal.load(owner: first); XCTAssertEqual(journal.entries.first?.reflection, entry.reflection)
        XCTAssertEqual(journal.count(.offer, from: .distantPast, until: .distantFuture), 1)
        XCTAssertEqual(journal.count(.create, from: .distantPast, until: .distantFuture), 0)
        let export = try journal.export(); defer { try? FileManager.default.removeItem(at: export) }
        let decoder = JSONDecoder(); decoder.dateDecodingStrategy = .iso8601
        let dataset = try decoder.decode(JournalDataset.self, from: Data(contentsOf: export))
        XCTAssertEqual(dataset.schemaVersion, 1); XCTAssertEqual(dataset.entries.first?.principles, [.offer, .influence]); XCTAssertEqual(dataset.entries.first?.nextStep, entry.nextStep)
        try Data("corrupted".utf8).write(to: folder.appendingPathComponent(first.uuidString + ".json"))
        journal.load(owner: first); XCTAssertNotNil(journal.error); XCTAssertTrue(journal.entries.isEmpty)
        journal.save(entry); XCTAssertEqual(try String(contentsOf: folder.appendingPathComponent(first.uuidString + ".json")), "corrupted")
    }
    func testPhoneAndNarrowLayoutsDoNotScrollHorizontally() throws {
        let store = InstituteStore()
        store.stories = [SuccessStory(id: UUID(), company_name: "A beautifully long organisation name that must wrap inside the phone", image_url: nil, description: String(repeating: "A contribution that makes life better. ", count: 15), ray: "community", principles: [:])]
        for width in [320.0, 402.0, 740.0] {
            for (name, view) in [("home", AnyView(DiscoverView())), ("successes", AnyView(StoriesView())), ("journal", AnyView(JournalView())), ("submit", AnyView(SubmitObservationView())), ("chapters", AnyView(ChaptersView())), ("festival", AnyView(FestivalView())), ("create", AnyView(StudioView())), ("settings", AnyView(AccountView())), ("community", AnyView(CommunityVideosView())), ("youros", AnyView(YourOSView()))] {
                let controller = UIHostingController(rootView: NavigationStack { view }.environmentObject(store).tint(InstituteStyle.accent))
                let window = UIWindow(frame: CGRect(x: 0, y: 0, width: width, height: 760)); window.rootViewController = controller; window.isHidden = false
                controller.view.frame = window.bounds; controller.view.layoutIfNeeded()
                RunLoop.main.run(until: Date().addingTimeInterval(0.15)); controller.view.layoutIfNeeded()
                func check(_ view: UIView) {
                    if let scroll = view as? UIScrollView, scroll.bounds.width > 0 {
                        XCTAssertLessThanOrEqual(scroll.contentSize.width, scroll.bounds.width + 1, "\(name) at \(width) points must not overflow horizontally")
                    }
                    view.subviews.forEach(check)
                }
                check(controller.view)
                if width == 402 {
                    let image = UIGraphicsImageRenderer(bounds: controller.view.bounds).image { _ in controller.view.drawHierarchy(in: controller.view.bounds, afterScreenUpdates: true) }
                    let attachment = XCTAttachment(image: image); attachment.name = "iPhone17Pro-\(name)"; attachment.lifetime = .keepAlways; add(attachment)
                }
                window.isHidden = true
            }
        }
    }
}
