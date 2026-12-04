import XCTest
import SwiftUI
@testable import IOBS

@MainActor final class YourOSTests: XCTestCase {
    func testDraftSurvivesSignInButNeverCrossesAccounts() throws {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: folder) }
        let file = folder.appendingPathComponent("draft.json"), actor = UUID()
        let engine = YourOSStore(file: file)
        engine.draft.answers.doing = "Teach reading"; engine.draft.answers.special = "Playful lessons"; engine.draft.answers.proud = "A student enjoys books"
        engine.draft.suggestions = [.init(framework: "known_for", statement: "I want to be known as the person who makes reading a joy.", why: "Your pride comes from a student enjoying books.")]
        engine.draft.statement = engine.draft.suggestions[0].statement
        XCTAssertTrue(engine.draft.answers.valid)
        engine.reconcile(owner: actor)
        XCTAssertFalse(engine.draft.statement.isEmpty, "An anonymous choice must survive the sign-in step")
        engine.draft.owner = actor
        let restored = YourOSStore(file: file)
        XCTAssertTrue(restored.draft.statement.isEmpty, "A private cached draft must stay hidden until auth restoration finishes")
        restored.reconcile(owner: actor)
        XCTAssertEqual(restored.draft.statement, engine.draft.statement)
        restored.reconcile(owner: UUID())
        XCTAssertTrue(restored.draft.statement.isEmpty); XCTAssertTrue(restored.draft.answers.doing.isEmpty)
    }
    func testQuestionEditsInvalidateRequestsAndSuggestions() {
        var draft = IdentityDraft(); let request = draft.requestID, save = draft.saveID
        draft.suggestions = [.init(framework: "possible", statement: "Because of me, new connections become possible.", why: "Personal connections are your strength.")]; draft.statement = "Old identity"
        draft.changedAnswers()
        XCTAssertTrue(draft.suggestions.isEmpty); XCTAssertTrue(draft.statement.isEmpty); XCTAssertNotEqual(draft.requestID, request); XCTAssertNotEqual(draft.saveID, save)
    }
    private var example: IdentityAnswers {
        IdentityAnswers(subject: "individual", activity: "other", doing: "I organise learning journeys where business leaders meet people building the future", special: "Small groups and candid conversations instead of conference presentations", proud: "Watching a visitor become curious again and question what they thought was possible")
    }
    private var responseData: Data {
        try! JSONEncoder().encode(["suggestions": [
            IdentitySuggestion(framework: "known_for", statement: "I want to be known as the person who makes people curious again.", why: "You are proud of a visitor becoming curious again."),
            IdentitySuggestion(framework: "turn_to", statement: "People turn to me when they need to get out of their bubble.", why: "You create space for candid conversations."),
            IdentitySuggestion(framework: "possible", statement: "Because of me, people can see new ways forward.", why: "You bring people together to explore possibilities.")]])
    }
    func testGenerationSendsAnswersAndDisplaysResponseDespiteRequestIDChurn() async throws {
        let file = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathComponent("draft.json")
        defer { try? FileManager.default.removeItem(at: file.deletingLastPathComponent()) }
        let data = responseData, answers = example
        var engine: YourOSStore!
        var sent = false
        engine = YourOSStore(file: file, send: { request in
            sent = true
            XCTAssertEqual(request.httpMethod, "POST")
            XCTAssertEqual(request.url?.path, "/functions/v1/your-os")
            XCTAssertNotNil(request.value(forHTTPHeaderField: "apikey"))
            let body = try JSONSerialization.jsonObject(with: request.httpBody!) as! [String: Any]
            let payload = body["answers"] as! [String: String]
            XCTAssertEqual(payload["doing"], answers.doing)
            XCTAssertEqual(payload["special"], answers.special)
            XCTAssertEqual(payload["proud"], answers.proud)
            XCTAssertNotNil(UUID(uuidString: body["request_id"] as! String))
            // Text input can settle as keyboard focus ends. A new request ID with
            // identical answers must not silently discard a successful response.
            engine.draft.requestID = UUID()
            return (data, HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: nil)!)
        })
        engine.draft.answers = example; engine.draft.step = 3
        await engine.generate(institute: InstituteStore())
        XCTAssertTrue(sent); XCTAssertNil(engine.error); XCTAssertFalse(engine.busy)
        XCTAssertEqual(engine.draft.suggestions.count, 3)
        XCTAssertTrue(engine.draft.statement.contains("curious again"))
        let controller = UIHostingController(rootView: NavigationStack { YourOSView(engine: engine).environmentObject(InstituteStore()) })
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 402, height: 874)); window.rootViewController = controller; window.isHidden = false
        controller.view.frame = window.bounds; controller.view.layoutIfNeeded()
        let image = UIGraphicsImageRenderer(bounds: controller.view.bounds).image { _ in controller.view.drawHierarchy(in: controller.view.bounds, afterScreenUpdates: true) }
        let attachment = XCTAttachment(image: image); attachment.name = "Native-generation-response"; attachment.lifetime = .keepAlways; add(attachment)
        window.isHidden = true
    }
    func testInvalidAnswersAndHTTPDecodeAndNetworkFailuresAreVisible() async {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: folder) }
        for mode in ["invalid", "http", "decode", "timeout", "changed"] {
            var engine: YourOSStore!
            engine = YourOSStore(file: folder.appendingPathComponent(mode), send: { request in
                if mode == "timeout" { throw URLError(.timedOut) }
                if mode == "changed" { engine.draft.answers.proud = "A different answer" }
                let data = mode == "http" ? Data(#"{"error":"Today’s allowance has been reached.","code":"limited"}"#.utf8) : mode == "changed" ? self.responseData : Data("invalid JSON".utf8)
                return (data, HTTPURLResponse(url: request.url!, statusCode: mode == "http" ? 429 : 200, httpVersion: nil, headerFields: nil)!)
            })
            if mode != "invalid" { engine.draft.answers = example }
            await engine.generate(institute: InstituteStore())
            XCTAssertNotNil(engine.error, "\(mode) must show an error")
            XCTAssertTrue(engine.draft.suggestions.isEmpty); XCTAssertFalse(engine.busy)
        }
    }

    func testLiveNativeGenerationAndVisibleResult() async throws {
        guard ProcessInfo.processInfo.environment["IOBS_LIVE_YOUROS"] == "1" else { throw XCTSkip("Opt-in production network check") }
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: folder) }
        let engine = YourOSStore(file: folder.appendingPathComponent("draft.json"))
        engine.draft.answers = example; engine.draft.answers.activity = "service"; engine.draft.step = 3
        let institute = InstituteStore()
        let controller = UIHostingController(rootView: NavigationStack { YourOSView(engine: engine).environmentObject(institute) })
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 402, height: 874)); window.rootViewController = controller; window.isHidden = false
        controller.view.frame = window.bounds; controller.view.layoutIfNeeded()
        try await Task.sleep(for: .milliseconds(300))
        await engine.generate(institute: institute)
        XCTAssertNil(engine.error, engine.error ?? "")
        XCTAssertEqual(engine.draft.suggestions.count, 3)
        XCTAssertFalse(engine.draft.statement.isEmpty)
        try await Task.sleep(for: .milliseconds(500)); controller.view.layoutIfNeeded()
        let image = UIGraphicsImageRenderer(bounds: controller.view.bounds).image { _ in controller.view.drawHierarchy(in: controller.view.bounds, afterScreenUpdates: true) }
        let attachment = XCTAttachment(image: image); attachment.name = "Native-live-result-iPhone17Pro"; attachment.lifetime = .keepAlways; add(attachment)
        window.isHidden = true
    }

    func testHTTPFailureIsScrolledIntoView() async throws {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: folder) }
        let engine = YourOSStore(file: folder.appendingPathComponent("draft.json"), send: { request in
            return (Data(#"{"error":"Today’s allowance has been reached. Please come back tomorrow.","code":"limited"}"#.utf8), HTTPURLResponse(url: request.url!, statusCode: 429, httpVersion: nil, headerFields: nil)!)
        })
        engine.draft.answers = example; engine.draft.step = 3
        let institute = InstituteStore()
        let controller = UIHostingController(rootView: NavigationStack { YourOSView(engine: engine).environmentObject(institute) })
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 402, height: 874)); window.rootViewController = controller; window.isHidden = false
        controller.view.frame = window.bounds; controller.view.layoutIfNeeded()
        try await Task.sleep(for: .milliseconds(300)); await engine.generate(institute: institute)
        XCTAssertEqual(engine.error, "Today’s allowance has been reached. Please come back tomorrow.")
        try await Task.sleep(for: .milliseconds(500)); controller.view.layoutIfNeeded()
        let image = UIGraphicsImageRenderer(bounds: controller.view.bounds).image { _ in controller.view.drawHierarchy(in: controller.view.bounds, afterScreenUpdates: true) }
        let attachment = XCTAttachment(image: image); attachment.name = "Native-visible-server-error-iPhone17Pro"; attachment.lifetime = .keepAlways; add(attachment)
        window.isHidden = true
    }

}
