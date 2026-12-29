const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Keeps development working without weakening the release APK.
 *
 * - debug: Metro is served over cleartext HTTP, so the debug manifest opts in.
 * - release: cleartext stays disabled (see app.json) and optional permissions
 *   added by the Expo template or libraries are removed.
 * - all builds: Auto Backup is disabled. The credential store is encrypted with
 *   a non-exportable Keystore key, so restoring its ciphertext to another device
 *   cannot work and would only discard credentials.
 */

const DEBUG_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
  xmlns:tools="http://schemas.android.com/tools">
  <application
    android:usesCleartextTraffic="true"
    tools:replace="android:usesCleartextTraffic" />
</manifest>
`;

const RELEASE_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
  xmlns:tools="http://schemas.android.com/tools">
  <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" tools:node="remove" />
  <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" tools:node="remove" />
  <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" tools:node="remove" />
  <uses-permission android:name="android.permission.USE_BIOMETRIC" tools:node="remove" />
  <uses-permission android:name="android.permission.USE_FINGERPRINT" tools:node="remove" />
  <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" tools:node="remove" />
  <uses-permission android:name="com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE" tools:node="remove" />
</manifest>
`;

function writeVariantManifest(projectRoot, variant, contents) {
  const directory = path.join(projectRoot, 'app', 'src', variant);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'AndroidManifest.xml'), contents);
}

module.exports = function withPhoneBotSecurity(config) {
  config = withAndroidManifest(config, (configWithManifest) => {
    const application = configWithManifest.modResults.manifest.application?.[0];
    if (application) {
      application.$['android:allowBackup'] = 'false';
      delete application.$['android:fullBackupContent'];
      delete application.$['android:dataExtractionRules'];
    }
    return configWithManifest;
  });

  return withDangerousMod(config, [
    'android',
    async (configWithAndroid) => {
      const projectRoot = configWithAndroid.modRequest.platformProjectRoot;
      writeVariantManifest(projectRoot, 'debug', DEBUG_MANIFEST);
      writeVariantManifest(projectRoot, 'release', RELEASE_MANIFEST);
      return configWithAndroid;
    },
  ]);
};
