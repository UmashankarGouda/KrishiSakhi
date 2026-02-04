# Krishi Sakhi - Codebase Index

**Version:** 1.0.0  
**Framework:** Expo 54.0.1 with React Native  
**Language:** TypeScript

## 📱 Overview

Krishi Sakhi is a smart farming companion mobile application built with Expo and React Native. The app provides farmers with agricultural assistance, activity tracking, weather monitoring, and an AI-powered chatbot for farming advice. The app supports both English and Malayalam languages.

## 🏗️ Project Structure

```
├── app/                      # Main application screens (Expo Router)
│   ├── (tabs)/              # Tab navigation screens
│   │   ├── index.tsx        # Dashboard/Home screen
│   │   ├── activity.tsx     # Activity logging screen
│   │   ├── chatbot.tsx      # AI assistant chatbot
│   │   ├── profile.tsx      # User profile screen
│   │   └── _layout.tsx      # Tab layout configuration
│   ├── auth/                # Authentication flow
│   │   ├── index.tsx        # Login/signup screen
│   │   ├── otp.tsx          # OTP verification screen
│   │   └── _layout.tsx      # Auth layout
│   ├── index.tsx            # App initialization screen
│   ├── land-profiling.tsx   # Farm setup screen
│   ├── notifications.tsx    # Notifications list
│   ├── permissions.tsx      # Permission request screen
│   └── _layout.tsx          # Root layout
├── assets/                  # Static assets
│   ├── fonts/               # Custom fonts (SpaceMono)
│   └── images/              # App icons and images
├── components/              # Reusable UI components
│   ├── BodyScrollView.tsx   # Custom scroll view
│   ├── button.tsx           # Custom button component
│   ├── IconCircle.tsx       # Circular icon wrapper
│   ├── IconSymbol.tsx       # Platform-specific icons
│   └── ListItem.tsx         # List item component
├── constants/               # App constants
│   └── Colors.ts            # Color definitions
├── contexts/                # React contexts
│   └── WidgetContext.tsx    # Widget state management
├── locales/                 # Internationalization
│   ├── en.json              # English translations
│   └── ml.json              # Malayalam translations
├── public/                  # Web assets
│   ├── favicon.ico
│   ├── manifest.json
│   └── logos/
├── styles/                  # Styling
│   └── commonStyles.ts      # Shared styles and theme
├── utils/                   # Utility functions
│   ├── chatbot.ts           # AI chatbot logic
│   ├── errorLogger.ts       # Error tracking
│   ├── i18n.ts              # Internationalization setup
│   ├── landCalculations.ts  # Farm area calculations
│   ├── mockData.ts          # Mock data generation
│   ├── permissions.ts       # Device permissions
│   └── storage.ts           # AsyncStorage helpers
└── Configuration files      # Build and config files
```

## 🎯 Core Features

### 1. **Authentication System**
- **Location:** `app/auth/`
- **Features:** Phone-based OTP authentication
- **Components:** Login/Signup, OTP verification
- **Storage:** User data in AsyncStorage

### 2. **Farm Profiling**
- **Location:** `app/land-profiling.tsx`
- **Features:** Location detection, land size calculation, farm data collection
- **Data:** GPS coordinates, soil type, water source, weather conditions, pest risk

### 3. **Activity Tracking**
- **Location:** `app/(tabs)/activity.tsx`
- **Features:** Photo/voice logging, activity timeline
- **Types:** Sowing, irrigation, spraying, pest control, harvest, other
- **Storage:** Activity history with media attachments

### 4. **AI Chatbot Assistant**
- **Location:** `app/(tabs)/chatbot.tsx`, `utils/chatbot.ts`
- **Features:** Text/voice input, farming advice, weather queries
- **Capabilities:** Text-to-speech, voice recognition (mocked)
- **Storage:** Chat history persistence

### 5. **Dashboard**
- **Location:** `app/(tabs)/index.tsx`
- **Features:** Crop health monitoring, soil moisture, weather forecast
- **Widgets:** Water usage tracking, notifications summary

### 6. **Profile Management**
- **Location:** `app/(tabs)/profile.tsx`
- **Features:** Personal info, farm details, settings, language switching

## 🗄️ Data Models

### User Interface
```typescript
interface User {
  id: string;
  name: string;
  phone: string;
  lang: 'en' | 'ml';
}
```

### Farm Profile Interface
```typescript
interface FarmerProfile {
  id: string;
  farmerId: string;
  location: { latitude: number; longitude: number };
  landSize: number; // in acres
  soilType: string;
  waterSource: string;
  weather: string;
  pestRisk: string;
  createdAt: string;
}
```

### Activity Interface
```typescript
interface Activity {
  id: string;
  farmerId: string;
  type: 'sowing' | 'irrigation' | 'spraying' | 'pest' | 'harvest' | 'other';
  description: string;
  photoUri?: string;
  voiceUri?: string;
  createdAt: string;
}
```

### Chat Message Interface
```typescript
interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
}
```

## 🔧 Technical Stack

### Core Dependencies
- **Expo SDK:** 54.0.1
- **React:** 19.1.0
- **React Native:** 0.81.4
- **TypeScript:** 5.8.3
- **Expo Router:** 6.0.0 (file-based routing)

### Key Libraries
- **Navigation:** Expo Router with tabs and stack navigators
- **State Management:** React Context + AsyncStorage
- **Internationalization:** react-i18next + i18n-js
- **UI Components:** Custom components with platform icons
- **Permissions:** expo-permissions
- **Media:** expo-camera, expo-image-picker, expo-audio
- **Location:** expo-location (mocked in current implementation)
- **Voice:** react-native-tts, react-native-voice (mocked)

### Development Tools
- **Linting:** ESLint with TypeScript rules
- **Building:** Expo CLI with Metro bundler
- **Web Support:** Expo Web with Workbox PWA

## 📁 Key Files Explained

### `app/_layout.tsx`
Root layout with theme provider, font loading, and navigation setup. Configures the app-wide theme with green color scheme for agricultural branding.

### `app/index.tsx`
App initialization screen that:
- Initializes i18n translations
- Checks permissions status
- Verifies user authentication
- Redirects to appropriate screen
- Initializes mock data if needed

### `utils/storage.ts`
Comprehensive AsyncStorage wrapper providing:
- User authentication data
- Farm profile management
- Activity logging
- Chat history
- Notifications
- App preferences

### `utils/chatbot.ts`
AI chatbot implementation with:
- Pattern-based response generation
- Farming knowledge base
- Text-to-speech integration
- Mock voice recognition

### `styles/commonStyles.ts`
Centralized styling system with:
- Color palette (green-themed for agriculture)
- Typography scales
- Spacing system
- Common component styles
- Theme consistency

## 🌍 Internationalization

**Supported Languages:** English (en), Malayalam (ml)  
**Location:** `locales/` directory  
**Implementation:** react-i18next with JSON translation files

### Translation Structure
- Common UI elements
- Screen-specific content
- Error messages
- Feature descriptions

## 🔒 Permissions

**Required Permissions:**
- Camera (crop photography)
- Microphone (voice notes)
- Location (farm positioning)
- Storage (media files)
- Notifications (alerts)

**Implementation:** `app/permissions.tsx` with graceful handling

## 📱 Platform Support

**Primary:** Mobile (iOS/Android via Expo)  
**Secondary:** Web (PWA support)  
**Features:** Cross-platform icons, responsive design

## 🗂️ Storage Architecture

**Local Storage:** AsyncStorage for offline-first approach  
**Data Types:**
- User authentication state
- Farm configuration
- Activity timeline
- Chat conversations
- App preferences
- Notification history

## 🤖 Mock Implementations

**Note:** Several features use mock implementations for demonstration:
- GPS location detection
- Voice recognition
- Text-to-speech
- Weather API calls
- AI chatbot responses

These can be replaced with real implementations when deploying to production.

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build:web     # Web PWA
npm run build:android # Android APK
```

## 📄 Configuration Files

- **package.json:** Dependencies and scripts
- **app.json:** Expo configuration
- **tsconfig.json:** TypeScript settings
- **metro.config.js:** Metro bundler config
- **babel.config.js:** Babel transformation
- **.eslintrc.js:** Code linting rules

## 🎨 Design System

**Color Scheme:** Agricultural green theme  
**Typography:** Roboto font family with custom weights  
**Spacing:** Consistent 8px base spacing system  
**Components:** Material Design inspired with farming context

## 📊 App Flow

1. **Permissions** → Request device access
2. **Authentication** → Phone + OTP verification
3. **Farm Setup** → Location and farm data collection
4. **Dashboard** → Main app interface with tabs
5. **Features** → Activity tracking, AI assistant, profile management

---

This codebase represents a comprehensive farming assistance application with modern React Native architecture, offline-first data storage, and multilingual support tailored for agricultural communities.