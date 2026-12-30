import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { root, readJson } from './paths.mjs';

const profile = await readJson('data/profile.json');
const projects = await readJson('data/projects.json');
const readme = await readFile(resolve(root, 'README.md'), 'utf8');
const urls = new Set([
  ...profile.links.map(link => link.url),
  ...projects.flatMap(project => [project.repo, project.demo, project.latestRelease?.url, ...(project.latestRelease?.assets || []).map(asset => asset.url), ...project.evidence].filter(Boolean)),
  ...[...readme.matchAll(/https:\/\/[^\s)"<>]+/g)].map(match => match[0]),
]);
const includeSite = process.argv.includes('--include-site');
const targets = [...urls].filter(url => includeSite || !url.startsWith(profile.siteUrl));
const failures = [];
const restricted = [];

/** Check a public link using the response status, without downloading large response bodies. */
async function check(url) {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: { 'User-Agent': 'lcherone-portfolio-link-check' },
    });
    await response.body?.cancel();
    if ([403, 429].includes(response.status)) restricted.push(`${response.status} ${url}`);
    else if (!response.ok) failures.push(`${response.status} ${url}`);
  } catch (error) {
    failures.push(`${error.message}: ${url}`);
  }
}
for (let offset = 0; offset < targets.length; offset += 4) {
  await Promise.all(targets.slice(offset, offset + 4).map(check));
}
for (const result of restricted) console.warn(`Restricted (manual verification required): ${result}`);
for (const failure of failures) console.error(`Failed: ${failure}`);
console.log(`Checked ${targets.length} links; ${failures.length} failures, ${restricted.length} restricted responses.`);
if (failures.length) process.exitCode = 1;
