import WidgetKit
import SwiftUI

struct LessonEntryModel: Codable {
    let id: String
    let title: String
    let startMinutes: Int
    let endMinutes: Int
    let backgroundColor: String
    let textColor: String
}

struct WidgetSnapshot: Codable {
    let date: String
    let lessons: [LessonEntryModel]
    let nextLessonId: String?
    let updatedAt: String
}

struct ScheduleEntry: TimelineEntry {
    let date: Date
    let lesson: LessonEntryModel?
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> ScheduleEntry {
        ScheduleEntry(date: Date(), lesson: LessonEntryModel(id: "1", title: "Математика", startMinutes: 540, endMinutes: 585, backgroundColor: "#3B82F6", textColor: "#FFFFFF"))
    }

    func getSnapshot(in context: Context, completion: @escaping (ScheduleEntry) -> ()) {
        completion(loadEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<ScheduleEntry>) -> ()) {
        let entry = loadEntry()
        let next = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date().addingTimeInterval(1800)
        completion(Timeline(entries: [entry], policy: .after(next)))
    }

    private func loadEntry() -> ScheduleEntry {
        // TODO: Replace with App Group UserDefaults/file read of `school-schedule:widget-snapshot`.
        let sample = LessonEntryModel(id: "1", title: "История", startMinutes: 540, endMinutes: 585, backgroundColor: "#F59E0B", textColor: "#111827")
        return ScheduleEntry(date: Date(), lesson: sample)
    }
}

struct ScheduleWidgetEntryView : View {
    var entry: Provider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        let bg = Color(hex: entry.lesson?.backgroundColor ?? "#334155")
        let fg = Color(hex: entry.lesson?.textColor ?? "#FFFFFF")
        ZStack {
            LinearGradient(colors: [bg.opacity(0.95), bg.opacity(0.75)], startPoint: .topLeading, endPoint: .bottomTrailing)
            VStack(alignment: .leading, spacing: 6) {
                Text(family == .systemSmall ? "Ближайший урок" : "Расписание на день")
                    .font(.caption).bold().foregroundColor(fg.opacity(0.85))
                if let lesson = entry.lesson {
                    Text(lesson.title).font(family == .systemSmall ? .headline : .title3).bold().foregroundColor(fg).lineLimit(2)
                    Text(timeRange(lesson)).font(.subheadline).foregroundColor(fg.opacity(0.92))
                } else {
                    Text("Нет уроков").foregroundColor(fg)
                }
            }
            .padding()
        }
    }

    private func timeRange(_ l: LessonEntryModel) -> String {
        String(format: "%02d:%02d – %02d:%02d", l.startMinutes/60, l.startMinutes%60, l.endMinutes/60, l.endMinutes%60)
    }
}

@main
struct ScheduleWidget: Widget {
    let kind: String = "ScheduleWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            ScheduleWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Расписание уроков")
        .description("Ближайший урок или расписание на день.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let r, g, b: UInt64
        (r, g, b) = ((int >> 16) & 0xff, (int >> 8) & 0xff, int & 0xff)
        self.init(.sRGB, red: Double(r)/255, green: Double(g)/255, blue: Double(b)/255, opacity: 1)
    }
}
