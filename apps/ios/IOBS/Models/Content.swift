import Foundation

struct ContentRow: Codable, Identifiable {
    var id: String { content_key }
    let content_key: String
    let locale: String?
    let section: String
    let label: String?
    let headline: String?
    let subheadline: String?
    let body: String?
    let media_url: String?
    let media_path: String?
    let display_order: Int
    var is_active: Bool
}

struct SuccessStory: Decodable, Identifiable {
    let id: UUID
    let company_name: String
    let image_url: String?
    let description: String
    let ray: String
    let principles: [String: String]
}

struct InstituteChapter: Decodable, Identifiable {
    let id: UUID
    let name: String
    let city: String
    let headline: String
    let description: String
    let hero_image_url: String
}

struct MemberProfile: Decodable {
    let id: UUID
    let full_name: String?
    let role: String
    let is_active: Bool
    let is_team_member: Bool
    var isAdmin: Bool { is_active && ["admin", "super_admin"].contains(role) }
    var hasWork: Bool { is_active && (isAdmin || is_team_member) }
}

enum IOBSConfig {
    static var supabaseURL: URL? {
        guard let host = Bundle.main.object(forInfoDictionaryKey: "SUPABASE_HOST") as? String,
              !host.contains("$("), !host.isEmpty else { return nil }
        return URL(string: "https://\(host)")
    }
    static var key: String? {
        guard let value = Bundle.main.object(forInfoDictionaryKey: "SUPABASE_PUBLISHABLE_KEY") as? String,
              !value.contains("$("), !value.isEmpty, value != "REPLACE_WITH_PUBLISHABLE_KEY" else { return nil }
        return value
    }
    static var webBase: URL {
        let host = Bundle.main.object(forInfoDictionaryKey: "IOBS_WEB_HOST") as? String ?? "www.iobs.cc"
        return URL(string: "https://\(host)") ?? URL(string: "https://www.iobs.cc")!
    }
    static func web(_ path: String) -> URL { URL(string: path, relativeTo: webBase)!.absoluteURL }
    static func image(_ value: String?) -> URL? {
        guard let value, let url = URL(string: value), url.scheme == "https" else { return nil }
        return url
    }
}
