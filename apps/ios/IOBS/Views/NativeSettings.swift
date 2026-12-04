import SwiftUI
import SafariServices

// Existing web-only tools stay in an in-app browser, without putting session tokens in URLs.
struct InstituteWebView: UIViewControllerRepresentable {
    let path: String
    let title: String
    func makeUIViewController(context: Context) -> SFSafariViewController { SFSafariViewController(url: IOBSConfig.web(path)) }
    func updateUIViewController(_ controller: SFSafariViewController, context: Context) {}
}
struct NativeProfileView: View {
    @EnvironmentObject private var institute: InstituteStore
    @State private var draft = ProfileDetails()
    @State private var loaded = false
    @State private var busy = false
    @State private var message: String?
    private struct ProfileDetails: Codable {
        var full_name = ""
        var bio: String? = ""
        var is_public: Bool? = true
        var show_on_map: Bool? = true
    }
    var body: some View {
        Form {
            Section("Your profile") {
                TextField("Full name", text: $draft.full_name).textContentType(.name)
                TextField("About you", text: Binding(get: { draft.bio ?? "" }, set: { draft.bio = $0 }), axis: .vertical).lineLimit(3...8)
                Text("This name is the starting point for films you record of yourself. Guest films use the guest’s own name.").font(.footnote).foregroundStyle(.secondary)
            }
            Section("Visibility") {
                Toggle("Public member profile", isOn: Binding(get: { draft.is_public ?? true }, set: { draft.is_public = $0 }))
                Toggle("Show existing location on member map", isOn: Binding(get: { draft.show_on_map ?? true }, set: { draft.show_on_map = $0 }))
                Text("Your journal is private on this device regardless of profile visibility.").font(.footnote).foregroundStyle(.secondary)
            }
            Section { Button(busy ? "Saving…" : "Save profile") { Task { await save() } }.disabled(busy || !loaded || draft.full_name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty) }
            if let message { Section { Text(message).font(.footnote) } }
        }.navigationTitle("Profile").navigationBarTitleDisplayMode(.inline).task { await load() }
    }
    private func load() async {
        guard let client = institute.client, let id = institute.session?.user.id else { return }
        do {
            struct Stored: Decodable { let full_name: String?; let bio: String?; let is_public: Bool?; let show_on_map: Bool? }
            let saved: Stored = try await client.from("profiles").select("full_name,bio,is_public,show_on_map").eq("id", value: id.uuidString).single().execute().value
            draft = ProfileDetails(full_name: saved.full_name ?? "", bio: saved.bio, is_public: saved.is_public, show_on_map: saved.show_on_map); loaded = true
        }
        catch { message = "Your profile could not be loaded. Return and try again." }
    }
    private func save() async {
        guard let client = institute.client, let id = institute.session?.user.id else { return }; busy = true; defer { busy = false }
        do {
            draft.full_name = draft.full_name.trimmingCharacters(in: .whitespacesAndNewlines)
            let _: ProfileDetails = try await client.from("profiles").update(draft).eq("id", value: id.uuidString).select("full_name,bio,is_public,show_on_map").single().execute().value
            await institute.loadProfile(); message = "Profile saved."
        } catch { message = "Your profile could not be saved. Please try again." }
    }
}
struct NativeAdminView: View {
    @EnvironmentObject private var institute: InstituteStore
    var body: some View {
        List {
            if institute.profile?.isAdmin == true {
                Section("In the app") {
                    NavigationLink { VideoReviewQueue() } label: { Label("Community video review", systemImage: "checkmark.shield") }
                    NavigationLink { NativeContentList() } label: { Label("Website and app text", systemImage: "text.alignleft") }
                    NavigationLink { NativeMemberList() } label: { Label("Members", systemImage: "person.2") }
                }
                Section("Other administration") {
                    NavigationLink("All workspace tools") { InstituteWebView(path: "/admin", title: "Administration") }
                    Text("Video review, text editing and the member directory are native. Remaining administration opens inside the app and may require a separate sign-in.").font(.footnote).foregroundStyle(.secondary)
                }
            } else { Text("An active administrator account is required.") }
        }.navigationTitle("Administration").navigationBarTitleDisplayMode(.inline)
    }
}
struct NativeContentList: View {
    @EnvironmentObject private var institute: InstituteStore
    @State private var rows: [ContentRow] = []
    @State private var search = ""
    @State private var message: String?
    var body: some View {
        List {
            Section { Text("Edits affect the shared website and app. This list contains existing English CMS records; publication visibility stays managed by the existing CMS.").font(.footnote) }
            ForEach(rows.filter { search.isEmpty || [$0.label, $0.headline, $0.content_key].compactMap { $0 }.joined(separator: " ").localizedCaseInsensitiveContains(search) }) { row in
                NavigationLink { NativeContentEditor(row: row) } label: {
                    VStack(alignment: .leading, spacing: 6) { Text(row.label ?? row.content_key).font(.headline); Text(row.headline ?? row.content_key).font(.footnote).foregroundStyle(.secondary).lineLimit(2) }
                }
            }
            if let message { Text(message) }
        }.navigationTitle("Shared text").searchable(text: $search).task { await load() }.refreshable { await load() }
    }
    private func load() async {
        guard institute.profile?.isAdmin == true, let client = institute.client else { return }
        do { rows = try await client.from("award_site_content").select("content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active").eq("locale", value: "en").neq("section", value: "publication").order("display_order").execute().value; message = nil }
        catch { message = "The content list could not be loaded." }
    }
}
struct NativeContentEditor: View {
    @EnvironmentObject private var institute: InstituteStore
    let row: ContentRow
    @State private var label: String
    @State private var headline: String
    @State private var subheadline: String
    @State private var bodyText: String
    @State private var busy = false
    @State private var confirm = false
    @State private var message: String?
    init(row: ContentRow) {
        self.row = row; _label = State(initialValue: row.label ?? ""); _headline = State(initialValue: row.headline ?? ""); _subheadline = State(initialValue: row.subheadline ?? ""); _bodyText = State(initialValue: row.body ?? "")
    }
    var body: some View {
        Form {
            Section(row.content_key) {
                TextField("Label", text: $label, axis: .vertical)
                TextField("Headline", text: $headline, axis: .vertical)
                TextField("Subheadline", text: $subheadline, axis: .vertical)
            }
            Section("Body") { TextEditor(text: $bodyText).frame(minHeight: 200) }
            Section { Button(busy ? "Saving…" : "Save shared content") { confirm = true }.disabled(busy) }
            if let message { Section { Text(message) } }
        }.navigationTitle("Edit text").navigationBarTitleDisplayMode(.inline)
        .confirmationDialog("Save this text to the shared website and app?", isPresented: $confirm, titleVisibility: .visible) { Button("Save changes") { Task { await save() } } }
    }
    private func save() async {
        guard institute.profile?.isAdmin == true, let client = institute.client else { return }; busy = true; defer { busy = false }
        do {
            struct Patch: Encodable { let label: String; let headline: String; let subheadline: String; let body: String }
            let _: ContentRow = try await client.from("award_site_content").update(Patch(label: label, headline: headline, subheadline: subheadline, body: bodyText)).eq("content_key", value: row.content_key).eq("locale", value: row.locale ?? "en").select("content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active").single().execute().value
            await institute.refresh(); message = "Saved to shared content."
        } catch { message = "The text could not be saved. Please try again." }
    }
}
struct NativeMemberList: View {
    @EnvironmentObject private var institute: InstituteStore
    @State private var rows: [MemberProfile] = []
    @State private var message: String?
    @State private var search = ""
    var body: some View {
        List {
            Section { Text("Member directory. Account roles and access changes remain in the full workspace tools.").font(.footnote) }
            ForEach(rows.filter { search.isEmpty || ($0.full_name ?? "").localizedCaseInsensitiveContains(search) }, id: \.id) { member in
                VStack(alignment: .leading, spacing: 6) { Text(member.full_name ?? "Member"); Text("\(member.role) · \(member.is_active ? "Active" : "Inactive")").font(.caption).foregroundStyle(.secondary) }
            }
            if let message { Text(message) }
        }.navigationTitle("Members").searchable(text: $search).task { await load() }.refreshable { await load() }
    }
    private func load() async {
        guard institute.profile?.isAdmin == true, let client = institute.client else { return }
        do { rows = try await client.from("profiles").select("id,full_name,role,is_active,is_team_member").order("full_name").limit(500).execute().value; message = nil }
        catch { message = "The member directory could not be loaded." }
    }
}
