# Making the Mac app open without warnings

macOS only skips the "Apple could not verify…" warning for apps that are **signed with an Apple Developer ID and notarized by Apple**. There is no free way to get that; it needs the Apple Developer Program (about US$99 a year). The build workflow already supports it: add these five repository secrets (GitHub → Settings → Secrets and variables → Actions) and the next build is signed and notarized automatically.

| Secret | What it is |
| --- | --- |
| `CSC_LINK` | Your "Developer ID Application" certificate exported from Keychain Access as a .p12, then base64 encoded (`base64 -i cert.p12 | pbcopy`) |
| `CSC_KEY_PASSWORD` | The password you chose when exporting the .p12 |
| `APPLE_ID` | Your Apple ID email |
| `APPLE_APP_SPECIFIC_PASSWORD` | Made at appleid.apple.com → Sign-In and Security → App-Specific Passwords |
| `APPLE_TEAM_ID` | 10-character Team ID from developer.apple.com → Membership |

Without the secrets the workflow still builds an ad-hoc signed app (students use the `xattr -cr` step in the guide).
