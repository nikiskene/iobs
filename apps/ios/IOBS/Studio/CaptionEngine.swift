import Foundation
import Speech
import AVFoundation
import UIKit

@MainActor
final class CaptionEngine {
    private var recognition: SFSpeechRecognitionTask?
    func transcribe(_ url: URL) async throws -> [CaptionWord] {
        let permission = await withCheckedContinuation { continuation in SFSpeechRecognizer.requestAuthorization { continuation.resume(returning: $0) } }
        guard permission == .authorized else { throw StudioError.message("Allow Speech Recognition in Settings to create captions. Your draft stays on this device.") }
        guard let recognizer = SFSpeechRecognizer(locale: Locale.current), recognizer.isAvailable, recognizer.supportsOnDeviceRecognition else {
            throw StudioError.message("On-device captions are unavailable for this language. You can enter a transcript instead; no audio has been sent to a speech service.")
        }
        let request = SFSpeechURLRecognitionRequest(url: url)
        request.requiresOnDeviceRecognition = true
        request.shouldReportPartialResults = false
        return try await withCheckedThrowingContinuation { continuation in
            var completed = false
            recognition = recognizer.recognitionTask(with: request) { result, error in
                guard !completed else { return }
                if let result, result.isFinal {
                    completed = true
                    let words = result.bestTranscription.segments.enumerated().map { CaptionWord(id: $0.offset, text: $0.element.substring, start: $0.element.timestamp, duration: max(0.08, $0.element.duration)) }
                    continuation.resume(returning: words)
                } else if let error { completed = true; continuation.resume(throwing: error) }
            }
        }
    }
}
enum StudioError: LocalizedError {
    case message(String)
    var errorDescription: String? { if case let .message(text) = self { return text }; return nil }
}

// One layout engine drives both the preview and the movie's burned-in captions.
struct CaptionPlacement { let word: CaptionWord; let rect: CGRect }
enum CaptionLayout {
    static let canvas = CGSize(width: 720, height: 1280)
    static func chunks(_ words: [CaptionWord]) -> [[CaptionWord]] {
        stride(from: 0, to: words.count, by: 4).map { Array(words[$0..<min($0 + 4, words.count)]) }
    }
    static func placements(_ words: [CaptionWord], font: UIFont) -> [CaptionPlacement] {
        let maxWidth: CGFloat = 600, gap: CGFloat = 16, line: CGFloat = font.lineHeight + 10
        var lines: [[(CaptionWord, CGFloat)]] = [[]]; var used: CGFloat = 0
        for word in words {
            let width = min(maxWidth, ceil((word.text as NSString).size(withAttributes: [.font: font]).width) + 12)
            if used + width > maxWidth, !lines[lines.count - 1].isEmpty { lines.append([]); used = 0 }
            lines[lines.count - 1].append((word, width)); used += width + gap
        }
        var result: [CaptionPlacement] = []
        for (index, row) in lines.enumerated() {
            let width = row.reduce(CGFloat(0)) { $0 + $1.1 } + CGFloat(max(0, row.count - 1)) * gap
            var x = (720 - width) / 2
            for (word, w) in row { result.append(.init(word: word, rect: CGRect(x: x, y: CGFloat(index) * line, width: w, height: line))); x += w + gap }
        }
        return result
    }
    static func wordImage(_ word: String, font: UIFont, size: CGSize, highlighted: Bool, palette: CaptionPalette) -> UIImage {
        let format = UIGraphicsImageRendererFormat(); format.scale = 1
        return UIGraphicsImageRenderer(size: size, format: format).image { context in
            if highlighted { palette.color.setFill(); UIBezierPath(roundedRect: CGRect(origin: .zero, size: size), cornerRadius: 9).fill() }
            let shadow = NSShadow(); shadow.shadowColor = UIColor.black.withAlphaComponent(0.85); shadow.shadowBlurRadius = highlighted ? 0 : 6
            let paragraph = NSMutableParagraphStyle(); paragraph.alignment = .center; paragraph.lineBreakMode = .byTruncatingTail
            (word as NSString).draw(in: CGRect(x: 4, y: 3, width: size.width - 8, height: size.height), withAttributes: [.font: font, .foregroundColor: highlighted ? UIColor.black : UIColor.white, .paragraphStyle: paragraph, .shadow: shadow])
            _ = context
        }
    }
    static func preview(_ project: VideoProject, at time: Double) -> UIImage {
        let format = UIGraphicsImageRendererFormat(); format.scale = 1
        return UIGraphicsImageRenderer(size: CGSize(width: 720, height: 400), format: format).image { _ in
            guard let chunk = chunks(project.words).first(where: { time >= $0[0].start && time < $0.last!.start + $0.last!.duration + 0.15 }) else { return }
            let font = project.font.uiFont(project.fontSize * 2)
            for item in placements(chunk, font: font) {
                wordImage(item.word.text, font: font, size: item.rect.size, highlighted: time >= item.word.start && time < item.word.start + item.word.duration, palette: project.palette).draw(in: item.rect)
            }
        }
    }
}
