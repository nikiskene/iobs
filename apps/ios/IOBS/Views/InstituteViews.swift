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
    var body: some View {
        TabView {
            NavigationStack { DiscoverView() }.tabItem { Label("Discover", systemImage: "sparkles") }
            NavigationStack { StoriesView() }.tabItem { Label("Successes", systemImage: "leaf") }
            NavigationStack { StudioView() }.tabItem { Label("Create", systemImage: "video.badge.plus") }
            NavigationStack { FestivalView() }.tabItem { Label("Festival", systemImage: "sparkles.rectangle.stack") }
            NavigationStack { AccountView() }.tabItem { Label("Account", systemImage: "person.crop.circle") }
        }
        .preferredColorScheme(.light)
    }
}

struct EditorialHeading: View {
    @ScaledMetric(relativeTo: .largeTitle) private var titleSize = 46
    let label: String
    let title: String
    var body: some View {
        VStack(alignment: .leading, spacing: 22) {
            Text(label.uppercased()).font(.caption).tracking(1.5).foregroundStyle(InstituteStyle.accent)
            Text(title).font(.system(size: titleSize, weight: .regular, design: .serif)).tracking(-1.8).fixedSize(horizontal: false, vertical: true)
        }.foregroundStyle(InstituteStyle.ink)
    }
}

struct DiscoverView: View {
    @Environment(\.horizontalSizeClass) private var sizeClass
    @EnvironmentObject private var store: InstituteStore
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 36) {
                if sizeClass == .regular {
                    HStack(alignment: .top, spacing: 36) {
                        heroCopy.frame(maxWidth: .infinity, alignment: .leading)
                        ocean.frame(maxWidth: .infinity)
                    }
                } else {
                    heroCopy
                    ocean
                }
                if let principle = store.copy("light_principle"), principle.is_active {
                    EditorialHeading(label: principle.label ?? "The idea", title: principle.headline ?? "")
                    Text(principle.body ?? "").foregroundStyle(InstituteStyle.muted)
                }
                Divider()
                Text(store.copy("light_principles")?.headline ?? "A better question.").font(.system(.largeTitle, design: .serif))
                ForEach(["v3_principle_philanthropy", "v3_principle_new_focus", "v3_principle_echo", "v3_principle_momentum", "v3_principle_legacy"], id: \.self) { key in
                    if let row = store.copy(key), row.is_active {
                        DisclosureGroup {
                            Text(row.body ?? row.subheadline ?? row.headline ?? "").padding(.top, 12).foregroundStyle(InstituteStyle.muted)
                        } label: {
                            VStack(alignment: .leading, spacing: 8) {
                                Text(row.label ?? "").font(.caption).foregroundStyle(InstituteStyle.muted)
                                Text(row.headline ?? "").font(.system(.title2, design: .serif))
                            }
                        }
                    }
                }
                Divider()
                NavigationLink { CommunityVideosView() } label: { Label("Discover community films", systemImage: "play.rectangle") }.buttonStyle(.borderedProminent)
                NavigationLink { ChaptersView() } label: { Label("Meet the chapters", systemImage: "globe.europe.africa") }.buttonStyle(.bordered)
                Link("Explore the Institute", destination: IOBSConfig.web("/about")).buttonStyle(.borderedProminent)
                if store.loading { ProgressView("Refreshing…") }
                if let error = store.error { Text(error).font(.footnote).foregroundStyle(InstituteStyle.muted) }
            }.padding(24)
        }
        .background(InstituteStyle.paper)
        .navigationTitle("Beautiful Success")
        .navigationBarTitleDisplayMode(.inline)
        .refreshable { await store.refresh() }
    }
    private var heroCopy: some View {
        VStack(alignment: .leading, spacing: 24) {
            EditorialHeading(label: store.copy("light_hero")?.label ?? "A different measure of success", title: store.copy("light_hero")?.headline ?? "Let’s change what the world celebrates as success.")
            Text(store.copy("light_hero")?.body ?? "Success is not the problem. Our definition of it is.").foregroundStyle(InstituteStyle.muted)
        }
    }
    private var ocean: some View {
        bundledImage("OceanPoster").resizable().scaledToFill().frame(height: 300).clipped().accessibilityHidden(true)
    }
}

struct RemoteImage: View {
    let url: String?
    var body: some View {
        AsyncImage(url: IOBSConfig.image(url)) { image in
            image.resizable().scaledToFill()
        } placeholder: {
            Rectangle().fill(InstituteStyle.accent.opacity(0.10)).overlay { Image(systemName: "leaf").foregroundStyle(InstituteStyle.accent) }
        }
        .frame(height: 220).clipped().accessibilityHidden(true)
    }
}

struct StoriesView: View {
    @EnvironmentObject private var store: InstituteStore
    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 30) {
                EditorialHeading(label: store.copy("light_stories")?.label ?? "Acknowledgements", title: store.copy("light_stories")?.headline ?? "Beautiful Success already exists.")
                if store.loading && store.stories.isEmpty { ProgressView("Loading acknowledgements…") }
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 300), spacing: 24)], alignment: .leading, spacing: 32) {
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
                Link("Make an acknowledgement", destination: IOBSConfig.web("/acknowledgement/nominate")).buttonStyle(.borderedProminent)
            }.padding(24)
        }.background(InstituteStyle.paper).navigationTitle("Acknowledgements").navigationBarTitleDisplayMode(.inline)
            .refreshable { await store.refresh() }
    }
}

struct StoryDetailView: View {
    let story: SuccessStory
    private let principleNames = [("offer", "Philanthropy"), ("create", "New Focus"), ("echo", "Echo"), ("momentum", "Momentum"), ("legacy", "Legacy")]
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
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
                Link("Open acknowledgement", destination: IOBSConfig.web("/acknowledgement?nomination=\(story.id.uuidString)"))
            }.padding(24)
        }.background(InstituteStyle.paper).navigationBarTitleDisplayMode(.inline)
    }
}

struct ChaptersView: View {
    @EnvironmentObject private var store: InstituteStore
    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 32) {
                EditorialHeading(label: store.copy("light_chapters")?.label ?? "Around the world", title: store.copy("light_chapters")?.headline ?? "A shared spirit. A local soul.")
                if store.loading && store.chapters.isEmpty { ProgressView("Loading chapters…") }
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 300), spacing: 24)], alignment: .leading, spacing: 32) {
                ForEach(store.chapters) { chapter in
                    VStack(alignment: .leading, spacing: 14) {
                        RemoteImage(url: chapter.hero_image_url)
                        Text(chapter.city).font(.system(.largeTitle, design: .serif))
                        Text(chapter.headline).foregroundStyle(InstituteStyle.accent)
                        Text(chapter.description).foregroundStyle(InstituteStyle.muted)
                        Link("Explore this chapter", destination: IOBSConfig.web("/chapters#chapter-\(chapter.id.uuidString)"))
                    }
                }
                }
                if let error = store.error { Text(error).foregroundStyle(InstituteStyle.muted) }
            }.padding(24)
        }.background(InstituteStyle.paper).navigationTitle("Chapters").navigationBarTitleDisplayMode(.inline)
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
                    Link("Profile and settings", destination: IOBSConfig.web("/dashboard/profile"))
                    Link("Messages", destination: IOBSConfig.web("/dashboard/inbox"))
                    Link("IOBS email", destination: IOBSConfig.web("/dashboard/settings/email"))
                    if store.profile?.hasWork == true {
                        Link("Work", destination: IOBSConfig.web("/work"))
                        Link("Waivers", destination: IOBSConfig.web("/work/waivers"))
                    }
                    Button("Restore hidden video contributors") { Task {
                        do { try await store.client?.rpc("clear_app_video_blocks").execute() }
                        catch { store.authError = "Hidden contributors could not be restored." }
                    } }
                    if store.profile?.isAdmin == true {
                        NavigationLink("Review community videos") { VideoReviewQueue() }
                        Link("Institute administration", destination: IOBSConfig.web("/admin"))
                    }
                }
                Section { Button("Sign out", role: .destructive) { Task { await store.signOut() } } }
                Section { Text("Workspace tools open on the website. Your browser may ask you to sign in separately.").font(.footnote).foregroundStyle(.secondary) }
            } else {
                Section {
                    Text("Welcome back.").font(.system(.largeTitle, design: .serif))
                    Text("Use your existing Institute account.").foregroundStyle(.secondary)
                    TextField("Email", text: $email).textContentType(.username).keyboardType(.emailAddress).textInputAutocapitalization(.never).autocorrectionDisabled()
                    SecureField("Password", text: $password).textContentType(.password)
                    Button(store.signingIn ? "Signing in…" : "Sign in") {
                        Task { await store.signIn(email: email, password: password); if store.session != nil { password = "" } }
                    }.disabled(store.signingIn || email.isEmpty || password.isEmpty)
                    Link("Forgot password?", destination: IOBSConfig.web("/reset-password"))
                }
            }
            if let error = store.authError { Section { Text(error).foregroundStyle(.red) } }
            Section("The Institute") {
                Link("Contact", destination: IOBSConfig.web("/contact"))
                Link("Privacy and legal", destination: IOBSConfig.web("/legal"))
            }
        }
        .scrollContentBackground(.hidden).background(InstituteStyle.paper)
        .navigationTitle("Account").navigationBarTitleDisplayMode(.inline)
    }
}
