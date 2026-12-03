import Foundation
import AVFoundation
import UIKit

@MainActor
enum VideoExporter {
    static func render(_ project: VideoProject) async throws -> (URL, URL) {
        guard let source = project.sourceURL, project.hasName else { throw StudioError.message("Choose a video and enter the speaker’s name first.") }
        let asset = AVURLAsset(url: source)
        let duration = try await asset.load(.duration)
        let seconds = duration.seconds
        guard seconds.isFinite, seconds > 0, seconds <= 60.5 else { throw StudioError.message("Choose a video of up to 60 seconds.") }
        guard let track = try await asset.loadTracks(withMediaType: .video).first else { throw StudioError.message("This file has no video track.") }
        let size = try await track.load(.naturalSize), transform = try await track.load(.preferredTransform)
        let composition = AVMutableComposition()
        guard let video = composition.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else { throw StudioError.message("The video could not be prepared.") }
        try video.insertTimeRange(CMTimeRange(start: .zero, duration: duration), of: track, at: .zero)
        if let sourceAudio = try await asset.loadTracks(withMediaType: .audio).first,
           let audio = composition.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
            try audio.insertTimeRange(CMTimeRange(start: .zero, duration: duration), of: sourceAudio, at: .zero)
        }
        let canvas = CaptionLayout.canvas
        let content = CGRect(x: 18, y: 112, width: canvas.width - 36, height: canvas.height - 230)
        let bounds = CGRect(origin: .zero, size: size).applying(transform)
        let scale = min(content.width / abs(bounds.width), content.height / abs(bounds.height))
        let fitted = transform.concatenating(CGAffineTransform(translationX: -bounds.minX, y: -bounds.minY))
            .concatenating(CGAffineTransform(scaleX: scale, y: scale))
            .concatenating(CGAffineTransform(translationX: content.midX - abs(bounds.width) * scale / 2, y: content.midY - abs(bounds.height) * scale / 2))
        let instruction = StudioVideoInstruction(trackID: video.trackID, transform: fitted, duration: duration, project: project)
        let movie = AVMutableVideoComposition()
        movie.renderSize = canvas; movie.frameDuration = CMTime(value: 1, timescale: 30)
        movie.instructions = [instruction]; movie.customVideoCompositorClass = StudioCompositor.self
        let output = StudioFiles.directory.appendingPathComponent("\(project.id)-\(UUID()).mp4")
        guard let export = AVAssetExportSession(asset: composition, presetName: AVAssetExportPreset1280x720) else { throw StudioError.message("Video export is unavailable.") }
        export.outputURL = output; export.outputFileType = .mp4; export.shouldOptimizeForNetworkUse = true; export.videoComposition = movie
        let timeout = Task { @MainActor in
            do { try await Task.sleep(nanoseconds: 120_000_000_000); export.cancelExport() } catch { }
        }
        defer { timeout.cancel() }
        await export.export()
        guard export.status == .completed else { throw export.error ?? StudioError.message("Video export failed. Your original is safe.") }
        let thumbnail = try await makeThumbnail(project, asset: asset)
        return (output, thumbnail)
    }
    private static func makeThumbnail(_ project: VideoProject, asset: AVAsset) async throws -> URL {
        let generator = AVAssetImageGenerator(asset: asset); generator.appliesPreferredTrackTransform = true; generator.maximumSize = CGSize(width: 1080, height: 1920)
        let result = try await generator.image(at: CMTime(seconds: min(0.7, project.duration / 2), preferredTimescale: 600))
        let image = UIImage(cgImage: result.image)
        let format = UIGraphicsImageRendererFormat(); format.scale = 1
        let thumbnail = UIGraphicsImageRenderer(size: CaptionLayout.canvas, format: format).image { _ in
            UIColor(red: 0.06, green: 0.10, blue: 0.08, alpha: 1).setFill(); UIRectFill(CGRect(origin: .zero, size: CaptionLayout.canvas))
            let rect = CGRect(x: 24, y: 150, width: 672, height: 870)
            let scale = min(rect.width / image.size.width, rect.height / image.size.height)
            image.draw(in: CGRect(x: rect.midX - image.size.width * scale / 2, y: rect.midY - image.size.height * scale / 2, width: image.size.width * scale, height: image.size.height * scale))
            project.palette.color.setStroke(); let outline = UIBezierPath(rect: rect); outline.lineWidth = 4; outline.stroke()
            let p = NSMutableParagraphStyle(); p.alignment = .center
            ("BEAUTIFUL SUCCESS" as NSString).draw(in: CGRect(x: 36, y: 65, width: 648, height: 50), withAttributes: [.font: UIFont.systemFont(ofSize: 29, weight: .semibold), .foregroundColor: project.palette.color, .paragraphStyle: p])
            (project.speakerName as NSString).draw(in: CGRect(x: 36, y: 1060, width: 648, height: 160), withAttributes: [.font: UIFont(name: "Georgia", size: 52)!, .foregroundColor: UIColor.white, .paragraphStyle: p])
        }
        let url = StudioFiles.directory.appendingPathComponent("\(project.id)-\(UUID()).jpg")
        guard let data = thumbnail.jpegData(compressionQuality: 0.88) else { throw StudioError.message("The thumbnail could not be created.") }
        try data.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication]); return url
    }
}
