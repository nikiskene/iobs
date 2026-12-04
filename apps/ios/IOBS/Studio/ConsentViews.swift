import SwiftUI
import PencilKit
import Supabase

struct ReleaseConsentView: View {
    @EnvironmentObject private var institute: InstituteStore
    @Environment(\.dismiss) private var dismiss
    let project: VideoProject
    let onSigned: (UUID?) -> Void
    @State private var release: AppRelease?
    @State private var accepted = false
    @State private var email = ""
    @State private var drawing = PKDrawing()
    @State private var busy = false
    @State private var error: String?
    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Text(project.recordingSelf ? "Your contribution. Your permission." : "Permission from \(project.speakerName)")
                        .font(.system(.title2, design: .serif))
                    Text(project.recordingSelf ? "The app’s terms include this existing media release. Your acceptance applies when you record yourself. It never gives permission on behalf of someone else." : "Please hand the device to the speaker. They must read and sign for this video. A previous signature cannot be reused.")
                    Link("Read the app terms", destination: IOBSConfig.web("/legal"))
                }
                if let release {
                    Section("Media release · \(release.version)") { Text(release.legal_text).font(.body).textSelection(.enabled) }
                    if !project.recordingSelf {
                        Section("Speaker") {
                            Text(project.speakerName)
                            TextField("Speaker’s email", text: $email).textContentType(.emailAddress).keyboardType(.emailAddress).textInputAutocapitalization(.never)
                            Text("Signing for this video only. Your signature and contact details are stored privately.").font(.footnote)
                        }
                    }
                    Section {
                        Toggle("I am at least 18, signing for myself, and have read and accept the terms and media release above.", isOn: $accepted)
                        if !project.recordingSelf {
                            SignaturePad(drawing: $drawing).frame(height: 180).background(.white)
                            Button("Clear signature") { drawing = PKDrawing() }
                        }
                        Button(busy ? "Saving permission…" : project.recordingSelf ? "Accept and continue" : "Sign for this video") { Task { await sign(release) } }
                            .disabled(!accepted || busy || (!project.recordingSelf && (drawing.strokes.isEmpty || !email.contains("@"))))
                    }
                } else { ProgressView("Loading release…") }
                if let error { Text(error).foregroundStyle(.red) }
            }
            .navigationTitle("Permission")
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Close") { dismiss() }.disabled(busy) } }
            .task {
                guard let url = Bundle.main.url(forResource: "MediaRelease", withExtension: "json"), let data = try? Data(contentsOf: url) else { error = "The release could not be loaded."; return }
                release = try? JSONDecoder().decode(AppRelease.self, from: data)
            }
        }.interactiveDismissDisabled(busy)
    }
    private func sign(_ release: AppRelease) async {
        guard let client = institute.client, institute.session != nil else { error = "Sign in under Account first."; return }
        busy = true; defer { busy = false }
        do {
            if project.recordingSelf {
                struct Params: Encodable { let p_version: String }
                try await client.rpc("accept_app_media_release", params: Params(p_version: release.version)).execute()
                onSigned(nil)
            } else {
                guard let videoID = project.remoteID else { throw StudioError.message("Create this video’s private submission before signing.") }
                let format = UIGraphicsImageRendererFormat(); format.scale = 1
                let image = UIGraphicsImageRenderer(size: CGSize(width: 1000, height: 300), format: format).image { _ in
                    UIColor.white.setFill(); UIRectFill(CGRect(x: 0, y: 0, width: 1000, height: 300))
                    drawing.image(from: drawing.bounds.insetBy(dx: -10, dy: -10), scale: 2).draw(in: CGRect(x: 20, y: 20, width: 960, height: 260))
                }
                guard let data = image.pngData() else { throw StudioError.message("Please draw your signature again.") }
                struct Payload: Encodable { let full_name: String; let email: String; let accepted: Bool; let version: String; let signature: String; let video_id: UUID }
                struct Receipt: Decodable { let id: UUID }
                let receipt: Receipt = try await client.functions.invoke("submit-waiver", options: FunctionInvokeOptions(body: Payload(full_name: project.speakerName, email: email.trimmingCharacters(in: .whitespacesAndNewlines), accepted: true, version: release.version, signature: "data:image/png;base64,\(data.base64EncodedString())", video_id: videoID)))
                onSigned(receipt.id)
            }
            dismiss()
        } catch { self.error = "Permission could not be recorded. \(error.localizedDescription)" }
    }
}
struct SignaturePad: UIViewRepresentable {
    @Binding var drawing: PKDrawing
    func makeCoordinator() -> Coordinator { Coordinator(self) }
    func makeUIView(context: Context) -> PKCanvasView {
        let canvas = PKCanvasView(); canvas.delegate = context.coordinator
        canvas.drawingPolicy = .anyInput; canvas.tool = PKInkingTool(.pen, color: .black, width: 3)
        canvas.backgroundColor = .white; return canvas
    }
    func updateUIView(_ canvas: PKCanvasView, context: Context) { if canvas.drawing != drawing { canvas.drawing = drawing } }
    class Coordinator: NSObject, PKCanvasViewDelegate {
        var parent: SignaturePad
        init(_ parent: SignaturePad) { self.parent = parent }
        func canvasViewDrawingDidChange(_ canvasView: PKCanvasView) { parent.drawing = canvasView.drawing }
    }
}
