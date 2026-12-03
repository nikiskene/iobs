import SwiftUI
import PhotosUI
import AVKit
import UniformTypeIdentifiers

struct StudioView: View {
    @StateObject private var studio = StudioStore()
    @EnvironmentObject private var institute: InstituteStore
    var body: some View {
        List {
            Section {
                Text("What is your definition of Beautiful Success?").font(.system(.largeTitle, design: .serif))
                Text("A small film. Your own words. Record up to a minute, make it yours, and share it with permission.").foregroundStyle(InstituteStyle.muted)
                NavigationLink { StudioEditor(project: VideoProject(speakerName: institute.profile?.full_name ?? ""), studio: studio) } label: { Label("Create a video", systemImage: "plus.circle.fill") }.buttonStyle(.borderedProminent)
            }.listRowBackground(InstituteStyle.paper)
            Section("Your private drafts") {
                if studio.projects.isEmpty { Text("Your drafts will appear here. They stay on this device until you submit them.").foregroundStyle(.secondary) }
                ForEach(studio.projects) { project in
                    NavigationLink { StudioEditor(project: project, studio: studio) } label: {
                        HStack {
                            Image(systemName: project.published ? "checkmark.seal" : "film.stack").foregroundStyle(InstituteStyle.accent)
                            VStack(alignment: .leading) {
                                Text(project.hasName ? project.speakerName : "Untitled video")
                                Text(project.permissionWithdrawn ? "Permission withdrawn" : project.published ? "Published" : project.reviewState.capitalized).font(.caption).foregroundStyle(.secondary)
                            }
                        }
                    }
                }
            }
        }.scrollContentBackground(.hidden).background(InstituteStyle.paper).navigationTitle("Create")
    }
}
struct StudioEditor: View {
    @EnvironmentObject private var institute: InstituteStore
    @ObservedObject var studio: StudioStore
    @State var project: VideoProject
    @StateObject private var playback = StudioPlayback()
    @State private var selectedPhoto: PhotosPickerItem?
    @State private var camera = false
    @State private var consent = false
    @State private var transcriptEditor = false
    @State private var transcript = ""
    @State private var finished = false
    init(project: VideoProject, studio: StudioStore) { self.studio = studio; _project = State(initialValue: project) }
    var body: some View {
        GeometryReader { geometry in
            if geometry.size.width >= 680 {
                HStack(alignment: .top, spacing: 28) {
                    preview.frame(maxWidth: geometry.size.width * 0.48, maxHeight: .infinity)
                    ScrollView { controls }.frame(maxWidth: .infinity)
                }.padding(24)
            } else {
                ScrollView { VStack(spacing: 24) { preview.frame(maxWidth: 350); controls }.frame(width: max(0, geometry.size.width - 40)).padding(20) }
            }
        }
        .background(InstituteStyle.paper).navigationTitle("Your film").navigationBarTitleDisplayMode(.inline)
        .onAppear { playback.load(project.sourceURL); studio.save(project) }
        .onDisappear { playback.player.pause(); studio.save(project) }
        .onChange(of: project) { _, value in studio.save(value) }
        .onChange(of: selectedPhoto) { _, item in
            guard let item else { return }
            Task { await run {
                guard let file = try await item.loadTransferable(type: StudioMovie.self) else { throw StudioError.message("This video could not be opened.") }
                await importMovie(file.url)
                try? FileManager.default.removeItem(at: file.url)
            } }
        }
        .sheet(isPresented: $camera) { CameraMovie { url in camera = false; if let url { Task { await run { await importMovie(url) } } } }.ignoresSafeArea() }
        .sheet(isPresented: $consent) { ReleaseConsentView(project: project) { waiver in if let waiver { project.waiverID = waiver }; studio.save(project) } }
        .sheet(isPresented: $transcriptEditor) {
            NavigationStack {
                VStack(alignment: .leading, spacing: 16) {
                    Text("Correct the words before sharing. If you change the number of words, timing will be spread across the video; preview it before export.").font(.footnote)
                    TextEditor(text: $transcript).font(.body)
                }.padding().navigationTitle("Caption transcript")
                    .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Apply") { applyTranscript(); transcriptEditor = false } } }
            }
        }
        .alert("Video studio", isPresented: Binding(get: { studio.error != nil }, set: { if !$0 { studio.error = nil } })) { Button("OK") { studio.error = nil } } message: { Text(studio.error ?? "") }
    }
    private var preview: some View {
        VStack(spacing: 12) {
            ZStack {
                Rectangle().fill(Color(red: 0.06, green: 0.10, blue: 0.08))
                if project.sourceURL != nil {
                    VideoPlayer(player: playback.player).padding(.top, 48).padding(.bottom, 65).padding(.horizontal, 10)
                    if !finished {
                        GeometryReader { geometry in
                            Image(uiImage: CaptionLayout.preview(project, at: playback.captionTime))
                                .resizable().frame(width: geometry.size.width, height: geometry.size.width * 400 / 720)
                                .position(x: geometry.size.width / 2, y: geometry.size.width * 1050 / 720)
                        }.allowsHitTesting(false)
                    }
                } else {
                    VStack(spacing: 18) { Image(systemName: "video.badge.plus").font(.largeTitle); Text("A minute can change\na perspective.").font(.system(.title, design: .serif)).multilineTextAlignment(.center) }.foregroundStyle(.white)
                }
                if !finished {
                    VStack {
                        Text("BEAUTIFUL SUCCESS").font(.caption.weight(.semibold)).tracking(1.7).foregroundStyle(Color(project.palette.color)).padding(.top, 18)
                        Spacer()
                        Text(project.hasName ? project.speakerName : "The speaker’s name").font(.system(.title3, design: .serif)).foregroundStyle(.white).lineLimit(2).padding(.bottom, 20)
                    }.allowsHitTesting(false)
                    Rectangle().strokeBorder(Color(project.palette.color), lineWidth: 2).padding(.top, 48).padding(.bottom, 65).padding(.horizontal, 10).allowsHitTesting(false)
                }
            }.aspectRatio(9/16, contentMode: .fit).clipShape(RoundedRectangle(cornerRadius: 16))
            if project.renderedURL != nil {
                Picker("Preview", selection: $finished) { Text("Edit").tag(false); Text("Finished film").tag(true) }.pickerStyle(.segmented)
                    .onChange(of: finished) { _, value in playback.load(value ? project.renderedURL : project.sourceURL) }
            }
            if let thumbnail = project.thumbnailURL, let image = UIImage(contentsOfFile: thumbnail.path) {
                HStack { Image(uiImage: image).resizable().scaledToFit().frame(height: 74).clipShape(RoundedRectangle(cornerRadius: 4)); Text("Your name thumbnail\nCreated with the finished film.").font(.caption).foregroundStyle(.secondary); Spacer() }
            }
        }
    }
    private var controls: some View {
        VStack(alignment: .leading, spacing: 22) {
            Text("Make it yours.").font(.system(.largeTitle, design: .serif))
            VStack(alignment: .leading, spacing: 16) {
                Picker("Contribution", selection: $project.kind) { Text("My definition").tag("definition"); Text("I experienced it").tag("experience") }.pickerStyle(.segmented)
                Toggle("I am the person in the video", isOn: $project.recordingSelf)
                    .onChange(of: project.recordingSelf) { _, isSelf in project.speakerName = isSelf ? institute.profile?.full_name ?? "" : ""; project.invalidateRender(identityChanged: true) }
                TextField("Name of the person in the video", text: $project.speakerName).textFieldStyle(.roundedBorder)
                    .onChange(of: project.speakerName) { _, _ in project.invalidateRender(identityChanged: true) }
                Text(project.recordingSelf ? "Your profile name is a starting point. This is the name that appears on the film." : "This is the speaker’s name, even when you upload from your account.").font(.footnote).foregroundStyle(.secondary)
                HStack {
                    Button { camera = true } label: { Label("Record", systemImage: "record.circle") }.buttonStyle(.borderedProminent).disabled(!UIImagePickerController.isSourceTypeAvailable(.camera))
                    PhotosPicker(selection: $selectedPhoto, matching: .videos) { Label("Choose video", systemImage: "photo.on.rectangle") }.buttonStyle(.bordered)
                }
                Text("Up to 60 seconds. Drafts are private.").font(.footnote).foregroundStyle(.secondary)
                if project.sourceURL != nil {
                    HStack { Button("Create captions") { Task { await run { project = try await studio.transcribe(project) } } }; Button("Edit words") { transcript = project.words.map(\.text).joined(separator: " "); transcriptEditor = true } }.buttonStyle(.bordered)
                    Picker("Caption font", selection: $project.font) { ForEach(CaptionFont.allCases) { Text($0.rawValue).tag($0) } }.pickerStyle(.segmented)
                    HStack { Text("Caption size"); Slider(value: $project.fontSize, in: 20...36, step: 1); Text("\(Int(project.fontSize))").monospacedDigit() }
                    HStack { Text("Highlight"); ForEach(CaptionPalette.allCases) { palette in Button { project.palette = palette } label: { Circle().fill(Color(palette.color)).frame(width: 34, height: 34).overlay(Circle().stroke(project.palette == palette ? InstituteStyle.ink : .clear, lineWidth: 3)) }.accessibilityLabel(palette.rawValue).accessibilityAddTraits(project.palette == palette ? .isSelected : []) } }
                    if project.kind == "experience" {
                        Picker("Principle", selection: $project.principle) { ForEach(["offer","create","influence","assets","outlasts"], id: \.self) { Text($0.capitalized).tag($0) } }
                        Picker("Scale", selection: $project.ray) { ForEach(["me","community","team","company","country","world","beyond"], id: \.self) { Text($0.capitalized).tag($0) } }
                    }
                    Button("Create finished film & thumbnail") { Task { await run { project = try await studio.render(project); finished = true; playback.load(project.renderedURL) } } }.buttonStyle(.borderedProminent).disabled(!project.hasName)
                }
            }.disabled(!project.canEdit || studio.busy)
                .onChange(of: project.font) { _, _ in project.invalidateRender() }
                .onChange(of: project.fontSize) { _, _ in project.invalidateRender() }
                .onChange(of: project.palette) { _, _ in project.invalidateRender() }
            .onChange(of: project.kind) { _, _ in project.invalidateRender(identityChanged: true) }
            .onChange(of: project.ray) { _, _ in project.invalidateRender(identityChanged: true) }
            .onChange(of: project.principle) { _, _ in project.invalidateRender(identityChanged: true) }
            Divider()
            VStack(alignment: .leading, spacing: 14) {
                Label(project.permissionWithdrawn ? "Permission withdrawn" : project.published ? "Published" : project.reviewState.capitalized, systemImage: project.published ? "checkmark.seal" : "lock.shield")
                Text("On submission, the server sends video frames and audio-derived text to OpenAI for content checks. Before publication: speaker permission, a content scan, and review of anything flagged. Automated checks can miss context; factual claims may need a person to verify them.").font(.footnote).foregroundStyle(.secondary)
                if project.canEdit {
                    Button(project.recordingSelf ? "App terms & your media permission" : project.waiverID == nil ? "Ask the speaker to sign for this video" : "Speaker’s permission recorded") { Task { await run { project = try await studio.prepareRemote(project, institute: institute); consent = true } } }.buttonStyle(.bordered)
                    Button("Submit privately for review") { Task { await run { project = try await studio.submit(project, institute: institute) } } }.buttonStyle(.borderedProminent).disabled(project.renderedURL == nil)
                } else {
                    if project.reviewState == "uploading" {
                        Button("Resume private submission") { Task { await run { project = try await studio.submit(project, institute: institute) } } }.buttonStyle(.borderedProminent)
                    }
                    Button("Refresh review status") { Task { await run { project = try await studio.refresh(project, institute: institute) } } }.buttonStyle(.bordered)
                    if project.published {
                        Button("Remove from public", role: .destructive) { Task { await run {
                            guard let client = institute.client, let id = project.remoteID else { return }
                            struct Params: Encodable { let p_id: UUID }
                            try await client.rpc("withdraw_app_video", params: Params(p_id: id)).execute()
                            project = try await studio.refresh(project, institute: institute)
                        } } }
                    }
                    if project.reviewState == "approved", !project.published, !project.permissionWithdrawn {
                        Button("Publish to Beautiful Success") { Task { await run { project = try await studio.publish(project, institute: institute) } } }.buttonStyle(.borderedProminent)
                    }
                }
                if studio.busy { ProgressView(studio.progress) }
            }.disabled(studio.busy)
        }.foregroundStyle(InstituteStyle.ink)
    }
    private func importMovie(_ url: URL) async {
        do {
            project = try await studio.importMovie(url, into: project); finished = false; playback.load(project.sourceURL)
            studio.progress = "Creating on-device captions…"
            project = try await studio.transcribe(project)
        } catch { studio.error = error.localizedDescription }
    }
    private func run(_ operation: () async throws -> Void) async {
        guard !studio.busy else { return }; studio.busy = true; studio.progress = "Preparing your film…"
        playback.player.pause(); defer { studio.busy = false }
        do { try await operation() } catch { project = studio.projects.first(where: { $0.id == project.id }) ?? project; studio.error = error.localizedDescription }
    }
    private func applyTranscript() {
        let words = transcript.split(whereSeparator: \.isWhitespace).prefix(250).map(String.init)
        project.words = words.enumerated().map { index, text in
            let existing = words.count == project.words.count ? project.words[index] : nil
            return CaptionWord(id: index, text: text, start: existing?.start ?? Double(index) * project.duration / Double(max(1, words.count)), duration: existing?.duration ?? project.duration / Double(max(1, words.count)))
        }; project.invalidateRender()
    }
}
@MainActor
final class StudioPlayback: ObservableObject {
    let player = AVPlayer()
    @Published var captionTime: Double = 0
    private var observer: Any?
    init() {
        observer = player.addPeriodicTimeObserver(forInterval: CMTime(seconds: 0.08, preferredTimescale: 600), queue: .main) { [weak self] time in Task { @MainActor in self?.captionTime = time.seconds } }
    }
    func load(_ url: URL?) { player.pause(); player.replaceCurrentItem(with: url.map { AVPlayerItem(url: $0) }); captionTime = 0 }
    deinit { if let observer { player.removeTimeObserver(observer) } }
}
struct StudioMovie: Transferable {
    let url: URL
    static var transferRepresentation: some TransferRepresentation {
        FileRepresentation(contentType: .movie) { SentTransferredFile($0.url) } importing: { received in
            let url = FileManager.default.temporaryDirectory.appendingPathComponent("\(UUID()).\(received.file.pathExtension)")
            try FileManager.default.copyItem(at: received.file, to: url); return StudioMovie(url: url)
        }
    }
}
struct CameraMovie: UIViewControllerRepresentable {
    let onComplete: (URL?) -> Void
    func makeCoordinator() -> Coordinator { Coordinator(onComplete) }
    func makeUIViewController(context: Context) -> UIImagePickerController {
        let picker = UIImagePickerController(); picker.sourceType = .camera; picker.mediaTypes = [UTType.movie.identifier]
        picker.videoMaximumDuration = 60; picker.videoQuality = .typeHigh; picker.delegate = context.coordinator
        return picker
    }
    func updateUIViewController(_ controller: UIImagePickerController, context: Context) {}
    class Coordinator: NSObject, UIImagePickerControllerDelegate, UINavigationControllerDelegate {
        let complete: (URL?) -> Void
        init(_ complete: @escaping (URL?) -> Void) { self.complete = complete }
        func imagePickerControllerDidCancel(_ picker: UIImagePickerController) { complete(nil) }
        func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]) { complete(info[.mediaURL] as? URL) }
    }
}
