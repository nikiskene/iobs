import XCTest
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
}
