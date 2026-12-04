import AVFoundation
import CoreImage
import UIKit

// Draw captions into the actual movie with Core Image. This avoids the separate
// Core Animation/XPC renderer, which crashes on the installed Duo simulator.
final class StudioVideoInstruction: NSObject, AVVideoCompositionInstructionProtocol {
    let timeRange: CMTimeRange
    let enablePostProcessing = false
    let containsTweening = true
    let requiredSourceTrackIDs: [NSValue]?
    let passthroughTrackID = kCMPersistentTrackID_Invalid
    let trackID: CMPersistentTrackID
    let transform: CGAffineTransform
    let project: VideoProject
    let frameImage: CIImage
    private var captionKey = Int.min
    private var captionImage: CIImage?
    init(trackID: CMPersistentTrackID, transform: CGAffineTransform, duration: CMTime, project: VideoProject) {
        self.trackID = trackID; self.transform = transform; self.project = project
        timeRange = CMTimeRange(start: .zero, duration: duration)
        requiredSourceTrackIDs = [NSNumber(value: trackID)]
        frameImage = CIImage(cgImage: Self.frame(project).cgImage!)
        super.init()
    }
    func caption(at time: Double) -> CIImage? {
        let chunk = CaptionLayout.chunks(project.words).first(where: { time >= $0[0].start && time < $0.last!.start + $0.last!.duration + 0.15 })
        guard let chunk else { captionKey = Int.min; captionImage = nil; return nil }
        let active = chunk.first(where: { time >= $0.start && time < $0.start + $0.duration })
        let key = chunk[0].id * 1000 + (active?.id ?? -1)
        if key != captionKey {
            captionKey = key
            captionImage = CaptionLayout.preview(project, at: time).cgImage.map { CIImage(cgImage: $0).transformed(by: CGAffineTransform(translationX: 0, y: 30)) }
        }
        return captionImage
    }
    private static func frame(_ project: VideoProject) -> UIImage {
        let format = UIGraphicsImageRendererFormat(); format.scale = 1
        return UIGraphicsImageRenderer(size: CaptionLayout.canvas, format: format).image { _ in
            let rect = CGRect(x: 18, y: 112, width: 684, height: 1050)
            project.palette.color.setStroke(); let frame = UIBezierPath(rect: rect); frame.lineWidth = 3; frame.stroke()
            let paragraph = NSMutableParagraphStyle(); paragraph.alignment = .center; paragraph.lineBreakMode = .byTruncatingTail
            ("BEAUTIFUL SUCCESS" as NSString).draw(in: CGRect(x: 30, y: 42, width: 660, height: 40), withAttributes: [.font: UIFont.systemFont(ofSize: 24, weight: .semibold), .foregroundColor: project.palette.color, .paragraphStyle: paragraph])
            (project.speakerName as NSString).draw(in: CGRect(x: 30, y: 1190, width: 660, height: 52), withAttributes: [.font: UIFont.systemFont(ofSize: 31, weight: .medium), .foregroundColor: UIColor.white, .paragraphStyle: paragraph])
        }
    }
}
final class StudioCompositor: NSObject, AVVideoCompositing {
    var sourcePixelBufferAttributes: [String: Any]? { [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA] }
    var requiredPixelBufferAttributesForRenderContext: [String: Any] { [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA] }
    private let queue = DispatchQueue(label: "cc.iobs.studio.compositor")
    private let context = CIContext(options: [.useSoftwareRenderer: true])
    func renderContextChanged(_ newRenderContext: AVVideoCompositionRenderContext) {}
    func startRequest(_ request: AVAsynchronousVideoCompositionRequest) {
        queue.async { [self] in
            autoreleasepool {
                guard let instruction = request.videoCompositionInstruction as? StudioVideoInstruction,
                      let source = request.sourceFrame(byTrackID: instruction.trackID),
                      let output = request.renderContext.newPixelBuffer() else {
                    request.finish(with: StudioError.message("The video frame could not be rendered.")); return
                }
                let bounds = CGRect(origin: .zero, size: CaptionLayout.canvas)
                let paper = CIImage(color: CIColor(red: 0.06, green: 0.10, blue: 0.08)).cropped(to: bounds)
                let film = CIImage(cvPixelBuffer: source).transformed(by: instruction.transform)
                var image = instruction.frameImage.composited(over: film.composited(over: paper))
                if let caption = instruction.caption(at: request.compositionTime.seconds) { image = caption.composited(over: image) }
                context.render(image.cropped(to: bounds), to: output, bounds: bounds, colorSpace: CGColorSpaceCreateDeviceRGB())
                request.finish(withComposedVideoFrame: output)
            }
        }
    }
}
