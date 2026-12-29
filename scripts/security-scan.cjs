#!/usr/bin/env node
/**
 * Lightweight static security checks that complement the platform checks:
 * dangerous API patterns, hardcoded secrets, manifest hardening and ignored
 * secret files. Runs offline and fails closed on violations.
 */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const failures = [];
let checks = 0;

function check(condition, message) {
  checks += 1;
  if (!condition) failures.push(message);
}

function read(relative) {
  const target = path.join(root, relative);
  return fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
}

function walk(relativeDir, extensions, skipParts) {
  const base = path.join(root, relativeDir);
  if (!fs.existsSync(base)) return [];
  const files = [];
  const stack = [base];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const absolute = path.join(dir, entry.name);
      const relative = path.relative(root, absolute);
      if (skipParts.some((part) => relative.includes(part))) continue;
      if (entry.isDirectory()) {
        stack.push(absolute);
      } else if (extensions.some((extension) => entry.name.endsWith(extension))) {
        files.push(relative);
      }
    }
  }
  return files;
}

/* -------------------------------------------------------------------------- */
/* Configuration and manifest hardening                                       */
/* -------------------------------------------------------------------------- */

const app = JSON.parse(read('app.json'));
const plugins = app.expo?.plugins ?? [];
const buildProperties = plugins.find(
  (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-build-properties',
);
check(
  buildProperties?.[1]?.android?.usesCleartextTraffic === false,
  'app.json must disable cleartext traffic in expo-build-properties',
);

const mainManifest = read('android/app/src/main/AndroidManifest.xml');
if (mainManifest) {
  check(mainManifest.includes('android:allowBackup="false"'), 'main manifest must set allowBackup=false');
  check(
    !/android:fullBackupContent=|android:dataExtractionRules=/.test(mainManifest),
    'main manifest must not reference backup rules with allowBackup=false',
  );
  check(
    mainManifest.includes('android:usesCleartextTraffic="false"'),
    'main manifest must disable cleartext traffic',
  );
}

const releaseManifest = read('android/app/src/release/AndroidManifest.xml');
if (releaseManifest) {
  const removed = [
    'SYSTEM_ALERT_WINDOW',
    'READ_EXTERNAL_STORAGE',
    'WRITE_EXTERNAL_STORAGE',
    'USE_BIOMETRIC',
    'USE_FINGERPRINT',
    'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
  ];
  for (const permission of removed) {
    check(
      new RegExp(
        `<uses-permission[^>]*android:name="android\\.permission\\.${permission}"[^>]*tools:node="remove"`,
      ).test(releaseManifest),
      `release manifest must remove ${permission}`,
    );
  }
  check(
    !/android:usesCleartextTraffic="true"/.test(releaseManifest),
    'release manifest must not enable cleartext traffic',
  );
}

const moduleManifest = read('modules/phonebot-core/android/src/main/AndroidManifest.xml') ?? '';
check(
  /PhoneBotForegroundService[\s\S]*?android:exported="false"/.test(moduleManifest),
  'foreground service must not be exported',
);
check(
  /BatteryReceiver[\s\S]*?android:exported="false"/.test(moduleManifest),
  'BatteryReceiver must not be exported',
);
check(
  /ControlReceiver[\s\S]*?android:exported="false"/.test(moduleManifest),
  'ControlReceiver must not be exported',
);
check(
  /NotificationRelay[\s\S]*?android:permission="android\.permission\.BIND_NOTIFICATION_LISTENER_SERVICE"/.test(
    moduleManifest,
  ),
  'NotificationRelay must require BIND_NOTIFICATION_LISTENER_SERVICE',
);

const gitignore = read('.gitignore') ?? '';
check(gitignore.includes('secrets/'), '.gitignore must ignore secrets/');
check(gitignore.includes('*.keystore'), '.gitignore must ignore *.keystore');

/* -------------------------------------------------------------------------- */
/* Dangerous source patterns and hardcoded secrets                            */
/* -------------------------------------------------------------------------- */

const sourceFiles = [
  ...walk('src', ['.ts', '.tsx', '.js', '.jsx'], ['__tests__', '.test.']),
  ...walk('modules/phonebot-core/src', ['.ts', '.tsx'], []),
  ...walk('modules/phonebot-core/android/src/main/java', ['.kt'], []),
  ...walk('modules/phonebot-core/plugin', ['.js'], []),
  ...walk('plugins', ['.js'], []),
];

const dangerousPatterns = [
  { pattern: /\beval\s*\(/, label: 'eval()' },
  { pattern: /\bnew\s+Function\s*\(/, label: 'new Function()' },
  { pattern: /addJavascriptInterface\s*\(/, label: 'WebView JavaScript bridge' },
  {
    pattern: /setWebContentsDebuggingEnabled\s*\(\s*true\s*\)/,
    label: 'WebView debugging enabled',
  },
  { pattern: /setAllowFileAccess\s*\(\s*true\s*\)/, label: 'WebView file access' },
  { pattern: /\bX509TrustManager\b/, label: 'custom TrustManager' },
  { pattern: /\bHostnameVerifier\b/, label: 'custom HostnameVerifier' },
];

const secretPattern =
  /(AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)/;

for (const file of sourceFiles) {
  const contents = read(file) ?? '';
  for (const { pattern, label } of dangerousPatterns) {
    check(!pattern.test(contents), `${file}: forbidden pattern ${label}`);
  }
  check(!secretPattern.test(contents), `${file}: possible hardcoded secret`);
}

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */

if (failures.length > 0) {
  console.error('Static security scan failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}
console.log(`Static security scan passed (${checks} checks).`);
