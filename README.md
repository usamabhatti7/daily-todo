<div align="center">

<img src="docs/banner.svg" alt="Daily To-Do" width="100%">

<br>

[![License: MIT](https://img.shields.io/badge/license-MIT-0E7466.svg)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/usamabhatti7/daily-todo?color=0E7466&label=release)](https://github.com/usamabhatti7/daily-todo/releases/latest)
[![Build](https://github.com/usamabhatti7/daily-todo/actions/workflows/build.yml/badge.svg)](https://github.com/usamabhatti7/daily-todo/actions/workflows/build.yml)
[![CodeQL](https://github.com/usamabhatti7/daily-todo/actions/workflows/codeql.yml/badge.svg)](https://github.com/usamabhatti7/daily-todo/actions/workflows/codeql.yml)
![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20Android%20%7C%20Web-0B3B34)
![Local first](https://img.shields.io/badge/data-local--first-3CC4AE)
![No tracking](https://img.shields.io/badge/tracking-none-3CC4AE)

**A small daily task tracker that lives on Windows, Android and the web.**

<img src="docs/divider.svg" alt="" width="100%" height="6">

<img src="docs/demo.svg" alt="Animated preview: tasks are ticked off, the progress bar fills and confetti appears" width="720">

</div>

<img src="docs/divider.svg" alt="" width="100%" height="6">

## Downloads

<div align="center">

[![Windows installer](https://img.shields.io/badge/Windows-Installer%20(.exe)-0E7466?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/usamabhatti7/daily-todo/releases/latest/download/DailyTodo-Setup.exe)
[![Android APK](https://img.shields.io/badge/Android-APK-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/usamabhatti7/daily-todo/releases/latest/download/DailyTodo.apk)
[![Web version](https://img.shields.io/badge/Web-Browser%20version-0B3B34?style=for-the-badge&logo=googlechrome&logoColor=white)](https://usamabhatti7.github.io/daily-todo/)

</div>

| Platform | File | Details |
|---|---|---|
| Windows | [DailyTodo-Setup.exe](https://github.com/usamabhatti7/daily-todo/releases/latest/download/DailyTodo-Setup.exe) | Installer for Windows 10 and 11 (64-bit), installed for the current user |
| Windows | [DailyTodo-Portable.exe](https://github.com/usamabhatti7/daily-todo/releases/latest/download/DailyTodo-Portable.exe) | Single executable that runs without installation |
| Android | [DailyTodo.apk](https://github.com/usamabhatti7/daily-todo/releases/latest/download/DailyTodo.apk) | Android 8.0 or newer, signed with the project key |
| Web | [usamabhatti7.github.io/daily-todo](https://usamabhatti7.github.io/daily-todo/) | Any modern browser, data stays in the browser |
| All | [SHA256SUMS.txt](https://github.com/usamabhatti7/daily-todo/releases/latest/download/SHA256SUMS.txt) | Checksums of the release files |

The links above always point to the latest release. Earlier versions are listed on the [Releases](https://github.com/usamabhatti7/daily-todo/releases) page.

## What it is

Daily To-Do keeps one task list per day. Tasks carry a priority, a progress bar shows how much of the day is done, and a History view keeps a permanent record of every task that was ever added, including the ones that were deleted or cleared. The same design runs on three platforms from one small codebase.

## Features

| | Windows | Web | Android |
|---|:---:|:---:|:---:|
| One list per day, with High, Medium and Low priority | ✅ | ✅ | ✅ |
| Progress bar for the day | ✅ | ✅ | ✅ |
| History of every task, with search, filters and restore | ✅ | ✅ | ✅ |
| Calendar to jump to any day | ✅ | ✅ | ✅ |
| Unfinished tasks carried forward from yesterday | ✅ | ✅ | ✅ |
| Animations and a confetti burst when the day is complete | ✅ | ✅ | — |
| Light and dark appearance | follows system | follows system | System, Light or Dark |
| Update check | automatic at start | not needed | Updates button |
| Storage | on the device | in the browser | on the device |

## Platforms

| Platform | Built with | Where it lives |
|---|---|---|
| Windows | [Tauri](https://tauri.app) shell around the web app | [`desktop/`](desktop) • installer on the [Releases](https://github.com/usamabhatti7/daily-todo/releases/latest) page |
| Web | HTML, CSS and JavaScript, no frameworks and no dependencies | [`web/`](web) • published with GitHub Pages |
| Android | Kotlin and Jetpack Compose | [`android/`](android) • APK on the [Releases](https://github.com/usamabhatti7/daily-todo/releases/latest) page |

## How it fits together

```mermaid
flowchart LR
    W["web/<br/>HTML + CSS + JS"] --> D["Windows app<br/>(Tauri shell)"]
    W --> P["Web version<br/>(GitHub Pages)"]
    A["android/<br/>Kotlin + Compose"] --> M["Android app"]
    G["GitHub Actions"] -. builds .-> D
    G -. builds .-> M
    G -. deploys .-> P
    D -. "update check" .-> R["GitHub Releases"]
    M -. "update check" .-> R
```

## Privacy and security

- Tasks are stored on the device (or in the browser) and are never sent anywhere.
- There are no accounts, no analytics and no advertising.
- The only network request is the update check against this repository's GitHub releases.
- The Windows and web versions run under a strict Content Security Policy with no inline scripts or styles.
- The Android app disables cloud backup of its data and allows only HTTPS traffic.
- Every release ships with a `SHA256SUMS.txt` checksum file.

The full review is in [`docs/SECURITY-AUDIT.md`](docs/SECURITY-AUDIT.md), and the reporting policy is in [`SECURITY.md`](SECURITY.md).

## Project layout

```
daily-todo/
├── web/        the app: index.html, styles.css, app.js
├── desktop/    Tauri project that wraps web/ as a Windows app
├── android/    native Android app
├── logo/       logo source and exports
├── docs/       build notes, release notes, security audit, README graphics
└── scripts/    version bump helper
```

## Documentation

- [Building from source](docs/BUILDING.md)
- [Releasing a version](docs/RELEASING.md)
- [Security audit](docs/SECURITY-AUDIT.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)

## Roadmap

- Optional sign-in with a Google account to share one list between the Windows and Android apps

## Open source

Daily To-Do is open source under the [MIT License](LICENSE). Anyone is free to use, copy, modify and distribute it. Third-party components are listed in [`THIRD_PARTY.md`](THIRD_PARTY.md).

<div align="center">

<img src="docs/divider.svg" alt="" width="100%" height="6">

Made by **UB Labs**

</div>
