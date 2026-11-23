# AcadVault

**Vault for your Learning Materials** — an LMS-connected mobile storage app where students organize their course files. Built with React Native and Expo.

## Features

- **Home:** student dashboard card (file and format counts, quick Upload), Recent Uploaded cards, and Recent Open Files with an eye button to preview.
- **Upload:** pick one of 5 formats — **PDF** (.pdf), **PPT** (.ppt/.pptx, up to 250 MB), **Texts** (.txt/.docx), **Pictures** (.png/.jpg) or **Videos** (.mp4/.mov) — then tag it to a course and give it a topic or exercise title. The file picker and the checks follow the selected format.
- **Files:** search by name or course, filter by format, and browse the files grouped by format. Tap a row to open it; long-press to share or delete it.
- **Account:** profile and Canvas LMS status, editable student details, app settings and notification toggles, and the recent LMS activity feed. The bell in the header jumps here, and shows a red dot when there is new activity.

Uploads update every tab right away. Files are stored on the device (in the app's folder on phones, in the browser's IndexedDB on web). Dark mode is under Account → App Settings. The LMS connection, auto-sync and Wi-Fi-only settings are saved, but no Canvas account is connected yet: they are placeholders until a backend is added.

On first launch the vault is filled with 8 **sample files** so the dashboard isn't empty. Opening one shows a notice. Remove them under Account → Storage → Remove samples.

## Sign in with Google (setup)

The Welcome screen's **Get Started** button signs in with Google; the student's name, email and photo then appear on Home and Account. **Continue as guest** skips sign-in.

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → create a project → **APIs & Services → OAuth consent screen**. Choose *External*, fill in the app name and your email, and add your group's Google accounts as **test users**.
2. **Credentials → Create credentials → OAuth client ID → Web application.**
   - Authorized JavaScript origins: `http://localhost:8081`
   - Authorized redirect URIs: `http://localhost:8081`
3. Copy `.env.example` to `.env` and paste the client ID after `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=`.
4. Restart Expo (`npx expo start --web`).

Google sign-in works in the browser. On phones it needs a development build (`npx expo run:android`) plus iOS/Android client IDs, because Google won't redirect back into Expo Go — use **Continue as guest** in Expo Go.

## Tech stack

- React Native with Expo (SDK 58), JavaScript
- Expo Go to run it on a phone (no emulator, Xcode, or Android Studio needed)
- `expo-document-picker`, `expo-file-system`, `expo-sharing`
- `@react-native-async-storage/async-storage`
- `@react-navigation/native` and `@react-navigation/bottom-tabs`
- `@expo/vector-icons` (Feather icons)
- `expo-linear-gradient` (dashboard card and logo)
- `expo-auth-session`, `expo-crypto`, `expo-web-browser` (Google sign-in)

## Getting started

You need [Node.js](https://nodejs.org) (LTS), Git, and the **Expo Go** app on your phone (App Store or Play Store).

```
git clone https://github.com/GIMP7/group-9-sia-project-2.git
cd group-9-sia-project-2
npm install
npx expo install expo-linear-gradient expo-auth-session expo-crypto expo-web-browser
npx expo start
```

Then scan the QR code that appears in the terminal:

- **iPhone:** scan it with the Camera app, then tap the prompt to open it in Expo Go.
- **Android:** open Expo Go and use "Scan QR code".

The app should open on the Home screen. Saving a file in VS Code updates the app on the phone automatically.

### Troubleshooting

- **`npm` is blocked on Windows** ("running scripts is disabled on this system"): run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell, then open a new terminal.
- **Phone won't connect:** the phone and laptop must be on the same Wi-Fi. School and public Wi-Fi often block this. Try `npx expo start --tunnel`, or use a phone hotspot for the laptop. Allow Node.js through Windows Firewall if prompted.
- **Expo Go says the project is incompatible:** update Expo Go from the store so it supports SDK 58.
- **Installing new libraries:** use `npx expo install <package>`, not plain `npm install`, so versions match the Expo SDK.

## Project structure

```
App.js                   navigation (bottom tabs) and app entry
index.js                 Expo entry file
app.json                 Expo config
src/
  theme.js               dark and light colors, spacing, theme switching, app name
  screens/
    HomeScreen.js
    UploadScreen.js
    FilesScreen.js
    AccountScreen.js
  components/            shared UI pieces: Screen, Card, Button, Badge, Input,
                         Segmented, IconButton, SectionLabel, FadeIn, PressableScale
  storage/
    fileStore.js         save, list, delete files locally
  utils/
    entry.js             titles and badge labels for list rows
    format.js            file size and date formatting
    validation.js        file type and Forms link checks
```

## How it works

- Picked files are copied into the app's own folder on the phone. The list of uploads (name, group, size, date) is saved with AsyncStorage.
- Presentations must end in `.ppt`, `.pptx` or `.pdf`. Uploading the same file (same name and size) twice in the same section is refused.
- Exercise links must be `https://` links on `forms.gle`, `docs.google.com/forms`, `forms.office.com`, `forms.microsoft.com` or `forms.cloud.microsoft`.
- The Home, Files and Account screens reload each time you switch to them.
- The theme choice (dark, light or system) is saved on the phone. It defaults to dark.

## Known limits

- Data stays on that phone. Nothing syncs, and a groupmate's uploads never appear on your phone.
- Uninstalling Expo Go or clearing its data deletes the stored files.
- Exercise links need internet to open, and the form itself lives in Google or Microsoft, not in the app.
- Expo Go is for development. An installable app would need an EAS build (Android) or a paid Apple developer account (iOS).

## Testing status

Tested on an iPhone 11 (portrait) through Expo Go: uploads, validation, opening files and Google Forms links, delete and clear-all, restart persistence, empty states, and a ~50 MB file. The redesigned (dark/light) interface also looks right on the same phone.

Not yet tested: Android, other screen sizes, and opening a Microsoft Forms link (its validation is tested).

## Working as a group

- Pull before you start: `git pull`.
- Commit small and push often: `git add .`, `git commit -m "message"`, `git push`.
- If two people work at the same time, use a branch per screen or feature and merge into `main`.
- Never commit `node_modules`, `.env`, or key files (already in `.gitignore`).

## Open questions

- App name (on hold, can change later). "SIA Project 2" is a placeholder. The name shown in the app is one constant, `APP_NAME` in `src/theme.js`, plus `name` in `app.json`.
