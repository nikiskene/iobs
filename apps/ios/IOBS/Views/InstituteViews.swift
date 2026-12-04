import SwiftUI
import UIKit

func bundledImage(_ name: String) -> Image {
    let url = Bundle.main.url(forResource: name, withExtension: "png") ?? Bundle.main.url(forResource: name, withExtension: "jpg")
    return Image(uiImage: url.flatMap { UIImage(contentsOfFile: $0.path) } ?? UIImage())
}


// Native navigation and controls; content and identities belong to the shared backend.
enum InstituteStyle {
    static let paper = Color(red: 250/255, green: 249/255, blue: 245/255)
    static let ink = Color(red: 32/255, green: 45/255, blue: 40/255)
    static let accent = Color(red: 52/255, green: 92/255, blue: 72/255)
    static let muted = Color(red: 98/255, green: 105/255, blue: 96/255)
}

struct InstituteTabs: View {
    @State private var entered = false
    var body: some View {
        Group {
            if entered {
                TabView {
                    NavigationStack { DiscoverView() }.tabItem { Label("Home", systemImage: "house") }
                    NavigationStack { StoriesView() }.tabItem { Label("Successes", systemImage: "leaf") }
                    NavigationStack { StudioView() }.tabItem { Label("Create", systemImage: "video.badge.plus") }
                    NavigationStack { JournalView() }.tabItem { Label("Journal", systemImage: "book.closed") }
                    NavigationStack { AccountView() }.tabItem { Label("Settings", systemImage: "gearshape") }
                }
            } else { OceanLanding { entered = true } }
        }.preferredColorScheme(.light)
    }
}

struct EditorialHeading: View {
    @ScaledMetric(relativeTo: .largeTitle) private var titleSize = 36
    let label: String
    let title: String
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(label.uppercased()).font(.caption).tracking(1.5).foregroundStyle(InstituteStyle.accent)
            Text(title).font(.system(size: titleSize, weight: .regular, design: .serif)).tracking(-0.7).fixedSize(horizontal: false, vertical: true)
        }.foregroundStyle(InstituteStyle.ink)
    }
}

struct RemoteImage: View {
    let url: String?
    var body: some View {
        GeometryReader { geometry in
            AsyncImage(url: IOBSConfig.image(url)) { image in
                image.resizable().scaledToFill()
            } placeholder: {
                Rectangle().fill(InstituteStyle.accent.opacity(0.10)).overlay { Image(systemName: "leaf").foregroundStyle(InstituteStyle.accent) }
            }.frame(width: geometry.size.width, height: 220).clipped()
        }.frame(height: 220).accessibilityHidden(true)
    }
}

struct StoriesView: View {
    @EnvironmentObject private var store: InstituteStore
    var body: some View {
        PageScroll {
                EditorialHeading(label: store.copy("light_stories")?.label ?? "Acknowledgements", title: store.copy("light_stories")?.headline ?? "Beautiful Success already exists.")
                if store.loading && store.stories.isEmpty { ProgressView("Loading acknowledgements…") }
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 240), spacing: 24)], alignment: .leading, spacing: 32) {
                ForEach(store.stories) { story in
                    NavigationLink {
                        StoryDetailView(story: story)
                    } label: {
                        VStack(alignment: .leading, spacing: 14) {
                            RemoteImage(url: story.image_url)
                            Text(story.company_name).font(.system(.title, design: .serif))
                            Text(story.description).lineLimit(4).foregroundStyle(InstituteStyle.muted)
                        }.foregroundStyle(InstituteStyle.ink)
                    }.buttonStyle(.plain)
                }
                }
                if let error = store.error { Text(error).foregroundStyle(InstituteStyle.muted) }
                NavigationLink("Submit an observation") { SubmitObservationView() }.buttonStyle(.borderedProminent)
        }.navigationTitle("Successes").navigationBarTitleDisplayMode(.inline)
            .refreshable { await store.refresh() }
    }
}

struct StoryDetailView: View {
    let story: SuccessStory
    private let principleNames = [("offer", "Philanthropy"), ("create", "New Focus"), ("echo", "Echo"), ("momentum", "Momentum"), ("legacy", "Legacy")]
    var body: some View {
        PageScroll {
                RemoteImage(url: story.image_url)
                EditorialHeading(label: "Beautiful Success", title: story.company_name)
                Text(story.description)
                ForEach(principleNames, id: \.0) { key, title in
                    if let text = story.principles[key], !text.isEmpty {
                        Divider()
                        Text(title).font(.system(.title2, design: .serif))
                        Text(text).foregroundStyle(InstituteStyle.muted)
                    }
                }
                NavigationLink("Open acknowledgement") { InstituteWebView(path: "/acknowledgement?nomination=\(story.id.uuidString)", title: "Open acknowledgement") }
        }.navigationBarTitleDisplayMode(.inline)
    }
}

struct ChaptersView: View {
    @EnvironmentObject private var store: InstituteStore
    var body: some View {
        PageScroll {
                EditorialHeading(label: store.copy("light_chapters")?.label ?? "Around the world", title: store.copy("light_chapters")?.headline ?? "A shared spirit. A local soul.")
                if store.loading && store.chapters.isEmpty { ProgressView("Loading chapters…") }
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 240), spacing: 24)], alignment: .leading, spacing: 32) {
                ForEach(store.chapters) { chapter in
                    VStack(alignment: .leading, spacing: 14) {
                        RemoteImage(url: chapter.hero_image_url)
                        Text(chapter.city).font(.system(.largeTitle, design: .serif))
                        Text(chapter.headline).foregroundStyle(InstituteStyle.accent)
                        Text(chapter.description).foregroundStyle(InstituteStyle.muted)
                        NavigationLink("Explore this chapter") { InstituteWebView(path: "/chapters#chapter-\(chapter.id.uuidString)", title: "Explore this chapter") }
                    }
                }
                }
                if let error = store.error { Text(error).foregroundStyle(InstituteStyle.muted) }
        }.navigationTitle("Chapters").navigationBarTitleDisplayMode(.inline)
            .refreshable { await store.refresh() }
    }
}

struct AccountView: View {
    @EnvironmentObject private var store: InstituteStore
    @State private var email = ""
    @State private var password = ""
    var body: some View {
        Form {
            if let session = store.session {
                Section("Your account") {
                    Text(store.profile?.full_name ?? session.user.email ?? "Member")
                    if store.profile?.is_active == false { Text("Your membership is currently inactive.").foregroundStyle(.secondary) }
                    NavigationLink("YourOS · Your identities") { YourOSView() }
                    NavigationLink("Profile and settings") { NativeProfileView() }
                    NavigationLink("Messages") { InstituteWebView(path: "/dashboard/inbox", title: "Messages") }
                    NavigationLink("IOBS email") { InstituteWebView(path: "/dashboard/settings/email", title: "IOBS email") }
                    if store.profile?.hasWork == true {
                        NavigationLink("Work") { InstituteWebView(path: "/work", title: "Work") }
                        NavigationLink("Waivers") { InstituteWebView(path: "/work/waivers", title: "Waivers") }
                    }
                    Button("Restore hidden video contributors") { Task {
                        do { try await store.client?.rpc("clear_app_video_blocks").execute() }
                        catch { store.authError = "Hidden contributors could not be restored." }
                    } }
                    if store.profile?.isAdmin == true {
                        NavigationLink("Review community videos") { VideoReviewQueue() }
                        NavigationLink("Institute administration") { NativeAdminView() }
                    }
                }
                Section { Button("Sign out", role: .destructive) { Task { await store.signOut() } } }
                Section { Text("Profile and video administration are native. Other workspace tools open inside the app and may ask you to sign in.").font(.footnote).foregroundStyle(.secondary) }
            } else {
                Section {
                    Text("Welcome back.").font(.system(.largeTitle, design: .serif))
                    Text("Use your existing Institute account.").foregroundStyle(.secondary)
                    TextField("Email", text: $email).textContentType(.username).keyboardType(.emailAddress).textInputAutocapitalization(.never).autocorrectionDisabled()
                    SecureField("Password", text: $password).textContentType(.password)
                    Button(store.signingIn ? "Signing in…" : "Sign in") {
                        Task { await store.signIn(email: email, password: password); if store.session != nil { password = "" } }
                    }.disabled(store.signingIn || email.isEmpty || password.isEmpty)
                    NavigationLink("Forgot password?") { InstituteWebView(path: "/reset-password", title: "Forgot password?") }
                }
            }
            if let error = store.authError { Section { Text(error).foregroundStyle(.red) } }
            Section("The Institute") {
                NavigationLink("Contact") { InstituteWebView(path: "/contact", title: "Contact") }
                NavigationLink("Privacy and legal") { InstituteWebView(path: "/legal", title: "Privacy and legal") }
            }
        }
        .scrollContentBackground(.hidden).background(InstituteStyle.paper)
        .navigationTitle("Settings").navigationBarTitleDisplayMode(.inline)
    }
}
