# Releasing a version

Versions are numbered v1.1, v1.2 and so on.

## Steps

```
./scripts/bump-version.sh 2.6       # updates the Android, Windows and web version numbers
# add a "## v2.6" section to CHANGELOG.md
git add -A
git commit -m "v2.6: short description"
git push origin main
git tag v2.6
git push origin v2.6
```

Pushing the tag starts the `Build and release` workflow. It builds the Windows installer, builds the Android APK when signing secrets exist, writes `SHA256SUMS.txt`, and creates the GitHub release with these files:

| File | Content |
|---|---|
| `DailyTodo-Setup.exe` | Windows installer |
| `DailyTodo-Portable.exe` | Windows executable that needs no installation |
| `DailyTodo.apk` | Signed Android app (only when the signing secrets are set) |
| `SHA256SUMS.txt` | Checksums of the files above |

## Android signing

Android updates an installed app in place only when every version is signed with the same key. The workflow signs with a key stored in four repository secrets (Settings > Secrets and variables > Actions):

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | the `.jks` file encoded as Base64 |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | key alias |
| `ANDROID_KEY_PASSWORD` | key password |

Creating the key:

```
keytool -genkeypair -v -keystore ub-labs-release.jks -alias dailytodo -keyalg RSA -keysize 2048 -validity 10000
```

Encoding it (PowerShell):

```
[Convert]::ToBase64String([IO.File]::ReadAllBytes("ub-labs-release.jks")) | Set-Clipboard
```

The `.jks` file is excluded by `.gitignore`. Losing it means installed copies can no longer be updated in place, so keeping two backups outside the repository is worthwhile.

## GitHub Pages

The `web/` folder is deployed by the `Deploy web app to GitHub Pages` workflow. It needs Settings > Pages > Source set to GitHub Actions, and a public repository on a free account.
