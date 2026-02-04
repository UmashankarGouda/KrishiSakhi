# Krishi Sakhi

A React Native + Expo mobile app that helps farmers track activities, profile their land, and interact with a farming assistant chatbot. The app uses Expo Router, i18n, and local storage to provide an offline-friendly experience with mock data seeding.

## Features
- Farmer onboarding with permissions and simple OTP-style auth flow before entering the main tabs
- Land profiling with soil, water, weather, and pest risk selectors plus mock location and radius calculation
- Activity log for sowing, irrigation, spraying, pest, harvest, and custom tasks with photo capture and mock voice input
- Chatbot assistant with canned responses, local history, and text-to-speech plus simulated voice-to-text input
- Notifications and activity feed backed by AsyncStorage with mock data initialization on first run
- Bilingual UI (English and Malayalam) powered by `react-i18next` and `i18n-js`

## Tech Stack
- Expo SDK 54, React Native 0.81, React 19
- Expo Router for navigation
- AsyncStorage for local data
- Expo APIs: camera, image picker, notifications, haptics, speech, status bar
- Workbox for optional web export service worker
- TypeScript, ESLint

## Project Structure
- app/ — Expo Router routes (auth, permissions, tabs, land profiling, notifications)
- components/ — shared UI (buttons, icon wrappers, list items, scroll container)
- constants/ — theme colors
- contexts/ — React context for widgets
- locales/ — i18n resources (en, ml)
- assets/ — fonts and images

## Getting Started
1) Install dependencies
```bash
npm install
```
2) Start the dev server (tunnel enabled for devices)
```bash
npm run dev
```
   - Other entry points: `npm run android`, `npm run ios`, `npm run web`
3) Open the Expo DevTools URL or scan the QR code with Expo Go.

## Building
- Web export with service worker: `npm run build:web`
- Android prebuild: `npm run build:android`

## Linting
```bash
npm run lint
```

## Notes
- Data is stored locally in AsyncStorage; mock activities, notifications, and chat history are seeded on first launch if empty.
- Land profiling uses mock coordinates and a simplified radius calculation; map rendering is mocked for environments without `react-native-maps`.
- App icon, splash, and adaptive icons are configured in `app.json`.
