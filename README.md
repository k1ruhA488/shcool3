# School Schedule App (Liquid Glass)

Кроссплатформенное мобильное приложение на **Expo + React Native + TypeScript** для составления школьного расписания на день.

## Почему этот стек

- **Expo/React Native** — оптимальный кроссплатформенный выбор для iOS/Android из одной кодовой базы.
- **TypeScript** — явная модель данных и безопасная валидация.
- **AsyncStorage** — простое надежное локальное хранение без бэкенда.
- **expo-blur / expo-linear-gradient** — реализация Liquid Glass-эффектов.

> Примечание: в текущем окружении не установлены Node/Expo CLI, поэтому проект подготовлен как полный исходник; запуск выполняется на машине с Node.js.

## Возможности

- Расписание на день: 1–10 уроков.
- Урок: название, начало, окончание, авто-длительность, цвет фона, цвет текста.
- Редактирование и удаление уроков.
- Валидация: окончание позже начала, предупреждение о пересечениях, лимит 10 уроков.
- Проверка контраста текста/фона (WCAG-порог 4.5:1) + авто-подбор цвета текста.
- Сохранение данных в AsyncStorage между запусками.
- Экран настроек виджетов с предпросмотром компактного и расширенного виджета.
- Liquid Glass UI, светлая/тёмная тема, empty/loading/error states.

## Структура

- `App.tsx` — навигация и тема.
- `src/models/schedule.ts` — модель данных и дефолты.
- `src/utils/schedule.ts` — время, длительность, контраст, валидация.
- `src/storage/scheduleStorage.ts` — локальное хранение и snapshot для виджетов.
- `src/components/*` — Glass UI, color picker, карточка урока.
- `src/app/*` — экраны расписания, редактора, виджетов.
- `widgets/` — нативные шаблоны виджетов (iOS WidgetKit SwiftUI, Android AppWidget XML/Kotlin) и инструкция интеграции.

## Запуск

1. Установите Node.js LTS (18+).
2. В папке проекта:
   ```bash
   npm install
   npx expo start
   ```
3. Запуск:
   - Android: `npm run android` (Android Studio/emulator или Expo Go)
   - iOS: `npm run ios` (macOS + Xcode) или Expo Go
   - Web preview: `npm run web` (для быстрой проверки UI, виджеты нативные)

## Виджеты

Expo managed workflow не включает полноценные нативные виджеты "из коробки". В проекте добавлены:
- экран в приложении с настройками/превью виджетов;
- snapshot данных `school-schedule:widget-snapshot` в AsyncStorage;
- нативные шаблоны в `widgets/ios` и `widgets/android`.

Для production-виджетов:
1. Выполните `npx expo prebuild`.
2. Подключите файлы из `widgets/ios` в WidgetKit extension target.
3. Подключите файлы из `widgets/android` в Android app module и зарегистрируйте receiver в `AndroidManifest.xml`.
4. Реализуйте мост чтения snapshot (Shared container/UserDefaults для iOS, SharedPreferences/File/Room для Android) или Expo Config Plugin.

## Критерии приёмки (чеклист)

- [x] Добавить/изменить/удалить урок.
- [x] Лимит 1–10 уроков в день.
- [x] Корректный расчет времени/длительности.
- [x] Индивидуальные фон/цвет текста на урок.
- [x] Базовые цвета + произвольный HEX color picker.
- [x] Предпросмотр виджета с названием, временем, индивидуальными цветами.
- [x] Liquid Glass стиль.
- [x] Локальное сохранение между запусками.
- [x] Проверка контраста.
