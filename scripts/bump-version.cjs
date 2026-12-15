#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const argument = process.argv[2];
if (!argument) {
  console.error('Uso: node scripts/bump-version.cjs patch|minor|major|X.Y.Z');
  process.exit(1);
}

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const writeJson = (file, value) => {
  fs.writeFileSync(path.join(root, file), `${JSON.stringify(value, null, 2)}\n`);
};

const app = readJson('app.json');
const pkg = readJson('package.json');
const lock = readJson('package-lock.json');
const current = app.expo.version;

const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current);
if (!match) {
  console.error(`Versión actual no válida en app.json: ${current}`);
  process.exit(1);
}

let next;
if (/^\d+\.\d+\.\d+$/.test(argument)) {
  next = argument;
} else if (argument === 'major') {
  next = `${Number(match[1]) + 1}.0.0`;
} else if (argument === 'minor') {
  next = `${match[1]}.${Number(match[2]) + 1}.0`;
} else if (argument === 'patch') {
  next = `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
} else {
  console.error('Uso: node scripts/bump-version.cjs patch|minor|major|X.Y.Z');
  process.exit(1);
}

const compare = (a, b) => {
  const [aMajor, aMinor, aPatch] = a.split('.').map(Number);
  const [bMajor, bMinor, bPatch] = b.split('.').map(Number);
  return aMajor - bMajor || aMinor - bMinor || aPatch - bPatch;
};
if (compare(next, current) <= 0) {
  console.error(`La versión nueva (${next}) debe ser mayor que la actual (${current}).`);
  process.exit(1);
}

const nextVersionCode = Number(app.expo.android.versionCode) + 1;
app.expo.version = next;
app.expo.android.versionCode = nextVersionCode;
pkg.version = next;
lock.version = next;
if (lock.packages?.['']) {
  lock.packages[''].version = next;
}

writeJson('app.json', app);
writeJson('package.json', pkg);
writeJson('package-lock.json', lock);

console.log(`Versión ${current} → ${next} (versionCode ${nextVersionCode})`);
console.log(`Crea .github/release-notes/v${next}.md antes de empujar el tag v${next}.`);
