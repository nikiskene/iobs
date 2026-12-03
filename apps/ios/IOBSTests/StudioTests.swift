import XCTest
import AVFoundation
import Vision
@testable import IOBS

@MainActor
final class StudioTests: XCTestCase {
    func testDraftIdentityAndSealing() throws {
        var draft = VideoProject(speakerName: "Ada Example")
        let first = draft.remoteRequestID
        draft.waiverID = UUID(); draft.remoteID = UUID(); draft.renderedName = "finished.mp4"
        draft.recordingSelf = false; draft.speakerName = "Another Speaker"; draft.invalidateRender(identityChanged: true)
        XCTAssertNil(draft.waiverID); XCTAssertNil(draft.remoteID); XCTAssertNil(draft.renderedName); XCTAssertNotEqual(first, draft.remoteRequestID)
        draft.uploadLocked = true; XCTAssertFalse(draft.canEdit)
        let roundTrip = try JSONDecoder().decode(VideoProject.self, from: JSONEncoder().encode(draft))
        XCTAssertEqual(roundTrip, draft)
    }
    func testCaptionTimingChangesHighlight() throws {
        var draft = VideoProject(speakerName: "Ada Example")
        draft.words = [.init(id: 0, text: "Beautiful", start: 0.1, duration: 0.8), .init(id: 1, text: "success", start: 1.0, duration: 0.8)]
        let first = CaptionLayout.preview(draft, at: 0.4).pngData()
        let second = CaptionLayout.preview(draft, at: 1.4).pngData()
        let blank = CaptionLayout.preview(draft, at: 2.8).pngData()
        XCTAssertNotEqual(first, second); XCTAssertNotEqual(first, blank)
        for font in CaptionFont.allCases {
            let placements = CaptionLayout.placements(draft.words, font: font.uiFont(72))
            XCTAssertEqual(placements.count, 2)
            XCTAssertTrue(placements.allSatisfy { $0.rect.minX >= 0 && $0.rect.maxX <= 720 })
        }
    }
    func testFinishedMovieAndNamedThumbnail() async throws {
        let fixture = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "StudioFixture", withExtension: "mp4"))
        let input = StudioFiles.directory.appendingPathComponent("fixture-\(UUID()).mp4")
        try FileManager.default.copyItem(at: fixture, to: input)
        var project = VideoProject(speakerName: "Ada Example")
        project.sourceName = input.lastPathComponent; project.duration = 3
        project.words = [.init(id: 0, text: "Beautiful", start: 0.1, duration: 0.8), .init(id: 1, text: "success", start: 1.0, duration: 0.8)]
        let (movie, thumbnail) = try await VideoExporter.render(project)
        defer { for url in [input,movie,thumbnail] { try? FileManager.default.removeItem(at: url) } }
        XCTAssertGreaterThan(try Data(contentsOf: movie).count, 2000)
        let asset = AVURLAsset(url: movie), duration = try await asset.load(.duration)
        XCTAssertEqual(duration.seconds, 3, accuracy: 0.1)
        let tracks = try await asset.loadTracks(withMediaType: .video)
        let track = try XCTUnwrap(tracks.first)
        let size = try await track.load(.naturalSize)
        XCTAssertEqual(size.width, 720); XCTAssertEqual(size.height, 1280)
        let thumbImage = try XCTUnwrap(UIImage(contentsOfFile: thumbnail.path))
        let attachment = XCTAttachment(image: thumbImage); attachment.name = "Generated speaker thumbnail"; attachment.lifetime = .keepAlways; add(attachment)
        let image = try XCTUnwrap(thumbImage.cgImage)
        let request = VNRecognizeTextRequest(); request.recognitionLevel = .accurate
        try VNImageRequestHandler(cgImage: image).perform([request])
        let text = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " ")
        XCTAssertTrue(text.contains("Ada Example"), "Thumbnail must contain the speaker’s name: \(text)")
        let generator = AVAssetImageGenerator(asset: asset); generator.appliesPreferredTrackTransform = true
        generator.requestedTimeToleranceBefore = .zero; generator.requestedTimeToleranceAfter = .zero
        let frameA = try await generator.image(at: CMTime(seconds: 0.4, preferredTimescale: 600)).image
        let frameB = try await generator.image(at: CMTime(seconds: 1.4, preferredTimescale: 600)).image
        let captionOCR = VNRecognizeTextRequest(); captionOCR.recognitionLevel = .accurate
        try VNImageRequestHandler(cgImage: frameA).perform([captionOCR])
        let captionText = (captionOCR.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " ")
        XCTAssertTrue(captionText.lowercased().contains("beautiful") && captionText.lowercased().contains("success"), "Exported movie must contain captions: \(captionText)")
        let captionAttachment = XCTAttachment(image: UIImage(cgImage: frameA)); captionAttachment.name = "Exported word-highlight frame"; captionAttachment.lifetime = .keepAlways; add(captionAttachment)
        XCTAssertNotEqual(UIImage(cgImage: frameA).pngData(), UIImage(cgImage: frameB).pngData(), "Export must preserve timed highlighting")
    }
}
