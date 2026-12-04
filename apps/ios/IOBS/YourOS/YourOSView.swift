import SwiftUI

struct YourOSView: View {
    @EnvironmentObject private var institute: InstituteStore
    @StateObject private var engine: YourOSStore
    @MainActor init(engine: YourOSStore? = nil) { _engine = StateObject(wrappedValue: engine ?? YourOSStore()) }
    @FocusState private var answerFocused: Bool
    @State private var showAuth = false
    private var questions: [String] { ["Is this about you or your organization?", "What do you do?", "What makes you special?", "What are you most proud of?"].enumerated().map { index, fallback in institute.copy("your_os_question_\(index + 1)")?.headline ?? fallback } }
    var body: some View {
        ScrollViewReader { scroll in
        PageScroll {
            EditorialHeading(label: institute.copy("your_os_intro")?.label ?? "YourOS · Based on WorldOS", title: institute.copy("your_os_intro")?.headline ?? "What do you want to be known for?")
            Text(institute.copy("your_os_intro")?.body ?? "Four simple questions. Three possible identities. A starting point for the choices you make next.").foregroundStyle(InstituteStyle.muted)
            VStack(alignment: .leading, spacing: 12) {
                ForEach([("identity", "Identity", "Who you want to be.", "person.crop.circle"), ("choices", "Choices", "Decisions that make it real.", "point.topleft.down.to.point.bottomright.curvepath"), ("speed", "Speed", "Turn intention into action and learn.", "sparkles")], id: \.0) { key, title, body, symbol in
                    Label((institute.copy("your_os_" + key)?.headline ?? title) + " · " + (institute.copy("your_os_" + key)?.body ?? body), systemImage: symbol)
                }
            }.font(.subheadline).padding(18).frame(maxWidth: .infinity, alignment: .leading).background(InstituteStyle.accent.opacity(0.06), in: RoundedRectangle(cornerRadius: 16))
            VStack(alignment: .leading, spacing: 22) {
                Text("Question \(engine.draft.step + 1) of 4").font(.caption).foregroundStyle(InstituteStyle.accent)
                HStack(spacing: 6) { ForEach(0..<4) { index in Capsule().fill(index <= engine.draft.step ? InstituteStyle.accent : InstituteStyle.accent.opacity(0.12)).frame(height: 3) } }
                Text(questions[engine.draft.step]).font(.system(.title2, design: .serif)).fixedSize(horizontal: false, vertical: true)
                question
                ViewThatFits(in: .horizontal) {
                    HStack { actions }
                    VStack(alignment: .leading, spacing: 12) { actions }
                }
                Text("No account needed to try. On creation, your four answers go to OpenAI to generate suggestions. Avoid confidential details. Suggestions are cached privately for up to 25 hours. Your draft stays on this device.").font(.footnote).foregroundStyle(.secondary)
            }.padding(20).background(.white, in: RoundedRectangle(cornerRadius: 20)).disabled(engine.busy)
            if engine.busy { ProgressView("Finding your directions…").id("generation-status") }
            if let error = engine.error { Label(error, systemImage: "exclamationmark.triangle").font(.footnote).foregroundStyle(.red).accessibilityIdentifier("youros.error").id("generation-error") }
            if !engine.draft.suggestions.isEmpty { results.id("generation-results") }
            if let notice = engine.notice { Text(notice).font(.footnote).foregroundStyle(InstituteStyle.accent) }
            if !engine.saved.isEmpty {
                Divider(); Text("Your saved identities").font(.system(.title2, design: .serif))
                Text("Private to your profile. Available here and on the website.").font(.footnote).foregroundStyle(.secondary)
                ForEach(engine.saved) { identity in
                    VStack(alignment: .leading, spacing: 10) { Text(identity.statement).font(.system(.title3, design: .serif)); Text(identity.answers.subject == "individual" ? "Individual" : "Organization").font(.caption).foregroundStyle(.secondary) }.padding(18).frame(maxWidth: .infinity, alignment: .leading).background(.white, in: RoundedRectangle(cornerRadius: 16))
                }
            }
        }
        .onChange(of: engine.busy) { _, busy in if busy { scroll.scrollTo("generation-status", anchor: .center) } }
        .onChange(of: engine.error) { _, error in if error != nil { scroll.scrollTo("generation-error", anchor: .center) } }
        .onChange(of: engine.draft.suggestions) { _, suggestions in if !suggestions.isEmpty { scroll.scrollTo("generation-results", anchor: .top) } }
        }.navigationTitle("YourOS").navigationBarTitleDisplayMode(.inline)
        .task(id: institute.session?.user.id) {
            if institute.authReady { engine.reconcile(owner: institute.session?.user.id) }
            await engine.loadSaved(institute: institute)
        }
        .onChange(of: institute.authReady) { _, ready in if ready { engine.reconcile(owner: institute.session?.user.id) } }
        .sheet(isPresented: $showAuth) { YourOSAuthView { showAuth = false; Task { _ = await engine.save(institute: institute) } } }
    }
    @ViewBuilder private var question: some View {
        if engine.draft.step == 0 {
            ForEach([("individual", "Me", "An individual identity"), ("organization", "My organization", "A company, institution, authority or team")], id: \.0) { value, title, subtitle in
                Button { engine.draft.answers.subject = value; engine.draft.changedAnswers() } label: {
                    HStack(alignment: .top, spacing: 12) { Image(systemName: engine.draft.answers.subject == value ? "largecircle.fill.circle" : "circle"); VStack(alignment: .leading, spacing: 6) { Text(title).font(.headline); Text(subtitle).font(.footnote).foregroundStyle(.secondary) }; Spacer(minLength: 0) }.padding(16).frame(maxWidth: .infinity, alignment: .leading).background(engine.draft.answers.subject == value ? InstituteStyle.accent.opacity(0.08) : InstituteStyle.paper, in: RoundedRectangle(cornerRadius: 12))
                }.buttonStyle(.plain).accessibilityAddTraits(engine.draft.answers.subject == value ? .isSelected : [])
            }
        } else {
            if engine.draft.step == 1, engine.draft.answers.subject == "organization" {
                Picker("What do you offer?", selection: $engine.draft.answers.activity) {
                    Text("Product").tag("product"); Text("Service").tag("service"); Text("Administration").tag("administration"); Text("Something else").tag("other")
                }.pickerStyle(.menu).onChange(of: engine.draft.answers.activity) { _, _ in engine.draft.changedAnswers() }
            }
            Text(engine.draft.step == 1 ? doingLabel : engine.draft.step == 3 ? "Think of a person or moment—not necessarily an award or achievement." : "A few words are enough.").font(.subheadline)
            TextField(engine.draft.step == 3 ? "One example is enough." : "Your answer", text: answerBinding, axis: .vertical).lineLimit(4...7).textFieldStyle(.roundedBorder).accessibilityLabel(questions[engine.draft.step]).focused($answerFocused).id(engine.draft.step)
            Text("\(answerBinding.wrappedValue.count) / 320").font(.caption).foregroundStyle(.secondary)
        }
    }
    private var doingLabel: String {
        if engine.draft.answers.subject == "individual" { return "What do you spend your time doing?" }
        return ["product":"What do you sell?", "service":"How do you help?", "administration":"What do you administer?", "other":"What does your organization do?"][engine.draft.answers.activity] ?? "What do you do?"
    }
    private var answerBinding: Binding<String> {
        let step = engine.draft.step
        func current() -> String { switch step { case 1: return engine.draft.answers.doing; case 2: return engine.draft.answers.special; default: return engine.draft.answers.proud } }
        return Binding(get: current, set: { value in
            let text = String(value.prefix(320))
            guard text != current() else { return }
            switch step { case 1: engine.draft.answers.doing = text; case 2: engine.draft.answers.special = text; default: engine.draft.answers.proud = text }
            engine.draft.changedAnswers(); engine.error = nil; engine.notice = nil
        })
    }
    @ViewBuilder private var actions: some View {
        if engine.draft.step > 0 { Button("Back") { engine.draft.step -= 1 }.buttonStyle(.bordered) }
        Button(engine.draft.step == 3 ? "Create my identities" : "Continue") {
            answerFocused = false
            if engine.draft.step < 3 { engine.draft.step += 1 } else { Task { await engine.generate(institute: institute) } }
        }.buttonStyle(.borderedProminent).disabled(engine.draft.step > 0 && answerBinding.wrappedValue.trimmingCharacters(in: .whitespacesAndNewlines).count < 2)
    }
    private var results: some View {
        VStack(alignment: .leading, spacing: 22) {
            Divider(); Text("Which feels most like you?").font(.system(.title, design: .serif))
            Text("Choose a direction, then make the words your own.").foregroundStyle(.secondary)
            ForEach(Array(engine.draft.suggestions.enumerated()), id: \.offset) { index, suggestion in
                Button { engine.draft.selected = index; engine.draft.statement = suggestion.statement; engine.draft.saveID = UUID(); engine.notice = nil } label: {
                    VStack(alignment: .leading, spacing: 14) {
                        HStack(alignment: .top, spacing: 10) { Text(suggestion.statement).font(.system(.title3, design: .serif)).fixedSize(horizontal: false, vertical: true); Spacer(minLength: 0); if engine.draft.selected == index { Image(systemName: "checkmark.circle.fill") } }
                    }.padding(18).frame(maxWidth: .infinity, alignment: .leading).background(engine.draft.selected == index ? InstituteStyle.accent.opacity(0.09) : .white, in: RoundedRectangle(cornerRadius: 16))
                }.buttonStyle(.plain).accessibilityAddTraits(engine.draft.selected == index ? .isSelected : [])
                DisclosureGroup("Why this direction?") {
                    Text(suggestion.why).font(.footnote).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
                }.font(.footnote)
            }
            Text("Your identity · edit freely").font(.headline)
            TextField("Your identity", text: Binding(get: { engine.draft.statement }, set: { engine.draft.statement = String($0.prefix(500)); engine.notice = nil }), axis: .vertical).lineLimit(3...8).textFieldStyle(.roundedBorder)
            Button(engine.saving ? "Saving…" : "Save my identity") {
                if institute.session == nil { showAuth = true } else { Task { _ = await engine.save(institute: institute) } }
            }.buttonStyle(.borderedProminent).disabled(engine.saving || engine.draft.statement.trimmingCharacters(in: .whitespacesAndNewlines).count < 8)
            ViewThatFits(in: .horizontal) {
                HStack { resultActions }
                VStack(alignment: .leading, spacing: 12) { resultActions }
            }
            Text("Saving requires a profile. Saved identities are private; nothing is published. Editing and copying do not call AI.").font(.footnote).foregroundStyle(.secondary)
            Text("What is one choice you could make this week that would make this identity more real?").font(.system(.title2, design: .serif)).padding(.top, 14)
            NavigationLink("Reflect in your journal") { JournalView() }
        }
    }
    @ViewBuilder private var resultActions: some View {
        Button("Copy") { UIPasteboard.general.string = engine.draft.statement; engine.notice = "Copied." }.buttonStyle(.bordered)
        Button("Try another direction") { Task { await engine.generate(institute: institute, again: true) } }.buttonStyle(.bordered).disabled(engine.busy)
    }
}
struct YourOSAuthView: View {
    @EnvironmentObject private var institute: InstituteStore
    @Environment(\.dismiss) private var dismiss
    let success: () -> Void
    @State private var join = false
    @State private var name = ""
    @State private var email = ""
    @State private var password = ""
    @State private var busy = false
    @State private var message: String?
    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Text(join ? "Create a profile to keep this identity." : "Log in to keep this identity.").font(.system(.title2, design: .serif))
                    if join { TextField("Full name", text: $name).textContentType(.name) }
                    TextField("Email", text: $email).textContentType(.emailAddress).keyboardType(.emailAddress).textInputAutocapitalization(.never).autocorrectionDisabled()
                    SecureField("Password", text: $password).textContentType(join ? .newPassword : .password)
                    Button(busy ? "Please wait…" : join ? "Create profile and save" : "Log in and save") { Task { await submit() } }.disabled(busy || email.isEmpty || password.count < 6 || (join && name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty))
                    Button(join ? "I already have an account" : "Create a profile") { join.toggle(); message = nil }
                }
                if let message { Section { Text(message).font(.footnote) } }
                Section { NavigationLink("Privacy and legal") { InstituteWebView(path: "/legal", title: "Privacy and legal") } }
            }.navigationTitle("Keep your identity").navigationBarTitleDisplayMode(.inline).toolbar { ToolbarItem(placement: .cancellationAction) { Button("Keep exploring") { dismiss() } } }
        }
    }
    private func submit() async {
        busy = true; message = nil; defer { busy = false }
        if join {
            guard let client = institute.client else { message = "Account creation is unavailable."; return }
            do {
                let response = try await client.auth.signUp(email: email.trimmingCharacters(in: .whitespacesAndNewlines), password: password, data: ["full_name": .string(name)])
                guard let session = response.session else { message = "Check your email to confirm your account, then return here and log in. Your identity is still here."; return }
                institute.session = session; await institute.loadProfile(); password = ""; success()
            } catch { message = "Please check your details and try again. Your identity has been kept." }
        } else {
            await institute.signIn(email: email, password: password)
            if institute.session != nil { password = ""; success() } else { message = institute.authError }
        }
    }
}
