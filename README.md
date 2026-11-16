# SIA Project 2

A mobile app for storing one topic's presentation and exercise files, LMS-style. Built with React Native and Expo.

## About

This is a school assignment: create a mobile app for storage of your presentation file, LMS-style, with an upload for the presentation (your topic only) and an upload for exercises.

The original AcadVault (see the Figma screenshot) stores every topic for the whole class. This version holds only our one topic.

**LMS-style here means:** content storage, upload, and access by topic. There is no grading, user roles, enrollment, or deadlines.

## Features

- **Presentation:** upload a `.ppt`, `.pptx` or `.pdf` file.
- **Exercise:** save a Google Forms or Microsoft Forms link with a title, or upload any file.
- **Files:** see everything grouped by Presentation and Exercise. Open a file (in-app preview, or the share sheet if it can't be previewed), share it, or delete it. Exercise links open the form in the browser or Forms app.
- **Home:** total stored, counts per group, and the most recent uploads.
- **Account:** dark, light or system appearance switch, storage used, app info, and a clear-all-files button.
- **Design:** minimal black interface with a white version, plus subtle fade and press animations.

Everything is stored locally on the device. There is no backend and no login.

## Tech stack

- React Native with Expo (SDK 58), JavaScript
- Expo Go to run it on a phone (no emulator, Xcode, or Android Studio needed)
- `expo-document-picker`, `expo-file-system`, `expo-sharing`
- `@react-native-async-storage/async-storage`
- `@react-navigation/native` and `@react-navigation/bottom-tabs`
- `@expo/vector-icons` (tab and button icons)

## Getting started

You need [Node.js](https://nodejs.org) (LTS), Git, and the **Expo Go** app on your phone (App Store or Play Store).

```
git clone https://github.com/GIMP7/group-9-sia-project-2.git
cd group-9-sia-project-2
npm install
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
