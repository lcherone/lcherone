import { access, readFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute } from 'node:path';
import { root, readJson, isOwnedRepository } from './paths.mjs';
import { activitySvg } from './activity.mjs';

const profile = await readJson('data/profile.json');
const inventory = await readJson('data/inventory.json');
const projects = await readJson('data/projects.json');
const errors = [];

/** Record an invalid condition with a specific, actionable message. */
function requireCondition(condition, message) {
  if (!condition) errors.push(message);
}

/** Check a public web address without making a network request. */
function publicUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Validate a relative repository asset and confirm that its file exists. */
async function validateAsset(path, context) {
  if (!path) return;
  if (typeof path !== 'string' || !path.startsWith('assets/')) {
    errors.push(`${context}: invalid asset path ${path}`);
    return;
  }
  const target = resolve(root, path);
  const location = relative(root, target);
  if (location.startsWith('..') || isAbsolute(location) || !location.startsWith('assets/')) {
    errors.push(`${context}: asset outside assets directory: ${path}`);
    return;
  }
  try {
    await access(target);
  } catch {
    errors.push(`${context}: missing ${path}`);
  }
}

requireCondition(Array.isArray(projects) && projects.length > 0, 'The curated catalogue must contain projects.');
requireCondition(Array.isArray(inventory) && inventory.length > 0, 'The public inventory must contain repositories.');
requireCondition(publicUrl(profile.siteUrl), 'Profile site URL must be HTTPS.');
const excluded = new Set(profile.excludedRepositories.map(name => name.toLowerCase()));
const inventoryIds = new Set();
const publicRepos = new Map();
for (const repo of inventory) {
  requireCondition(!inventoryIds.has(repo.id), `Duplicate inventory id ${repo.id}`);
  inventoryIds.add(repo.id);
  requireCondition(isOwnedRepository(repo.repo, profile.username), `Unrelated repository in inventory: ${repo.repo}`);
  requireCondition(!excluded.has(repo.name.toLowerCase()), `Excluded repository in inventory: ${repo.name}`);
  requireCondition(!publicRepos.has(repo.repo.toLowerCase()), `Duplicate inventory repository: ${repo.repo}`);
  requireCondition(repo.stars === undefined || (Number.isSafeInteger(repo.stars) && repo.stars >= 0), `${repo.name}: invalid public star count`);
  publicRepos.set(repo.repo.toLowerCase(), repo);
}
const projectIds = new Set(projects.map(project => project.id));
requireCondition(projectIds.size === projects.length, 'Duplicate project IDs.');
requireCondition(projects.some(project => project.selection === 'featured'), 'Select at least one flagship project.');
for (const project of projects) {
  const context = project.id;
  requireCondition(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id), `Invalid project ID: ${context}`);
  const repo = publicRepos.get(project.repo.toLowerCase());
  requireCondition(repo && !repo.fork, `${context}: curated repository must be a public, non-fork inventory entry`);
  requireCondition(project.stars === undefined || (Number.isSafeInteger(project.stars) && project.stars >= 0 && repo?.stars === project.stars), `${context}: invalid or inconsistent public star count`);
  requireCondition(['featured', 'lab', 'collection'].includes(project.selection), `${context}: invalid selection`);
  for (const field of ['name', 'summary', 'description', 'motivation', 'category', 'status']) {
    requireCondition(typeof project[field] === 'string' && project[field].trim().length > 0, `${context}: missing ${field}`);
  }
  for (const field of ['technologies', 'platforms', 'features', 'highlights', 'related', 'evidence']) {
    requireCondition(Array.isArray(project[field]), `${context}: ${field} must be an array`);
  }
  for (const id of project.related || []) requireCondition(projectIds.has(id), `${context}: unknown related project ${id}`);
  for (const date of [project.createdAt, project.pushedAt]) requireCondition(!Number.isNaN(Date.parse(date)), `${context}: invalid public date ${date}`);
  for (const url of [project.repo, project.demo, project.latestRelease?.url, ...(project.latestRelease?.assets || []).map(asset => asset.url), ...(project.evidence || [])].filter(Boolean)) {
    requireCondition(publicUrl(url), `${context}: invalid public URL ${url}`);
  }
  if (project.latestRelease) {
    requireCondition(Boolean(project.latestRelease.tag && project.latestRelease.name) && !Number.isNaN(Date.parse(project.latestRelease.publishedAt)), `${context}: incomplete public release metadata`);
  }
  await validateAsset(project.artwork, context);
  await validateAsset(project.screenshot, context);
  await validateAsset(project.screenshotDark, context);
}
for (const file of ['website/index.html', 'website/styles.css', 'website/app.js', 'website/views.js', 'website/catalogue.js', 'website/icons.svg']) {
  try {
    await access(resolve(root, file));
  } catch {
    errors.push(`Missing website source: ${file}`);
  }
}
await validateAsset('assets/social/profile.png', 'Profile social preview');
const socialPreview = await readFile(resolve(root, 'assets/social/profile.png')).catch(() => Buffer.alloc(0));
requireCondition(socialPreview.length >= 24 && socialPreview.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' && socialPreview.readUInt32BE(16) === 1280 && socialPreview.readUInt32BE(20) === 640, 'Profile sharing image must be a 1280 × 640 PNG.');
const readme = await readFile(resolve(root, 'README.md'), 'utf8');
const localImages = [...readme.matchAll(/(?:src|srcset)="(assets\/[^" ]+)"|!\[[^\]]*\]\((assets\/[^)]+)\)/g)].map(match => match[1] || match[2]);
for (const path of new Set(localImages)) await validateAsset(path, 'README');
const actualActivity = await readFile(resolve(root, 'assets/generated/activity.svg'), 'utf8').catch(() => '');
requireCondition(actualActivity === activitySvg(projects), 'Generated activity artwork is stale. Run npm run generate.');
if (errors.length) throw new Error(`Portfolio validation failed:\n${errors.map(error => `- ${error}`).join('\n')}`);
console.log(`Validated ${projects.length} projects, ${inventory.length} public repositories and ${new Set(localImages).size} README image references.`);
