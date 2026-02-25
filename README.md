# Mogul Menu+ 🍽️

Mogul Menu+ is an offline-first, premium digital menu application built with React Native and Expo. Originally designed for the Mogul Restaurant, this Android application empowers restaurant staff to seamlessly manage and showcase their menu to customers, complete with high-quality scrollable image galleries, ingredient details, and localized descriptions.

## 🚀 Key Features

*   **Fully Offline:** The entire application, including the `expo-sqlite` database, operates entirely locally on the Android device. No internet connection is required for day-to-day use!
*   **Rich Menu Showcase:** Display beautiful image galleries (using `expo-image`), detailed descriptions, and ingredient lists to customers inquiring about dishes or drinks.
*   **Admin Mode & Authentication:** Secure login for restaurant staff to access administrative tools.
*   **Menu Management:** Admins can quickly add, edit, or delete menu items directly from the device. Categorize dishes seamlessly and update the photo gallery directly from the device's camera roll.
*   **Database Export & Backup:** Built-in settings functionality allows administrators to easily export the 'dishes' table into a JSON file and share/save it locally using `expo-sharing`.
*   **Bilingual Support:** Full bilingual UI and content support, easily switchable between German (Deutsch) and English via the app's settings. 🇩🇪 🇬🇧
*   **Dynamic UI:** Clean, modern, and accessible interface built with `react-native-safe-area-context` and custom animated splash screens (`lottie-react-native`).

## 🛠️ Technology Stack

*   **Framework:** React Native / Expo (SDK 54)
*   **Navigation:** React Navigation v7 (`@react-navigation/native-stack`)
*   **Database:** Local SQLite (`expo-sqlite`)
*   **File Storage:** `expo-file-system`, `expo-image-picker`
*   **State Management:** React Context API (`AuthContext`, `LanguageContext`)
*   **Testing:** Jest, React Native Testing Library (`@testing-library/react-native`)

## 📦 Installation & Setup

### Prerequisites

Ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (Version 18+)
*   [Android Studio](https://developer.android.com/studio) (If compiling Android locally)
*   Expo CLI

### Running the App Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/khattaksaad/mogul-menu-plus.git
   cd mogul-menu-plus
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the Expo Development Server:**
   ```bash
   npm start
   ```

4. **Run on Android:**
   Press `a` in the Expo terminal, or strictly build and run natively via:
   ```bash
   npm run android
   ```

## 🏗️ Building for Production (APK)

To generate a standalone `.apk` for distribution to Android tablets or phones within the restaurant:

1. Prebuild the native Android directory (if not already done):
   ```bash
   npx expo prebuild -p android
   ```

2. Compile the Release APK using Gradle:
   ```bash
   cd android && ./gradlew assembleRelease
   ```

Once the build is successful, the distributable file can be found at: `android/app/build/outputs/apk/release/app-release.apk`

## 🧪 Testing

The project is configured with Jest and React Native Testing Library. To run the test suite:

```bash
npm test
```

## 📂 Project Structure

*   `src/screens/` - Contains all application views (`HomeScreen`, `DishDetailScreen`, `AddDishScreen`, `LoginScreen`, `SettingsScreen`).
*   `src/context/` - Global state management for Authentication and Language preferences.
*   `src/utils/` - Helpers for localization padding, and the initial database menu seed script.
*   `assets/` - Contains animations, fonts, and generic assets.
*   `android/` & `ios/` - Auto-generated native code (do not modify manually unless necessary).
