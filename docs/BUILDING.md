# Building from source

## Windows app

Requirements: Node.js LTS, and Rust with the Microsoft C++ Build Tools.

```
cd desktop
npm install
npm run build
```

The installer is written to `desktop/src-tauri/target/release/bundle/nsis/` and the portable executable to `desktop/src-tauri/target/release/daily-todo.exe`.

## Web app

`web/` is static. Any static file server works, for example:

```
cd web
python -m http.server 8000
```

Opening `index.html` directly from disk does not work, because the Content Security Policy only allows scripts and styles from the same origin.

## Android app

Requirements: Android Studio with the Android 16 (API 36) platform.

1. Open the `android/` folder in Android Studio.
2. Wait for the Gradle sync to finish.
3. Run the `app` configuration on an emulator or a device.

From the command line: `cd android && ./gradlew assembleDebug`.

## Tips for low-memory machines

Add these lines to `android/gradle.properties`:

```
org.gradle.jvmargs=-Xmx1024m
kotlin.daemon.jvmargs=-Xmx768m
org.gradle.parallel=false
```
