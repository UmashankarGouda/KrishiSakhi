# Krishi Sakhi – Smart Farm Companion 🌾

A bilingual (English/Malayalam) React Native + Expo app that helps farmers profile their land, log farm activities, receive reminders, and chat with a farming assistant. The experience is offline-friendly via local storage and seeded mock data.

## 🚀 Highlights
- Guided onboarding: permissions and lightweight OTP-style auth before main tabs
- AI-style assistant: chatbot with local history, TTS, and simulated voice-to-text
- Land profiling: soil/water/weather/pest selectors, mock location, and radius estimation
- Activity journal: sowing, irrigation, spraying, pest, harvest, and custom entries with photo capture and mock voice notes
- Notifications feed: local reminders and activity updates sourced from mock data
- Local-first: AsyncStorage-backed data with automatic seeding on first launch

## 🛠️ Tech Stack
- Expo SDK 54, React Native 0.81, React 19
- Expo Router navigation with typed routes
- Storage: @react-native-async-storage/async-storage
- UI & device APIs: expo-camera, expo-image-picker, expo-notifications, expo-haptics, expo-speech, react-native-gesture-handler, react-native-reanimated
- i18n: react-i18next + i18n-js (English, Malayalam)
- Web export: Workbox service worker scaffold for `expo export`
- Tooling: TypeScript, ESLint

## 📂 Project Structure
- app/ – Expo Router routes (auth, permissions, tabs, land profiling, notifications, chatbot, activity)
- components/ – shared UI (buttons, list items, icon wrappers, scroll container)
- constants/ – theme colors and spacing
- contexts/ – shared state (e.g., widgets)
- locales/ – translation resources (en, ml)
- assets/ – fonts and images
- public/ – web export assets (icons, HTML shell)

## 📱 Core Screens
- Auth & Permissions: OTP-style flow and required permissions gate
- Home/Tabs: activity feed, chatbot, profile
- Land Profiling: mock map view, soil/water/weather/pest inputs, radius calculation
- Activity Log: typed activities with photo capture and mock voice transcription
- Notifications: seeded reminders and updates

## 🔧 Getting Started
1) Install dependencies
```bash
npm install
```
2) Start the dev server (tunnel for devices)
```bash
npm run dev
```
   Other entry points: `npm run android`, `npm run ios`, `npm run web`
3) Open the Expo DevTools URL or scan the QR with Expo Go.

## 🧱 Available Scripts
- `npm run dev` – Expo dev server with tunnel
- `npm run android` – Start on Android
- `npm run ios` – Start on iOS
- `npm run web` – Start web
- `npm run build:web` – `expo export -p web` and generate service worker
- `npm run build:android` – Run Expo prebuild for Android
- `npm run lint` – ESLint

## 📦 Data & Mock Behavior
- Local data lives in AsyncStorage (activities, notifications, chat history, user/profile).
- On first launch, mock activities/notifications/chat messages seed the app if storage is empty.
- Land profiling uses mock coordinates and simplified radius math; map display is mocked where native maps are unavailable.

## 🌐 Internationalization
- English and Malayalam translations are stored in `locales/en.json` and `locales/ml.json` and wired via react-i18next.

## 🛡️ Permissions
- Camera for photos, media library access for image picker.
- Location is mocked for profiling; permission prompts remain for parity with real sensors.

## 🖼️ Branding & Assets
- Icons, splash, and adaptive icons are defined in `app.json` (`expo.icon`, `splash`, `android.adaptiveIcon`, `web.favicon`).

## 🧭 Roadmap Ideas
- Replace mock maps with real `react-native-maps`
- Wire chatbot to a hosted LLM endpoint
- Sync activities/notifications with a backend when available
