import SwiftUI

struct FestivalView: View {
    @EnvironmentObject private var institute: InstituteStore
    @State private var edition: Edition?
    private struct Edition: Decodable { let month_label: String; let venue: String }

    var body: some View {
        GeometryReader { geometry in
            ScrollView {
                VStack(spacing: 0) {
                    Spacer(minLength: geometry.size.height * 0.13)
                    bundledImage("BeautifulSuccessWordmark").resizable().scaledToFit().accessibilityLabel("Beautiful Success")
                    bundledImage("FestivalWordmark").resizable().scaledToFit().padding(.top, 18).accessibilityLabel("Festival")
                    VStack(spacing: 12) {
                        Text(edition?.month_label ?? "September 2027").font(.system(.largeTitle, design: .serif))
                        Text(edition?.venue ?? "WTC Dubai").font(.title3).tracking(2)
                    }.foregroundStyle(Color(red: 1, green: 0.98, blue: 0.91)).padding(.top, 48)
                    Spacer(minLength: 80)
                }.frame(width: max(0, min(900, geometry.size.width - 60))).padding(.vertical, 30).frame(width: geometry.size.width)
            }.background(.black)
        }.navigationTitle("Festival").toolbarBackground(.black, for: .navigationBar).toolbarColorScheme(.dark, for: .navigationBar)
        .task {
            guard let client = institute.client else { return }
            edition = try? await client.from("festival_editions").select("month_label,venue").eq("slug", value: "dubai-2027").eq("preview_visible", value: true).single().execute().value
        }
    }
}
