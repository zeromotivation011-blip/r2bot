# R2BOT for Android

A thin wrapper that opens https://www.r2bot.in full screen. Website changes appear in the app
without an app update. Package id: `in.r2bot.app` (permanent once uploaded to Google Play).

Build: put the signing key in `private/` (`signing.properties` and the `.jks` file, never committed),
set `ANDROID_HOME`, then run `gradle assembleRelease bundleRelease`.

- The `.apk` is for testing on a phone. The `.aab` is for Google Play. Raise `versionCode` for every upload.
- The address bar disappears only if the signing certificate is listed in `public/.well-known/assetlinks.json`.
  After the first upload, Google signs the app with its own key: copy the SHA-256 from
  Play Console > Test and release > App integrity and ADD it to that file.
