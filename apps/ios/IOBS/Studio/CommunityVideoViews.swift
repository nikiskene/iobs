import SwiftUI
import AVKit
import Supabase

struct CommunityVideosView: View {
    @EnvironmentObject private var institute: InstituteStore
    @State private var videos: [PublicVideo] = []
    @State private var loading = false
    @State private var error: String?
    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 24) {
                EditorialHeading(label: "Voices & experiences", title: "Beautiful Success, in your words.")
                if loading { ProgressView() }
                if videos.isEmpty, !loading { Text("The first community films will appear here after permission and content review.").foregroundStyle(.secondary) }
                ForEach(videos) { video in
                    NavigationLink { CommunityVideoDetail(video: video) } label: {
                        HStack(spacing: 16) {
                            Image(systemName: "play.rectangle.fill").font(.largeTitle).foregroundStyle(InstituteStyle.accent)
                            VStack(alignment: .leading) { Text(video.speaker_name).font(.system(.title2, design: .serif)); Text(video.kind == "definition" ? "My definition of Beautiful Success" : "I experienced Beautiful Success").font(.footnote).foregroundStyle(.secondary) }
                        }.padding(.vertical, 16)
                    }.buttonStyle(.plain)
                }
                if let error { Text(error).font(.footnote).foregroundStyle(.secondary) }
            }.padding(24)
        }.background(InstituteStyle.paper).navigationTitle("Community films").task { await load() }.refreshable { await load() }
    }
    private func load() async {
        guard let client = institute.client else { return }; loading = true; defer { loading = false }
        do { videos = try await client.rpc("list_public_app_videos").execute().value; error = nil }
        catch { self.error = "Community films are not available yet. Your drafts remain private." }
    }
}
struct CommunityVideoDetail: View {
    @EnvironmentObject private var institute: InstituteStore
    let video: PublicVideo
    @State private var player: AVPlayer?
    @State private var error: String?
    @State private var report = false
    @State private var reason = ""
    @State private var message = ""
    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            if let player { VideoPlayer(player: player).aspectRatio(9/16, contentMode: .fit) } else { ProgressView() }
            Text(video.speaker_name).font(.system(.title, design: .serif))
            Text("\(video.principle.capitalized) · \(video.ray.capitalized)").foregroundStyle(.secondary)
            if let error { Text(error).foregroundStyle(.secondary) }
            Text(message).font(.footnote)
            Spacer(minLength: 0)
        }.padding(24).background(InstituteStyle.paper).navigationTitle("Beautiful Success")
        .toolbar { Menu {
            Button("Report this video") { report = true }
            Button("Hide videos from this contributor") { Task { await action("block_app_video_contributor") } }
        } label: { Image(systemName: "ellipsis.circle").accessibilityLabel("Video options") } }
        .alert("Report this video", isPresented: $report) {
            TextField("What should the Institute review?", text: $reason)
            Button("Send report") { Task { await action("report_app_video") } }.disabled(reason.trimmingCharacters(in: .whitespacesAndNewlines).count < 10)
            Button("Cancel", role: .cancel) {}
        } message: { Text("Reports are private. Describe the concern in at least 10 characters.") }
        .task {
            guard let client = institute.client else { return }
            do {
                struct Request: Encodable { let video_id: UUID }
                struct Response: Decodable { let url: URL }
                let result: Response = try await client.functions.invoke("video-playback", options: .init(body: Request(video_id: video.id)))
                player = AVPlayer(url: result.url)
            } catch { self.error = "This film is currently unavailable." }
        }.onDisappear { player?.pause() }
    }
    private func action(_ rpc: String) async {
        guard institute.session != nil, let client = institute.client else { error = "Sign in under Account to report or hide a contributor."; return }
        do {
            if rpc == "report_app_video" {
                struct Params: Encodable { let p_id: UUID; let p_reason: String }
                try await client.rpc(rpc, params: Params(p_id: video.id, p_reason: reason)).execute()
                message = "Your report has been sent to the Institute."
            } else {
                struct Params: Encodable { let p_id: UUID }
                try await client.rpc(rpc, params: Params(p_id: video.id)).execute()
                player?.pause(); message = "Hidden. Refresh the community list. You can restore hidden contributors under Account."
            }
        } catch { self.error = "The request could not be saved. Please try again." }
    }
}
struct VideoReviewQueue: View {
    @EnvironmentObject private var institute: InstituteStore
    @State private var rows: [RemoteVideo] = []
    @State private var error: String?
    var body: some View {
        List {
            Section { Text("Review context and factual claims before approving. Automated sampling does not check every frame or verify truth.").font(.footnote) }
            ForEach(rows) { video in NavigationLink { VideoReviewDetail(video: video) } label: { VStack(alignment: .leading) { Text(video.speaker_name); Text(video.review_state.capitalized).font(.caption).foregroundStyle(.secondary); if let summary = video.review_summary { Text(summary).font(.footnote) } } } }
            if let error { Text(error) }
        }.navigationTitle("Video review").task { await load() }.refreshable { await load() }
    }
    private func load() async {
        guard institute.profile?.isAdmin == true, let client = institute.client else { return }
        do { rows = try await client.from("app_videos").select("id,owner_id,speaker_name,subject_kind,review_state,waiver_id,published_at,review_summary,permission_withdrawn_at").order("created_at", ascending: false).limit(60).execute().value }
        catch { self.error = "The review queue is unavailable." }
    }
}
struct VideoReviewDetail: View {
    @EnvironmentObject private var institute: InstituteStore
    let video: RemoteVideo
    @State private var player: AVPlayer?
    @State private var details = ""
    @State private var reports = ""
    @State private var reason = ""
    @State private var message = ""
    @State private var busy = false
    var body: some View {
        ScrollView { VStack(alignment: .leading, spacing: 20) {
            if let player { VideoPlayer(player: player).frame(height: 440) }
            Text(video.speaker_name).font(.title)
            Text(details).font(.footnote).textSelection(.enabled)
            if !reports.isEmpty { Text("Community reports").font(.headline); Text(reports).textSelection(.enabled) }
            TextField("Review reason and sources checked", text: $reason, axis: .vertical).textFieldStyle(.roundedBorder)
            HStack {
                Button("Approve") { Task { await decide("approved") } }
                Button("Block", role: .destructive) { Task { await decide("blocked") } }
            }.buttonStyle(.bordered).disabled(reason.count < 10 || busy)
            Button("Retry server scan") { Task { await decide("retry") } }.disabled(busy)
            Button("Withdraw permission / remove from public", role: .destructive) { Task { await decide("withdraw") } }.disabled(busy)
            Text(message).font(.footnote)
        }.padding(24) }.navigationTitle("Review video").task {
            guard institute.profile?.isAdmin == true, let client = institute.client else { return }
            do {
                let signed = try await client.storage.from("app-videos").createSignedURL(path: "\(video.objectPrefix)/movie.mp4", expiresIn: 600)
                player = AVPlayer(url: signed)
                struct Review: Decodable { let decision: String; let details: AnyJSON }
                let reviews: [Review] = try await client.from("app_video_reviews").select("decision,details").eq("video_id", value: video.id.uuidString).order("created_at", ascending: false).limit(5).execute().value
                details = reviews.map { "\($0.decision)\n\($0.details)" }.joined(separator: "\n\n")
                struct Report: Decodable { let reason: String }
                let items: [Report] = try await client.from("app_video_reports").select("reason").eq("video_id", value: video.id.uuidString).execute().value
                reports = items.map(\.reason).joined(separator: "\n\n")
            } catch { message = "Review media or notes could not be loaded." }
        }.onDisappear { player?.pause() }
    }
    private func decide(_ decision: String) async {
        guard let client = institute.client else { return }; busy = true; defer { busy = false }
        do {
            if ["retry","withdraw"].contains(decision) {
                struct Params: Encodable { let p_id: UUID }
                try await client.rpc(decision == "retry" ? "retry_app_video_review" : "withdraw_app_video", params: Params(p_id: video.id)).execute()
            } else {
                struct Params: Encodable { let p_id: UUID; let p_decision: String; let p_reason: String }
                try await client.rpc("review_app_video", params: Params(p_id: video.id, p_decision: decision, p_reason: reason)).execute()
            }
            message = "Saved. Refresh the review queue."
        } catch { message = "The decision could not be saved. A completed server scan is required before approval." }
    }
}
