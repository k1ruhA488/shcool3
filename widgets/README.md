# Native Widgets Integration

This folder contains **native widget templates** for the schedule app. The React Native app already writes a widget snapshot to AsyncStorage key:

- `school-schedule:widget-snapshot`

Snapshot shape:

```json
{
  "date": "2026-12-01",
  "lessons": [
    {
      "id": "lesson_...",
      "title": "Математика",
      "startMinutes": 540,
      "endMinutes": 585,
      "backgroundColor": "#3B82F6",
      "textColor": "#FFFFFF"
    }
  ],
  "nextLessonId": "lesson_...",
  "updatedAt": "2026-12-01T08:00:00.000Z"
}
```

## iOS (WidgetKit)

1. `npx expo prebuild -p ios`
2. In Xcode, add a **Widget Extension** target (e.g. `ScheduleWidget`).
3. Add `widgets/ios/ScheduleWidget.swift` to that target.
4. Replace `SampleProvider` with an App Group / shared file reader that reads the snapshot written by the app.
5. Add App Group capability to app and widget targets.

## Android (AppWidget)

1. `npx expo prebuild -p android`
2. Copy files from `widgets/android/` into `android/app/src/main/`:
   - `res/layout/schedule_widget_compact.xml`
   - `res/layout/schedule_widget_large.xml`
   - `res/xml/schedule_widget_compact_info.xml`
   - `res/xml/schedule_widget_large_info.xml`
   - `kotlin/.../ScheduleWidgetProvider.kt` (adjust package)
3. Register receivers in `AndroidManifest.xml`.
4. Replace placeholder data with snapshot read from SharedPreferences/file shared by RN layer.

## Data refresh

- App calls `saveDaySchedule()` which also writes `saveWidgetSnapshot()`.
- After native bridge is connected, trigger:
  - iOS: `WidgetCenter.shared.reloadAllTimelines()`
  - Android: `AppWidgetManager.ACTION_APPWIDGET_UPDATE` broadcast.

This keeps widgets showing nearest lesson / daily lessons with per-lesson colors.
