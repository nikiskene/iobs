import SwiftUI

@main
struct IOBSApp: App {
    @StateObject private var store = InstituteStore()
    var body: some Scene {
        WindowGroup {
            InstituteTabs()
                .environmentObject(store)
                .tint(InstituteStyle.accent)
                .task { await store.start() }
        }
    }
}
