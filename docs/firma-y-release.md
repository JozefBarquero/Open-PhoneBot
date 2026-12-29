# Signing and Publishing Releases

Release APKs are signed with the project's own keystore, never with the public React Native debug
key. The keystore and its passwords live outside git: in `secrets/` locally and in GitHub Secrets
for the publishing workflow.

## Keystore and secrets

### Create the keystore (once)

```bash
mkdir -p secrets && chmod 700 secrets
umask 077
keytool -genkeypair -v \
  -keystore secrets/release.keystore \
  -alias open-phonebot \
  -keyalg RSA -keysize 4096 -validity 10000 \
  -storetype PKCS12 \
  -dname "CN=Open-PhoneBot, OU=Blunnix, O=Blunnix, C=ES"
```

Store the keystore and passwords in your password manager and in an encrypted backup outside the
repository. **If the keystore is lost, updates cannot be published** for anyone who already has
the app installed.

### Local credentials

Do not keep `secrets/` in a cloud-synced or shared folder: the keystore and its password must not
travel together. Use `700` permissions for `secrets/` and `600` for its files (the
`npm run security:check` script fails if they are readable by group or others).

Create `secrets/keystore.properties` (git-ignored, `600` permissions):

```properties
storeFile=/absolute/path/Open-PhoneBot/secrets/release.keystore
storePassword=...
keyAlias=open-phonebot
keyPassword=...
```

### GitHub secrets

| Name | Type | Contents |
|---|---|---|
| `ANDROID_KEYSTORE_BASE64` | secret | `base64 -w0 secrets/release.keystore` |
| `ANDROID_KEYSTORE_PASSWORD` | secret | `storePassword` |
| `ANDROID_KEY_ALIAS` | secret | `keyAlias` (`open-phonebot`) |
| `ANDROID_KEY_PASSWORD` | secret | `keyPassword` |
| `ANDROID_CERT_SHA256` | variable | Certificate SHA-256 fingerprint, colon-separated |

To upload them:

```bash
gh secret set ANDROID_KEYSTORE_BASE64 --body "$(base64 -w0 secrets/release.keystore)"
gh secret set ANDROID_KEYSTORE_PASSWORD
gh secret set ANDROID_KEY_ALIAS
gh secret set ANDROID_KEY_PASSWORD
gh variable set ANDROID_CERT_SHA256
```

Get the certificate fingerprint with:

```bash
keytool -list -v -keystore secrets/release.keystore -alias open-phonebot
```

## Build a signed APK locally

```bash
bash scripts/build-release-apk.sh
```

The script loads `secrets/keystore.properties`, runs `expo prebuild` and
`./gradlew :app:assembleRelease`. The `plugins/withReleaseSigning.js` plugin injects a signing
configuration into the generated `build.gradle` that reads the
`PHONEBOT_KEYSTORE_PATH`, `PHONEBOT_KEYSTORE_PASSWORD`, `PHONEBOT_KEY_ALIAS` and
`PHONEBOT_KEY_PASSWORD` environment variables. No secret is written to disk inside `android/`.

The plugin always injects the signing configuration that reads those environment variables, even
if they are not defined during `prebuild`; the release build fails closed when they are missing
instead of signing with the debug key. `npm run security:check` verifies that the release block
uses `signingConfigs.release` and never debug signing.

## Publish a release

1. Update the version (bump `versionName` and increment `versionCode`):

   ```bash
   npm run version:bump -- minor
   ```

2. Write the notes in `.github/release-notes/vX.Y.Z.md`.
3. Update `CHANGELOG.md`.
4. Check that everything passes:

   ```bash
   bash scripts/verify.sh
   ```

5. Open the PR, wait for CI and merge.
6. Create and push the tag:

   ```bash
   git tag -a vX.Y.Z -m "Open-PhoneBot X.Y.Z"
   git push origin vX.Y.Z
   ```

The `Release` workflow reuses `verify.yml`, checks that the tag matches `app.json.expo.version`,
builds the APK, verifies its signature and metadata (`versionName`, `versionCode`,
`com.blunnix.openphonebot`), computes its SHA-256 and publishes the release with `gh release
create` (or updates the existing one when re-run).

To re-run a failed release without deleting the tag:

```bash
gh workflow run release.yml -f tag=vX.Y.Z
```

To undo a release:

```bash
gh release delete vX.Y.Z --cleanup-tag --yes
```

## Verify a downloaded APK

```bash
sha256sum -c open-phonebot-X.Y.Z.apk.sha256
apksigner verify --print-certs open-phonebot-X.Y.Z.apk
```

The SHA-256 certificate fingerprint (`certificate SHA-256 digest`, with or without the `Signer #1`
/ `V2 Signer` prefix depending on the `apksigner` version) must match the `ANDROID_CERT_SHA256`
variable. `versionCode` and `versionName` can be checked with:

```bash
aapt2 dump badging open-phonebot-X.Y.Z.apk | head -n 1
```

## Version policy

- `versionName` follows semantic versioning: `major` for incompatible configuration changes,
  `minor` for features, `patch` for fixes.
- `versionCode` is an integer and always increases; Android requires it to install an update.
- The tag and release title use `vX.Y.Z` and must match `app.json`.
- The signing key does not change between versions. Changing the signing key requires uninstalling
  before installing.
