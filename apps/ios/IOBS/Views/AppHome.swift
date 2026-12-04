import SwiftUI
import AVFoundation

// Geometry supplies a finite proposal before images or long text are laid out.
struct PageScroll<Content: View>: View {
    @ViewBuilder let content: () -> Content
    var body: some View {
        GeometryReader { geometry in
            ScrollView {
                VStack(alignment: .leading, spacing: 26, content: content)
                    .frame(width: max(0, min(760, geometry.size.width - 40)), alignment: .leading)
                    .padding(.vertical, 24)
                    .frame(width: geometry.size.width)
            }
        }.background(InstituteStyle.paper)
    }
}

@MainActor final class OceanPlayback: ObservableObject {
    let player = AVQueuePlayer()
    private var loop: AVPlayerLooper?
    init() {
        guard let url = Bundle.main.url(forResource: "OceanLoop", withExtension: "mp4") else { return }
        player.isMuted = true
        loop = AVPlayerLooper(player: player, templateItem: AVPlayerItem(url: url))
    }
}
private final class OceanLayerView: UIView {
    override class var layerClass: AnyClass { AVPlayerLayer.self }
    var playerLayer: AVPlayerLayer { layer as! AVPlayerLayer }
}
struct OceanSurface: UIViewRepresentable {
    let player: AVPlayer
    func makeUIView(context: Context) -> UIView {
        let view = OceanLayerView(); view.playerLayer.player = player; view.playerLayer.videoGravity = .resizeAspectFill
        view.isUserInteractionEnabled = false; return view
    }
    func updateUIView(_ uiView: UIView, context: Context) {}
}

struct OceanLanding: View {
    @EnvironmentObject private var institute: InstituteStore
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @StateObject private var ocean = OceanPlayback()
    let enter: () -> Void
    var body: some View {
        GeometryReader { geometry in
            ZStack {
                VStack(alignment: .leading, spacing: geometry.size.height < 500 ? 16 : 30) {
                    Spacer(minLength: 24)
                    Text(institute.copy("light_hero")?.headline ?? "Our mission is to change what the world celebrates as success.")
                        .font(.system(size: geometry.size.height < 500 ? 28 : min(46, max(28, geometry.size.width * 0.095)), weight: .regular, design: .serif))
                        .fixedSize(horizontal: false, vertical: true)
                        .foregroundStyle(.white).accessibilityAddTraits(.isHeader)
                    Button(action: enter) {
                        HStack { Text("Enter"); Spacer(); Image(systemName: "arrow.right") }
                            .font(.headline).padding(20).foregroundStyle(InstituteStyle.ink).background(InstituteStyle.paper, in: Capsule())
                    }.accessibilityIdentifier("landing.enter")
                    Spacer(minLength: 24)
                }.frame(width: min(600, max(0, geometry.size.width - 48)), alignment: .leading)
                    .frame(width: geometry.size.width, height: geometry.size.height)
            }.background {
                ZStack {
                    OceanSurface(player: ocean.player).accessibilityHidden(true)
                    LinearGradient(colors: [.black.opacity(0.18), .black.opacity(0.55)], startPoint: .top, endPoint: .bottom)
                }.ignoresSafeArea()
            }
        }
        .onAppear { if !reduceMotion { ocean.player.play() } }
        .onDisappear { ocean.player.pause() }
        .onChange(of: scenePhase) { _, phase in if phase == .active && !reduceMotion { ocean.player.play() } else { ocean.player.pause() } }
        .onChange(of: reduceMotion) { _, value in if value { ocean.player.pause() } else { ocean.player.play() } }
    }
}

struct DiscoverView: View {
    @EnvironmentObject private var store: InstituteStore
    var body: some View {
        PageScroll {
            EditorialHeading(label: "The Institute", title: "A different measure of success.")
            VStack(alignment: .leading, spacing: 12) {
                Text("Not what you do counts - but what your doing does").font(.system(.title2, design: .serif))
                Text(store.copy("light_principle")?.headline ?? "The more successful it becomes, the better the world becomes.")
                Text(store.copy("light_principle")?.body ?? "").foregroundStyle(InstituteStyle.muted)
            }
            if store.session == nil {
                NavigationLink { AccountView() } label: { Label("Log in to take part", systemImage: "person.crop.circle") }.buttonStyle(.borderedProminent)
            } else {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 94), spacing: 10)], spacing: 10) {
                    NavigationLink { StoriesView() } label: { AppAction(title: "Successes", symbol: "leaf") }
                    NavigationLink { StudioView() } label: { AppAction(title: "Create", symbol: "video.badge.plus") }
                    NavigationLink { JournalView() } label: { AppAction(title: "Journal", symbol: "book.closed") }
                }.buttonStyle(.plain)
            }
            NavigationLink { YourOSView() } label: {
                VStack(alignment: .leading, spacing: 10) {
                    Label("YourOS", systemImage: "person.text.rectangle").font(.headline)
                    Text("What do you want to be known for?").font(.system(.title2, design: .serif))
                    Text("Four simple questions. Three possible identities. Open to everyone.").font(.subheadline).foregroundStyle(.secondary)
                }.padding(20).frame(maxWidth: .infinity, alignment: .leading).background(.white, in: RoundedRectangle(cornerRadius: 18))
            }.buttonStyle(.plain)
            NavigationLink { SubmitObservationView() } label: {
                VStack(alignment: .leading, spacing: 12) {
                    Label("Submit an observation", systemImage: "plus.circle.fill").font(.headline)
                    Text("Where have you experienced Beautiful Success? Share a person, an organisation or a moment worth celebrating.").font(.body)
                    Label("Share what you noticed", systemImage: "arrow.right").font(.subheadline.weight(.semibold))
                }.frame(maxWidth: .infinity, alignment: .leading).padding(20).foregroundStyle(.white).background(InstituteStyle.accent, in: RoundedRectangle(cornerRadius: 18))
            }.buttonStyle(.plain)
            Divider()
            Text("Five questions to live with").font(.system(.title2, design: .serif))
            ForEach(JournalPrinciple.allCases) { principle in
                DisclosureGroup {
                    Text(principle.prompt).foregroundStyle(InstituteStyle.muted).padding(.vertical, 10)
                } label: { Text(principle.question).font(.headline).fixedSize(horizontal: false, vertical: true) }
            }
            Divider()
            Text("How far does it reach?").font(.system(.title2, design: .serif))
            Text("Me · Community · Team · Company · Country · World · Beyond").fixedSize(horizontal: false, vertical: true)
            Text(store.copy("light_scale")?.body ?? "Scale tells us how far success reaches. The principles tell us whether it is beautiful.").foregroundStyle(InstituteStyle.muted)
            NavigationLink("Community films") { CommunityVideosView() }
            NavigationLink("Chapters around the world") { ChaptersView() }
            NavigationLink("Beautiful Success Festival") { FestivalView() }
            if store.loading { ProgressView("Refreshing…") }
            if let error = store.error { Text(error).font(.footnote).foregroundStyle(.secondary) }
        }.navigationTitle("Beautiful Success").navigationBarTitleDisplayMode(.inline).refreshable { await store.refresh() }
    }
}
struct AppAction: View {
    let title: String; let symbol: String
    var body: some View {
        VStack(spacing: 12) { Image(systemName: symbol).font(.title2); Text(title).font(.subheadline.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.8) }
            .frame(maxWidth: .infinity).padding(.vertical, 22).background(InstituteStyle.accent.opacity(0.08), in: RoundedRectangle(cornerRadius: 18)).foregroundStyle(InstituteStyle.ink)
    }
}
struct SubmitObservationView: View {
    @StateObject private var studio = StudioStore()
    @EnvironmentObject private var institute: InstituteStore
    var body: some View {
        PageScroll {
            EditorialHeading(label: "An invitation", title: "I experienced Beautiful Success.")
            Text("Tell us who or what you noticed, what happened, and the difference it made. Small moments count too.")
            NavigationLink {
                StudioEditor(project: VideoProject.observation(name: institute.profile?.full_name ?? ""), studio: studio)
            } label: { Label("Record or upload an observation", systemImage: "video.badge.plus") }.buttonStyle(.borderedProminent)
            NavigationLink { InstituteWebView(path: "/acknowledgement/nominate", title: "Acknowledge a success") } label: { Label("Submit a written acknowledgement", systemImage: "square.and.pencil") }.buttonStyle(.bordered)
            Text("Films remain private until speaker permission and content review are complete.").font(.footnote).foregroundStyle(.secondary)
        }.navigationTitle("Submit").navigationBarTitleDisplayMode(.inline)
    }
}
extension VideoProject {
    static func observation(name: String) -> VideoProject { var item = VideoProject(speakerName: name); item.kind = "experience"; return item }
}
