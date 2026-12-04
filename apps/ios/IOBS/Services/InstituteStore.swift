import Foundation
import Supabase

@MainActor
final class InstituteStore: ObservableObject {
    @Published var content: [String: ContentRow] = [:]
    @Published var stories: [SuccessStory] = []
    @Published var chapters: [InstituteChapter] = []
    @Published var session: Session?
    @Published var profile: MemberProfile?
    @Published var loading = false
    @Published var error: String?
    @Published var signingIn = false
    @Published var authError: String?
    @Published var authReady = false
    private var baseContent: [String: ContentRow] = [:]
    let client: SupabaseClient?

    init() {
        if let url = IOBSConfig.supabaseURL, let key = IOBSConfig.key {
            client = SupabaseClient(supabaseURL: url, supabaseKey: key)
        } else { client = nil }
        if let url = Bundle.main.url(forResource: "LightDefaults", withExtension: "json"),
           let data = try? Data(contentsOf: url),
           let rows = try? JSONDecoder().decode([ContentRow].self, from: data) {
            baseContent = Dictionary(uniqueKeysWithValues: rows.map { ($0.content_key, $0) })
            content = baseContent
        }
    }

    func start() async {
        await refresh()
        guard let client else { return }
        for await (_, nextSession) in client.auth.authStateChanges {
            session = nextSession
            authReady = true
            await loadProfile()
        }
    }

    func refresh() async {
        guard let client else { error = "The app needs its Supabase client configuration."; return }
        loading = true
        error = nil
        defer { loading = false }
        do {
            let rows: [ContentRow] = try await client.from("award_site_content")
                .select("content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active")
                .eq("locale", value: "en").order("display_order").execute().value
            var nextContent = baseContent
            for row in rows where row.section != "publication" { nextContent[row.content_key] = row }
            for row in rows where row.section == "publication" {
                if let key = row.label, var item = nextContent[key] {
                    item.is_active = row.body != "hidden"
                    nextContent[key] = item
                }
            }
            content = nextContent
            async let fetchedStories: [SuccessStory] = client.rpc("list_acknowledgements", params: ["p_offset": 0, "p_limit": 30]).execute().value
            async let fetchedChapters: [InstituteChapter] = client.from("chapters")
                .select("id,name,city,headline,description,hero_image_url")
                .eq("status", value: "active").order("city").execute().value
            stories = try await fetchedStories
            chapters = try await fetchedChapters
        } catch { self.error = "We couldn’t refresh the Institute. Pull down to try again." }
    }

    func signIn(email: String, password: String) async {
        guard let client else { authError = "The app needs its Supabase client configuration."; return }
        signingIn = true
        authError = nil
        defer { signingIn = false }
        do {
            session = try await client.auth.signIn(email: email.trimmingCharacters(in: .whitespacesAndNewlines), password: password)
            await loadProfile()
        } catch { authError = "Sign-in failed. Check your email and password and try again." }
    }

    func signOut() async {
        guard let client else { return }
        do { try await client.auth.signOut(scope: .local); session = nil; profile = nil }
        catch { authError = "Sign-out failed. Please try again." }
    }

    func loadProfile() async {
        guard let client, let user = session?.user else { profile = nil; return }
        do {
            profile = try await client.from("profiles")
                .select("id,full_name,role,is_active,is_team_member")
                .eq("id", value: user.id.uuidString).single().execute().value
        } catch { profile = nil; authError = "Your profile could not be loaded. Please try again." }
    }

    func copy(_ key: String) -> ContentRow? { content[key] }
}
