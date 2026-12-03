import Foundation
import UIKit

struct CaptionWord: Codable, Equatable, Identifiable {
    var id: Int
    var text: String
    var start: Double
    var duration: Double
}

enum CaptionFont: String, Codable, CaseIterable, Identifiable {
    case bold = "Bold", editorial = "Editorial", clean = "Clean"
    var id: String { rawValue }
    func uiFont(_ size: CGFloat) -> UIFont {
        UIFont(name: self == .bold ? "HelveticaNeue-CondensedBlack" : self == .editorial ? "Georgia-Bold" : "AvenirNext-DemiBold", size: size) ?? .boldSystemFont(ofSize: size)
    }
}
enum CaptionPalette: String, Codable, CaseIterable, Identifiable {
    case lime = "Lime", coral = "Coral", lilac = "Lilac"
    var id: String { rawValue }
    var color: UIColor {
        switch self { case .lime: return UIColor(red: 0.83, green: 0.97, blue: 0.35, alpha: 1)
        case .coral: return UIColor(red: 1, green: 0.48, blue: 0.36, alpha: 1)
        case .lilac: return UIColor(red: 0.77, green: 0.65, blue: 1, alpha: 1) }
    }
}
struct VideoProject: Codable, Equatable, Identifiable {
    var id = UUID()
    var createdAt = Date()
    var speakerName = ""
    var recordingSelf = true
    var kind = "definition"
    var ray = "me"
    var principle = "offer"
    var sourceName: String?
    var renderedName: String?
    var thumbnailName: String?
    var duration: Double = 0
    var words: [CaptionWord] = []
    var font = CaptionFont.bold
    var fontSize: Double = 25
    var palette = CaptionPalette.lime
    var remoteRequestID = UUID()
    var remoteID: UUID?
    var remoteOwnerID: UUID?
    var waiverID: UUID?
    var reviewState = "draft"
    var uploadLocked = false
    var published = false
    var permissionWithdrawn = false
    var sourceURL: URL? { sourceName.map { StudioFiles.directory.appendingPathComponent($0) } }
    var renderedURL: URL? { renderedName.map { StudioFiles.directory.appendingPathComponent($0) } }
    var thumbnailURL: URL? { thumbnailName.map { StudioFiles.directory.appendingPathComponent($0) } }
    var hasName: Bool { !speakerName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
    var canEdit: Bool { !uploadLocked && !["uploading", "queued", "scanning", "review", "approved", "blocked"].contains(reviewState) }
    mutating func invalidateRender(identityChanged: Bool = false) {
        renderedName = nil; thumbnailName = nil
        if identityChanged { remoteRequestID = UUID(); remoteID = nil; remoteOwnerID = nil; waiverID = nil }
    }
}
enum StudioFiles {
    static var directory: URL {
        let root = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("VideoStudio", isDirectory: true)
        try? FileManager.default.createDirectory(at: root, withIntermediateDirectories: true, attributes: [.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication])
        var excluded = root; var values = URLResourceValues(); values.isExcludedFromBackup = true
        try? excluded.setResourceValues(values)
        return root
    }
    static func save(_ projects: [VideoProject]) throws {
        let data = try JSONEncoder().encode(projects)
        try data.write(to: directory.appendingPathComponent("drafts.json"), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }
    static func load() -> [VideoProject] {
        guard let data = try? Data(contentsOf: directory.appendingPathComponent("drafts.json")) else { return [] }
        return (try? JSONDecoder().decode([VideoProject].self, from: data)) ?? []
    }
}
struct RemoteVideo: Decodable, Identifiable {
    let id: UUID
    let owner_id: UUID
    let speaker_name: String
    let subject_kind: String
    let review_state: String
    let waiver_id: UUID?
    let published_at: String?
    let review_summary: String?
    let permission_withdrawn_at: String?
    var objectPrefix: String { "\(owner_id.uuidString.lowercased())/\(id.uuidString.lowercased())" }
}
struct PublicVideo: Decodable, Identifiable {
    let id: UUID
    let speaker_name: String
    let kind: String
    let ray: String
    let principle: String
}
struct AppRelease: Decodable { let version: String; let legal_text: String }
