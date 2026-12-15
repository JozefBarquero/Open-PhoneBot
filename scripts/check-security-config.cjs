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

if (!plugins.includes('./plugins/withReleaseSigning')) {
  failures.push('withReleaseSigning plugin is missing from app.json');
}

const signingEnvVars = [
  'PHONEBOT_KEYSTORE_PATH',
  'PHONEBOT_KEYSTORE_PASSWORD',
  'PHONEBOT_KEY_ALIAS',
  'PHONEBOT_KEY_PASSWORD',
];
const hasSigningCredentials =
  signingEnvVars.every((name) => Boolean(process.env[name])) ||
  fs.existsSync(path.join(root, 'secrets/keystore.properties'));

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

const appBuildGradle = path.join(root, 'android/app/build.gradle');
if (hasSigningCredentials && fs.existsSync(appBuildGradle)) {
  const contents = fs.readFileSync(appBuildGradle, 'utf8');
  const blockOf = (source, headerPattern) => {
    const match = headerPattern.exec(source);
    if (!match) return null;
    const open = source.indexOf('{', match.index);
    let depth = 0;
    for (let index = open; index < source.length; index += 1) {
      if (source[index] === '{') depth += 1;
      if (source[index] === '}') {
        depth -= 1;
        if (depth === 0) return source.slice(match.index, index + 1);
      }
    }
    return null;
  };
  const buildTypes = blockOf(contents, /^[ \t]*buildTypes\s*\{/m);
  const releaseBlock = buildTypes && blockOf(buildTypes, /^[ \t]*release\s*\{/m);
  if (!releaseBlock) {
    failures.push('android/app/build.gradle has no release build type');
  } else {
    if (/signingConfig\s+signingConfigs\.debug/.test(releaseBlock)) {
      failures.push('release build type is signed with the debug keystore');
    }
    if (!/signingConfig\s+signingConfigs\.release/.test(releaseBlock)) {
      failures.push('release build type is not signed with signingConfigs.release');
    }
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
