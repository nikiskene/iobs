import SwiftUI
import UniformTypeIdentifiers

// Stable codes keep reflections useful as a portable dataset, independent of UI copy.
enum JournalPrinciple: String, Codable, CaseIterable, Identifiable {
    case offer, create, influence, assets, outlasts
    var id: String { rawValue }
    var title: String { rawValue.capitalized }
    var question: String {
        switch self {
        case .offer: return "What can I offer?"
        case .create: return "What can I create?"
        case .influence: return "What is my influence?"
        case .assets: return "What can my assets set in motion?"
        case .outlasts: return "What outlasts me?"
        }
    }
    var prompt: String {
        switch self {
        case .offer: return "What did you give—time, attention, knowledge or care—and who benefited?"
        case .create: return "What became possible because of something you made or changed?"
        case .influence: return "Whose choices did you influence? What did your example encourage?"
        case .assets: return "What did your resources, relationships or opportunities set in motion?"
        case .outlasts: return "What might carry on beyond your own involvement?"
        }
    }
}
struct JournalEntry: Codable, Identifiable, Equatable {
    var id = UUID()
    var date = Date()
    var updatedAt = Date()
    var moment = ""
    var principles: [JournalPrinciple] = [.offer]
    var reflection = ""
    var nextStep = ""
    var ray = "me"
    var valid: Bool { !moment.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && !principles.isEmpty }
}
struct JournalDataset: Codable {
    let schemaVersion: Int
    let exportedAt: Date
    let entries: [JournalEntry]
}
@MainActor final class JournalStore: ObservableObject {
    @Published private(set) var entries: [JournalEntry] = []
    @Published var error: String?
    private var file: URL?
    private let directory: URL
    init(directory: URL? = nil) {
        self.directory = directory ?? FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("IOBSJournal", isDirectory: true)
    }
    func load(owner: UUID?) {
        // Clear first so one account's reflections never appear in another account's view.
        entries = []; error = nil
        file = directory.appendingPathComponent((owner?.uuidString ?? "on-this-device") + ".json")
        guard let file, FileManager.default.fileExists(atPath: file.path) else { return }
        do { entries = try JSONDecoder().decode([JournalEntry].self, from: Data(contentsOf: file)).sorted { $0.date > $1.date } }
        catch { self.error = "Your journal could not be opened. Existing entries have not been overwritten."; self.file = nil }
    }
    func save(_ entry: JournalEntry) {
        guard entry.valid, let file else { return }
        var next = entries.filter { $0.id != entry.id }; var edited = entry; edited.updatedAt = Date(); next.append(edited); next.sort { $0.date > $1.date }
        do {
            try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
            var excluded = directory; var values = URLResourceValues(); values.isExcludedFromBackup = true; try excluded.setResourceValues(values)
            try JSONEncoder().encode(next).write(to: file, options: [.atomic, .completeFileProtection])
            entries = next; error = nil
        } catch { self.error = "Your entry could not be saved. Please try again." }
    }
    func export() throws -> URL {
        let destination = FileManager.default.temporaryDirectory.appendingPathComponent("Beautiful-Success-Journal-\(UUID().uuidString.prefix(8)).json")
        let encoder = JSONEncoder(); encoder.outputFormatting = [.prettyPrinted, .sortedKeys]; encoder.dateEncodingStrategy = .iso8601
        try encoder.encode(JournalDataset(schemaVersion: 1, exportedAt: Date(), entries: entries)).write(to: destination, options: [.atomic, .completeFileProtection])
        return destination
    }
    func count(_ principle: JournalPrinciple, from start: Date, until end: Date) -> Int {
        entries.filter { $0.date >= start && $0.date < end && $0.principles.contains(principle) }.count
    }
}

struct JournalView: View {
    @EnvironmentObject private var institute: InstituteStore
    @StateObject private var journal = JournalStore()
    @State private var editing: JournalEntry?
    @State private var exportURL: URL?
    var body: some View {
        PageScroll {
            EditorialHeading(label: "Your personal journal", title: "Notice what your doing does.")
            Text("A moment, a question, a small next step. Come back to see what is taking shape.").foregroundStyle(InstituteStyle.muted)
            Button { editing = JournalEntry() } label: { Label("Add a reflection", systemImage: "square.and.pencil").frame(maxWidth: .infinity).padding(.vertical, 8) }.buttonStyle(.borderedProminent)
            Text(institute.session == nil ? "Private on this device. Log in before writing to keep a separate journal for your account." : "Private on this device, separated by account. No cloud sync or automatic sharing.").font(.footnote).foregroundStyle(.secondary)
            if !journal.entries.isEmpty { pattern }
            if journal.entries.isEmpty { Text("Your story starts with something you noticed today.").font(.system(.title2, design: .serif)).padding(.vertical, 20) }
            ForEach(journal.entries) { entry in
                Button { editing = entry } label: {
                    VStack(alignment: .leading, spacing: 10) {
                        Text(entry.date, style: .date).font(.caption).foregroundStyle(.secondary)
                        Text(entry.moment).font(.system(.title3, design: .serif)).foregroundStyle(InstituteStyle.ink).lineLimit(3)
                        Text(entry.principles.map(\.title).joined(separator: " · ")).font(.caption.weight(.medium)).foregroundStyle(InstituteStyle.accent)
                        if !entry.nextStep.isEmpty { Text("Next: " + entry.nextStep).font(.footnote).foregroundStyle(.secondary).lineLimit(2) }
                    }.frame(maxWidth: .infinity, alignment: .leading).padding(18).background(.white, in: RoundedRectangle(cornerRadius: 16))
                }.buttonStyle(.plain)
            }
            if let error = journal.error { Text(error).font(.footnote).foregroundStyle(.red) }
            if !journal.entries.isEmpty {
                Button("Prepare my journal dataset") { do { exportURL = try journal.export() } catch { journal.error = "The export could not be created." } }
                if let exportURL { ShareLink("Export private entries as JSON", item: exportURL); Text("Includes your full private writing, dates, principles, scale and next steps. Share only where you choose.").font(.footnote).foregroundStyle(.secondary) }
            }
        }.navigationTitle("Journal").navigationBarTitleDisplayMode(.inline)
        .task(id: institute.session?.user.id) { editing = nil; exportURL = nil; journal.load(owner: institute.session?.user.id) }
        .sheet(item: $editing) { entry in
            JournalEditor(entry: entry) { journal.save($0); if journal.error == nil { editing = nil; exportURL = nil }; return journal.error }
        }
    }
    private var pattern: some View {
        let end = Calendar.current.date(byAdding: .day, value: 1, to: Calendar.current.startOfDay(for: Date()))!
        let start = Calendar.current.date(byAdding: .day, value: -30, to: end)!
        let previous = Calendar.current.date(byAdding: .day, value: -30, to: start)!
        return VStack(alignment: .leading, spacing: 16) {
            Text("What you’ve been noticing").font(.system(.title2, design: .serif))
            Text("Last 30 days · compared with the 30 days before").font(.caption).foregroundStyle(.secondary)
            ForEach(JournalPrinciple.allCases) { principle in
                let count = journal.count(principle, from: start, until: end)
                let before = journal.count(principle, from: previous, until: start)
                VStack(alignment: .leading, spacing: 6) {
                    HStack { Text(principle.title).font(.subheadline.weight(.semibold)); Spacer(); Text("\(count) · previously \(before)").font(.caption).foregroundStyle(.secondary) }
                    GeometryReader { geometry in
                        Capsule().fill(InstituteStyle.accent.opacity(0.10)).overlay(alignment: .leading) {
                            Capsule().fill(InstituteStyle.accent).frame(width: geometry.size.width * Double(count) / Double(max(1, journal.entries.filter { $0.date >= start && $0.date < end }.count)))
                        }
                    }.frame(height: 5)
                }
            }
            Text("These are themes in your entries, not a grade. One entry can touch several principles. A quiet month can still be meaningful.").font(.footnote).foregroundStyle(.secondary)
        }.padding(18).background(InstituteStyle.accent.opacity(0.06), in: RoundedRectangle(cornerRadius: 18))
    }
}
struct JournalEditor: View {
    @Environment(\.dismiss) private var dismiss
    @State var entry: JournalEntry
    let save: (JournalEntry) -> String?
    @State private var error: String?
    var body: some View {
        NavigationStack {
            Form {
                Section("The moment") { DatePicker("Date", selection: $entry.date, in: ...Date(), displayedComponents: .date); TextField("What happened?", text: $entry.moment, axis: .vertical).lineLimit(3...7) }
                Section("Which questions does it touch?") {
                    ForEach(JournalPrinciple.allCases) { principle in
                        Toggle(isOn: Binding(get: { entry.principles.contains(principle) }, set: { selected in entry.principles.removeAll { $0 == principle }; if selected { entry.principles.append(principle) } })) { Text(principle.question).fixedSize(horizontal: false, vertical: true) }
                        if entry.principles.contains(principle) { Text(principle.prompt).font(.footnote).foregroundStyle(.secondary) }
                    }
                }
                Section("The difference it made") {
                    TextField("What changed, and for whom?", text: $entry.reflection, axis: .vertical).lineLimit(3...8)
                    Picker("Scale", selection: $entry.ray) { ForEach(["me","community","team","company","country","world","beyond"], id: \.self) { Text($0.capitalized).tag($0) } }
                }
                Section("One next step (optional)") { TextField("What would you like to try next?", text: $entry.nextStep, axis: .vertical).lineLimit(2...5) }
                if let error { Section { Text(error).foregroundStyle(.red) } }
            }.navigationTitle("A reflection").navigationBarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }; ToolbarItem(placement: .confirmationAction) { Button("Save") { error = save(entry) }.disabled(!entry.valid) } }
        }
    }
}
