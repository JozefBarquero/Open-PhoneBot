#!/usr/bin/env node
/**
 * Queries OSV.dev for known vulnerabilities in every pinned Gradle dependency
 * declared by the local native module. Fails closed when a vulnerability is
 * found or when the OSV API cannot be reached.
 */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const buildFile = path.join(root, 'modules/phonebot-core/android/build.gradle');

function parseCoordinates(source) {
  const coordinates = [];
  const pattern =
    /^\s*(?:implementation|api|compileOnly|runtimeOnly|testImplementation|androidTestImplementation)\s*\(?\s*["']([^"']+)["']/gm;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const coordinate = match[1];
    if (!coordinate) continue;
    const parts = coordinate.split(':');
    if (parts.length !== 3) continue;
    const [group, artifact, version] = parts;
    if (!group || !artifact || !version) continue;
    if (/[$+]/.test(version)) {
      console.warn(`Skipping dynamic Gradle dependency: ${coordinate}`);
      continue;
    }
    coordinates.push({ group, artifact, version, coordinate });
  }
  return coordinates;
}

async function queryOsv({ group, artifact, version }) {
  const response = await fetch('https://api.osv.dev/v1/query', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      version,
      package: { ecosystem: 'Maven', name: `${group}:${artifact}` },
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`OSV API HTTP ${response.status} for ${group}:${artifact}:${version}`);
  }
  const data = await response.json();
  return Array.isArray(data.vulns) ? data.vulns : [];
}

async function main() {
  if (!fs.existsSync(buildFile)) {
    console.error(`Missing Gradle build file: ${buildFile}`);
    process.exit(1);
  }
  const source = fs.readFileSync(buildFile, 'utf8');
  const dependencies = parseCoordinates(source);
  if (dependencies.length === 0) {
    console.error('No Gradle dependencies were parsed; refusing to report success.');
    process.exit(1);
  }

  let vulnerable = 0;
  for (const dependency of dependencies) {
    const vulns = await queryOsv(dependency);
    if (vulns.length === 0) continue;
    vulnerable += 1;
    console.error(`Vulnerable Gradle dependency: ${dependency.coordinate}`);
    for (const vuln of vulns) {
      const aliases = Array.isArray(vuln.aliases) ? vuln.aliases.join(', ') : '';
      console.error(`  - ${vuln.id}${aliases ? ` (${aliases})` : ''}: ${vuln.summary ?? 'no summary'}`);
    }
  }

  if (vulnerable > 0) {
    console.error(`Gradle dependency audit failed: ${vulnerable} vulnerable dependency(ies).`);
    process.exit(1);
  }
  console.log(`Gradle dependency audit passed (${dependencies.length} pinned dependencies).`);
}

main().catch((error) => {
  console.error(`Gradle dependency audit could not complete: ${error.message}`);
  process.exit(1);
});
