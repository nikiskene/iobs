import Foundation
import OSLog
import Supabase

struct IdentityAnswers: Codable, Equatable {
    var subject = "individual"
    var activity = "other"
    var doing = ""
    var special = ""
    var proud = ""
    var valid: Bool { [doing, special, proud].allSatisfy { (2...320).contains($0.trimmingCharacters(in: .whitespacesAndNewlines).count) } }
}
struct IdentitySuggestion: Codable, Equatable { let framework: String; let statement: String; let why: String }
struct SavedIdentity: Codable, Identifiable { let id: UUID; let statement: String; let framework: String; let answers: IdentityAnswers; let updated_at: String }
struct IdentityDraft: Codable {
    var answers = IdentityAnswers()
    var suggestions: [IdentitySuggestion] = []
    var selected = 0
    var statement = ""
    var requestID = UUID()
    var saveID = UUID()
    var owner: UUID?
    var step = 0
    var previous: [String] = []
    mutating func changedAnswers() { suggestions = []; statement = ""; previous = []; requestID = UUID(); saveID = UUID() }
}
@MainActor final class YourOSStore: ObservableObject {
    @Published var draft = IdentityDraft() { didSet { persist() } }
    @Published var saved: [SavedIdentity] = []
    @Published var busy = false
    @Published var saving = false
    @Published var error: String?
    @Published var notice: String?
    private var loadedOwner: UUID?
    private var pendingDraft: IdentityDraft?
    private var epoch = 0
    private let file: URL
    private let send: (URLRequest) async throws -> (Data, URLResponse)
    private let logger = Logger(subsystem: "cc.iobs.companion", category: "YourOS")
    init(file: URL? = nil, send: @escaping (URLRequest) async throws -> (Data, URLResponse) = { try await URLSession.shared.data(for: $0) }) {
        let folder = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("YourOS", isDirectory: true)
        self.file = file ?? folder.appendingPathComponent("draft.json")
        self.send = send
        if let data = try? Data(contentsOf: self.file), let stored = try? JSONDecoder().decode(IdentityDraft.self, from: data), (0...3).contains(stored.step), stored.suggestions.count <= 3, stored.selected >= 0, stored.selected < max(1, stored.suggestions.count), stored.statement.count <= 500, [stored.answers.doing, stored.answers.special, stored.answers.proud].allSatisfy({ $0.count <= 320 }) { if stored.owner == nil { draft = stored } else { pendingDraft = stored } }
        loadedOwner = pendingDraft?.owner ?? draft.owner
    }
    private func persist() {
        do {
            var folder = file.deletingLastPathComponent(); try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            var values = URLResourceValues(); values.isExcludedFromBackup = true; try folder.setResourceValues(values)
            try JSONEncoder().encode(draft).write(to: file, options: [.atomic, .completeFileProtection])
        } catch { /* The active form still works if protected storage is unavailable. */ }
    }
    func reconcile(owner: UUID?) {
        if let stored = pendingDraft { if stored.owner == owner { draft = stored }; pendingDraft = nil }
        if let previous = loadedOwner, previous != owner { epoch += 1; draft = IdentityDraft(); saved = []; notice = nil; error = nil }
        loadedOwner = owner
    }
    func loadSaved(institute: InstituteStore) async {
        guard let id = institute.session?.user.id, let client = institute.client else { saved = []; return }
        do {
            let rows: [SavedIdentity] = try await client.from("your_os_identities").select("id,statement,framework,answers,updated_at").order("updated_at", ascending: false).limit(20).execute().value
            if institute.session?.user.id == id { saved = rows }
        } catch { self.error = "Your saved identities could not be loaded. You can still explore the creator." }
    }
    func generate(institute: InstituteStore, again: Bool = false) async {
        guard !busy else { return }
        guard draft.answers.valid else { error = "Please answer all three questions with at least two characters each."; return }
        busy = true; error = nil; notice = nil; defer { busy = false }
        if again { draft.previous = draft.suggestions.map(\.statement); draft.requestID = UUID() }
        let requestID = draft.requestID, generationEpoch = epoch
        let answers = draft.answers, previous = draft.previous
        struct Request: Encodable { let request_id: UUID; let answers: IdentityAnswers; let previous: [String] }
        struct Response: Decodable { let suggestions: [IdentitySuggestion] }
        struct Failure: Decodable { let error: String; let code: String? }
        do {
            guard let base = IOBSConfig.supabaseURL, let key = IOBSConfig.key else { throw StudioError.message("The identity creator needs its client configuration.") }
            var request = URLRequest(url: base.appendingPathComponent("functions/v1/your-os")); request.httpMethod = "POST"; request.timeoutInterval = 45
            request.setValue("application/json", forHTTPHeaderField: "Content-Type"); request.setValue(key, forHTTPHeaderField: "apikey")
            if let client = institute.client {
                do {
                    let session = try await client.auth.session
                    request.setValue("Bearer " + session.accessToken, forHTTPHeaderField: "Authorization")
                    draft.owner = session.user.id
                } catch AuthError.sessionMissing {
                    if institute.session != nil { throw StudioError.message("Please sign in again before creating your identities. Your answers are still here.") }
                } catch { throw StudioError.message("Your sign-in could not be refreshed. Please try again. Your answers are still here.") }
            }
            guard generationEpoch == epoch else { return }
            guard draft.answers == answers else { throw StudioError.message("Your answers changed. Tap Create my identities again.") }
            request.httpBody = try JSONEncoder().encode(Request(request_id: requestID, answers: answers, previous: previous))
            logger.info("Generation request started: \(requestID.uuidString, privacy: .public)")
            let (data, response) = try await send(request)
            logger.info("Generation response: \((response as? HTTPURLResponse)?.statusCode ?? 0, privacy: .public)")
            guard generationEpoch == epoch else { return }
            guard (response as? HTTPURLResponse)?.statusCode == 200 else {
                let failure = try? JSONDecoder().decode(Failure.self, from: data)
                if failure?.code != "pending" { draft.requestID = UUID() }
                throw StudioError.message(failure?.error ?? "The identity creator could not finish. Please try again.")
            }
            guard draft.answers == answers else { throw StudioError.message("Your answers changed. Tap Create my identities again.") }
            let result: Response
            do { result = try JSONDecoder().decode(Response.self, from: data) }
            catch { throw StudioError.message("The identity creator returned an unreadable response. Please try again.") }
            guard result.suggestions.count == 3, result.suggestions.allSatisfy({ !$0.statement.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }) else { throw StudioError.message("The suggestions could not be completed.") }
            draft.suggestions = result.suggestions; draft.selected = 0; draft.statement = result.suggestions[0].statement; draft.saveID = UUID()
        } catch { if generationEpoch == epoch {
            logger.error("Generation did not complete")
            if let network = error as? URLError {
                self.error = network.code == .timedOut ? "This is taking too long. Please try again. Your answers are still here." : "Couldn’t connect to the identity creator. Check your connection and try again."
            } else { self.error = error.localizedDescription }
        } }
    }
    func save(institute: InstituteStore) async -> Bool {
        guard institute.session != nil, let client = institute.client else { return false }
        let actor = institute.session?.user.id, saveID = draft.saveID
        saving = true; error = nil; notice = nil; defer { saving = false }
        struct Params: Encodable { let p_id: UUID; let p_answers: IdentityAnswers; let p_statement: String; let p_framework: String }
        do {
            let framework = draft.suggestions.indices.contains(draft.selected) ? draft.suggestions[draft.selected].framework : "custom"
            let identity: SavedIdentity = try await client.rpc("save_your_os_identity", params: Params(p_id: draft.saveID, p_answers: draft.answers, p_statement: draft.statement.trimmingCharacters(in: .whitespacesAndNewlines), p_framework: framework)).execute().value
            guard institute.session?.user.id == actor, draft.saveID == saveID else { return false }
            draft.owner = institute.session?.user.id; loadedOwner = draft.owner
            saved.removeAll { $0.id == identity.id }; saved.insert(identity, at: 0); notice = "Saved privately to your profile."; return true
        } catch { self.error = "Your identity could not be saved. Please try again."; return false }
    }
}
