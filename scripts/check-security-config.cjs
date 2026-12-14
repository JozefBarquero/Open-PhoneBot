#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const failures = [];

const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
const plugins = app.expo?.plugins ?? [];
const buildProperties = plugins.find(
  (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-build-properties',
);
const android = buildProperties?.[1]?.android ?? {};

if (android.usesCleartextTraffic !== false) {
  failures.push('expo-build-properties.android.usesCleartextTraffic must be false');
}

if (!plugins.includes('./modules/phonebot-core/plugin/withPhoneBotSecurity')) {
  failures.push('withPhoneBotSecurity plugin is missing from app.json');
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
if (!pkg.dependencies?.['expo-screen-capture']) {
  failures.push('expo-screen-capture is missing from dependencies');
}

const removedPermissions = [
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
  'android.permission.USE_BIOMETRIC',
  'android.permission.USE_FINGERPRINT',
  'android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
  'com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE',
];

const releaseManifest = path.join(root, 'android/app/src/release/AndroidManifest.xml');
if (fs.existsSync(releaseManifest)) {
  const contents = fs.readFileSync(releaseManifest, 'utf8');
  for (const permission of removedPermissions) {
    const escaped = permission.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(
      `<uses-permission[^>]*android:name="${escaped}"[^>]*tools:node="remove"`,
    );
    if (!pattern.test(contents)) {
      failures.push(`release manifest does not remove ${permission}`);
    }
  }
}

const debugManifest = path.join(root, 'android/app/src/debug/AndroidManifest.xml');
if (fs.existsSync(debugManifest)) {
  const contents = fs.readFileSync(debugManifest, 'utf8');
  if (!/android:usesCleartextTraffic="true"/.test(contents)) {
    failures.push('debug manifest does not enable cleartext for Metro');
  }
}

if (failures.length > 0) {
  console.error('Security configuration check failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Security configuration check passed.');
