# Security audit

Audited version: v2.4. Fixes from this audit ship in v2.5. Date: 1 December 2026.

## Scope and method

Reviewed by hand: all source files, the Android manifest and Gradle files, the Tauri configuration and capability file, and the GitHub workflows.

Checked with tools and tests:

- search for dangerous JavaScript APIs (`eval`, `innerHTML`, `document.write`, inline handlers), none found
- search of the whole repository for key and secret patterns and for committed keystores, none found
- `npm audit` on the Node tooling, 0 known vulnerabilities
- behaviour tests in headless Chromium: script injection in task text, tampered saved data (including `__proto__` keys), update check against mocked GitHub replies (newer, older, offline, a download link pointing to another host), running outside the Windows shell

Not covered: an independent penetration test, runtime testing of the built Windows and Android apps, and a scan of the Rust crates with `cargo-audit`. This document describes what was reviewed. It is not a guarantee that no vulnerability exists.

Status values: **OK** (no action needed), **Fixed** (changed in v2.5), **Accepted** (known, low impact), **Open** (needs an action outside the code).

## Web app (`web/`)

| ID | Finding | Risk | Status |
|---|---|---|---|
| W1 | User text is only inserted with `textContent`. A task named `<img onerror=...>` stays inert. | Script injection | OK |
| W2 | Content Security Policy in the page: scripts and styles from the same origin only, no inline code, `connect-src` limited to `api.github.com`, no forms, no base tag. | Script injection | OK |
| W3 | Saved data is validated on load (date keys, field types, lengths, priority values). Damaged or tampered data cannot break the app or pollute object prototypes. | Tampering | OK |
| W4 | GitHub Pages cannot send a `frame-ancestors` header, so another site could frame the page. | Clickjacking, low | Fixed: the page hides itself and leaves the frame |
| W5 | Referrer sent to other sites. | Privacy, low | Fixed: `no-referrer` |
| W6 | Update check: the reply is rendered with `textContent`, versions are compared as numbers, and download links are accepted only when they start with this repository's releases address. | Injection, redirection | OK |
| W7 | All GitHub Pages sites of one account share an origin, so browser storage is shared by name. The key is `daily-todo-v1`. | Data mixing, low | Accepted |
| W8 | There are no runtime dependencies, no external scripts, fonts or images. | Supply chain | OK |

## Windows app (`desktop/`)

| ID | Finding | Risk | Status |
|---|---|---|---|
| D1 | Strict Content Security Policy in `tauri.conf.json`. | Script injection | OK |
| D2 | The global Tauri API is off. The only plugin is the opener, limited by `capabilities/default.json` to this repository's release pages and the author's GitHub profile. No file, shell, process or network commands are exposed to the page. | Privilege escalation | OK |
| D3 | The installer installs per user and does not ask for administrator rights. | Privilege | OK |
| D4 | Updates are never installed automatically. The app opens the download in the browser and the user starts the installer, so there is no remote code path through an updater. | Remote code execution | OK |
| D5 | The installer is not signed with a code-signing certificate. Windows SmartScreen warns about an unknown publisher, and authenticity rests on the checksum file. | Trust | Open: needs a code-signing certificate |
| D6 | Tasks are stored unencrypted in the Windows user profile (WebView2 storage). | Local data exposure, low | Accepted: protected by the Windows account |
| D7 | The Rust crates pulled in by Tauri were not scanned with `cargo-audit`. Dependabot watches them weekly. | Supply chain | Open |
| D8 | The update check at startup tells GitHub the user's IP address, as any web request does. It is documented in `SECURITY.md`. | Privacy, low | Accepted |

## Android app (`android/`)

| ID | Finding | Risk | Status |
|---|---|---|---|
| A1 | Cloud and device backup of app data is disabled (`allowBackup=false`). | Data exposure | OK |
| A2 | Cleartext traffic is disabled and the only permission is `INTERNET`. | Network | OK |
| A3 | Only the launcher activity is exported and it has no data intent filters. | Component abuse | OK |
| A4 | Release builds are shrunk and signed with the project key from CI. Debug builds are never attached to releases. | Tampering | OK |
| A5 | The update check reads the GitHub reply with no size limit. | Memory exhaustion, low | Fixed: limited to 1 MB |
| A6 | The URL that Update now opens was validated when read but not again before opening. | Redirection, low | Fixed: checked again in `openUrl` |
| A7 | Saved data is validated on load (keys, lengths, ranges). | Tampering | OK |
| A8 | Tasks are stored unencrypted in app-private storage. | Local data exposure, low | Accepted: protected by the Android sandbox and device encryption |
| A9 | The Compose libraries are on a 2024 release line. Dependabot proposes minor updates weekly. | Supply chain | Accepted |

## Build, release and repository

| ID | Finding | Risk | Status |
|---|---|---|---|
| P1 | Workflows run with read-only permissions. Only the release job can write, and only to contents. | Token abuse | OK |
| P2 | Signing secrets are used only in the release build. Builds from forks and pull requests have no access to secrets. | Secret exposure | OK |
| P3 | Releases are created with the GitHub CLI, so no third-party release action holds a write token. | Supply chain | OK |
| P4 | Actions are referenced by version tag, not by commit hash. A moved tag could change what runs. | Supply chain | Open: pinning to hashes is recommended and Dependabot can keep them updated |
| P5 | CodeQL static analysis of the JavaScript runs on every push, on pull requests and weekly. | Code flaws | Fixed: added |
| P6 | Dependabot checks npm, Cargo, Gradle and Actions weekly. Major version jumps are ignored. | Supply chain | OK |
| P7 | Releases include `SHA256SUMS.txt`. | Integrity | OK |
| P8 | The repository holds no secrets, keystores or keys. `.gitignore` excludes `*.jks` and `*.keystore`. | Secret exposure | OK |
| P9 | Repository settings that code cannot change: two-factor sign-in, branch protection for `main`, tag protection for `v*`, secret scanning with push protection. | Account takeover | Open: settings on github.com |

## Summary

No high-risk findings. Five items were fixed in v2.5 (W4, W5, A5, A6, P5). The open items are the missing Windows code-signing certificate (D5), the unscanned Rust crates (D7), version-tag pinning of Actions (P4) and the repository settings (P9).
