# Daily To-Do changelog

## v2.8
- New Colors section in every app: mode (System, Light, Dark), six ready-made themes (Teal, Ocean, Forest, Sunset, Rose, Graphite) and fully custom colors for accent, background, cards and text. The choice changes the whole app and is remembered
- Footer shows "Created by Usama Bhatti · UB Labs" with a small GitHub logo that opens github.com/usamabhatti7
- Windows: the app may now also open the author's GitHub profile in the browser (scoped in the capability file)
- Android: the Theme menu is replaced by the Colors tab, and the earlier Light, Dark or System choice is kept
- The logo, progress glow and confetti follow the chosen accent color

## v2.7
- Unfinished tasks from earlier days now move to today automatically, in the Windows, web and Android apps
- It happens when the app starts, when it returns to the foreground, and (Windows and web) when the clock passes midnight
- A short message tells how many tasks were moved
- Finished, deleted and cleared tasks stay on their own day, so History is unchanged
- The manual "Move unfinished tasks from yesterday" button is removed, because it is no longer needed

## v2.6
- README now has a Downloads section with direct links to the latest Windows installer, portable executable, Android APK, web version and checksums

## v2.5
- The project is now open source under the MIT License (replaces the proprietary licence of v1.3 to v2.4)
- New README: descriptive, with an animated banner, an animated preview, a feature table and an architecture diagram
- Instructions moved out of the README into docs/BUILDING.md and docs/RELEASING.md, plus a CONTRIBUTING.md
- Security audit of the web, Windows and Android apps, published as docs/SECURITY-AUDIT.md
- Web and Windows: the page refuses to run inside another site's frame and sends no referrer
- Android: the update check limits the size of GitHub's reply and re-validates the download link before opening it
- CodeQL static analysis workflow, and setup-java v5 in the Android build

## v2.4 (Windows app)
- The Windows app now checks for a newer version automatically a moment after it starts
- If one exists, a banner offers Update now (opens the installer download in your browser) or Later (asks again after one day)
- New Check for updates link next to the version at the bottom, which also says when you are up to date
- The app may only open this repository's release pages, and may only contact the GitHub releases API

## v2.3 (Android)
- The calendar is now a compact popover under the date, like the Windows one, instead of a large dialog
- New Updates button: checks GitHub for a newer version and offers Update now or Later
- Releases now include a signed DailyTodo.apk (when signing secrets are set), so Android can update the app in place and keep your tasks
- Android now has the Internet permission, used only when you tap Updates

## v2.2
- Tap the day name or the date to open a calendar and jump to any day (Android calendar dialog, Windows date picker)
- The version number is now shown at the bottom of both the Windows and the Android app, on every screen
- Android reads the version from the installed app, so it can never get out of step with the build

## v2.1 (Android)
- Theme switch for the whole app: System default, Light or Dark (Theme menu, top right). Your choice is remembered
- Status bar and navigation bar icons follow the chosen theme
- New History tab, like the Windows app: every task ever added, with Total, Done, Open and Removed counts
- Search and filters (All, Done, Open, Removed) in History
- Deleting a task or tapping Clear completed now keeps it in History (marked Deleted or Cleared)
- Restore removed tasks, or Delete forever (with a confirmation)
- Tap a date in History to jump to that day
- Moving unfinished tasks from yesterday now moves the original task, so History has no duplicates
- Saved tasks from earlier versions load and appear in History automatically

## v2.0
- Fixed the Android build error: Kotlin 1.9.25 now matches Compose compiler 1.5.15
- Dependabot no longer proposes Kotlin or Compose compiler updates on their own, because the two must be upgraded together by hand

## v1.9
- Android: added a Compose Preview so the screen can be seen and edited live inside Android Studio
- Android: added the Compose tooling libraries that Live Edit and Preview need (debug builds only for the tooling)

## v1.8
- Android: added the Gradle wrapper (Gradle 8.11.1) so Android Studio syncs and builds without extra setup
- The GitHub Android build now uses the same wrapper

## v1.7
- Publisher name is now UB Labs: shown in the Windows installer and Apps list, in the README, the license and the app footer
- Copyright line reads "Usama Bhatti, trading as UB Labs"
- The app's internal ID is unchanged, so installed copies update in place and keep their saved tasks

## v1.6
- Dependabot now ignores major version jumps (Kotlin 2, Android Gradle Plugin 9 and similar), which broke the Android build and need manual migration
- Only minor and patch dependency updates are proposed automatically

## v1.5
- Animations: the page fades and slides in when it opens
- New tasks slide in, deleted tasks slide away, and ticking a task gives the row and checkbox a small pop
- Moving between days slides the list left or right
- Finishing every task of the day sets off a confetti burst and a glow on the progress card
- The History tab animates its summary boxes and rows when it opens
- Buttons lift on hover and press down when clicked, and the logo wiggles on hover
- Everything switches off automatically if Windows "Show animations" is turned off (reduced motion)

## v1.4
- Easy install: the release now always contains DailyTodo-Setup.exe (installer) and DailyTodo-Portable.exe under fixed names
- README has a one-click Download for Windows link that always points to the latest version
- Release notes include install steps

## v1.3
- Licence changed to proprietary, all rights reserved to Usama Bhatti
- Security hardening: strict Content Security Policy in the Windows app and web version, no inline scripts or styles
- Saved data is validated when loaded, so a damaged or tampered file cannot break the app
- Android: backups of app data turned off, code shrinking enabled for release builds
- Builds: pinned dependency lockfile, least-privilege workflow permissions, no third-party release action, SHA256 checksums on releases
- Fixed: the release now includes the Windows installer (v1.2 releases may be missing it)
- Removed the Windows quick-install folder (the .exe installer replaces it)
- Added SECURITY.md, THIRD_PARTY.md and Dependabot updates

## v1.2 (Windows app and web)
- New History section: a permanent record of every task across all days
- Totals for all, done, open and removed tasks, plus search and filters
- Deleting a task or using "Clear completed" now keeps the task in History (marked Deleted or Cleared) instead of erasing it
- Restore a removed task, or delete it forever from History (asks you to click twice)
- Click a date in History to jump to that day
- Moving unfinished tasks forward now moves the original task, so History has no duplicates
- Android stays at v1.1 for now

## v1.1
- New logo (teal checklist) on every version: app icon, window icon, installer, browser tab, header, Play Store icon
- Version number shown in the app and in each build
- Android adaptive launcher icon with themed-icon support
- Android and Windows builds target the current requirements (Android API 36)

## v1.0
- First release: daily task list with priorities, progress bar, move unfinished tasks, clear completed
