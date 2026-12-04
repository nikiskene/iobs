import Foundation
import AVFoundation
import Supabase

@MainActor
final class StudioStore: ObservableObject {
    @Published var projects = StudioFiles.load()
    @Published var busy = false
    @Published var progress = ""
    @Published var error: String?
    private let captions = CaptionEngine()
    func save(_ project: VideoProject) {
        if let index = projects.firstIndex(where: { $0.id == project.id }) { projects[index] = project }
        else { projects.insert(project, at: 0) }
        do { try StudioFiles.save(projects) } catch { self.error = "Your draft could not be saved. Check the device’s free storage." }
    }
    func importMovie(_ url: URL, into project: VideoProject) async throws -> VideoProject {
        var next = project
        let asset = AVURLAsset(url: url), duration = try await asset.load(.duration).seconds
        guard duration.isFinite, duration > 0, duration <= 60.5 else { throw StudioError.message("Please use a video of up to 60 seconds.") }
        let attributes = try FileManager.default.attributesOfItem(atPath: url.path)
        guard (attributes[.size] as? NSNumber)?.intValue ?? Int.max <= 150_000_000 else { throw StudioError.message("Please choose a video smaller than 150 MB.") }
        let destination = StudioFiles.directory.appendingPathComponent("\(next.id)-\(UUID()).\(url.pathExtension.isEmpty ? "mov" : url.pathExtension)")
        try FileManager.default.copyItem(at: url, to: destination)
        try FileManager.default.setAttributes([.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication], ofItemAtPath: destination.path)
        next.sourceName = destination.lastPathComponent; next.duration = duration; next.words = []
        next.invalidateRender(identityChanged: true); save(next); return next
    }
    func transcribe(_ project: VideoProject) async throws -> VideoProject {
        guard let source = project.sourceURL else { throw StudioError.message("Record or choose a video first.") }
        var next = project; next.words = try await captions.transcribe(source); next.invalidateRender(); save(next); return next
    }
    func render(_ project: VideoProject) async throws -> VideoProject {
        let (movie, thumbnail) = try await VideoExporter.render(project)
        var next = project; next.renderedName = movie.lastPathComponent; next.thumbnailName = thumbnail.lastPathComponent
        save(next); return next
    }
    func prepareRemote(_ project: VideoProject, institute: InstituteStore) async throws -> VideoProject {
        guard let client = institute.client, let owner = institute.session?.user.id else { throw StudioError.message("Sign in under Account to submit your video or record a speaker’s permission.") }
        if project.remoteID != nil {
            guard project.remoteOwnerID == owner else { throw StudioError.message("Sign in with the account that created this submission, or create a new draft.") }
            return project
        }
        struct Params: Encodable { let p_id: UUID; let p_speaker_name: String; let p_subject_kind: String; let p_kind: String; let p_ray: String; let p_principle: String }
        let rows: [RemoteVideo] = try await client.rpc("create_app_video", params: Params(p_id: project.remoteRequestID, p_speaker_name: project.speakerName, p_subject_kind: project.recordingSelf ? "self" : "guest", p_kind: project.kind, p_ray: project.ray, p_principle: project.principle)).execute().value
        guard let remote = rows.first else { throw StudioError.message("Your private submission could not be created.") }
        var next = project; next.remoteID = remote.id; next.remoteOwnerID = owner; save(next); return next
    }
    func submit(_ project: VideoProject, institute: InstituteStore) async throws -> VideoProject {
        guard let client = institute.client, let video = project.renderedURL, let thumbnail = project.thumbnailURL else { throw StudioError.message("Create your finished video first.") }
        var next = try await prepareRemote(project, institute: institute)
        guard let remote = next.remoteID, let owner = next.remoteOwnerID else { throw StudioError.message("Sign in before submitting.") }
        let prefix = "\(owner.uuidString.lowercased())/\(remote.uuidString.lowercased())"
        struct PermissionParams: Encodable { let p_id: UUID }
        try await client.rpc("validate_app_video_permission", params: PermissionParams(p_id: remote)).execute()
        next.reviewState = "uploading"; next.uploadLocked = true; save(next)
        // Upload immutable objects once. Retries reuse complete objects; an edit
        // must create a new submission instead of replacing reviewed media.
        for (file, name, mime) in [(video, "movie.mp4", "video/mp4"), (thumbnail, "thumbnail.jpg", "image/jpeg")] {
            let path = "\(prefix)/\(name)"
            do { try await client.storage.from("app-videos").upload(path, data: Data(contentsOf: file), options: FileOptions(contentType: mime, upsert: false)) }
            catch {
                let files = try await client.storage.from("app-videos").list(path: prefix)
                guard files.contains(where: { $0.name == name }) else { throw error }
            }
        }
        struct Params: Encodable { let p_id: UUID }
        try await client.rpc("queue_app_video", params: Params(p_id: remote)).execute()
        next.reviewState = "queued"; save(next); return next
    }
    func refresh(_ project: VideoProject, institute: InstituteStore) async throws -> VideoProject {
        guard let client = institute.client, let id = project.remoteID else { return project }
        let row: RemoteVideo = try await client.from("app_videos").select("id,owner_id,speaker_name,subject_kind,review_state,waiver_id,published_at,review_summary,permission_withdrawn_at").eq("id", value: id.uuidString).single().execute().value
        var next = project; next.reviewState = row.review_state == "draft" && next.uploadLocked ? "uploading" : row.review_state; next.waiverID = row.waiver_id; next.published = row.published_at != nil; next.permissionWithdrawn = row.permission_withdrawn_at != nil; save(next); return next
    }
    func publish(_ project: VideoProject, institute: InstituteStore) async throws -> VideoProject {
        guard let client = institute.client, let id = project.remoteID else { throw StudioError.message("Submit the video for review first.") }
        struct Params: Encodable { let p_id: UUID }
        try await client.rpc("publish_app_video", params: Params(p_id: id)).execute()
        return try await refresh(project, institute: institute)
    }
}
