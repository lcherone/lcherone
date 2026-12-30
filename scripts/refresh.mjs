import { writeFile, rename, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { root, readJson, repositoryId, isOwnedRepository } from './paths.mjs';
import { activitySvg } from './activity.mjs';

const profile = await readJson('data/profile.json');
const existing = await readJson('data/projects.json');
const previousInventory = await readJson('data/inventory.json');
const username = profile.username;
const excluded = new Set(profile.excludedRepositories.map(name => name.toLowerCase()));
const api = (process.env.GITHUB_API_URL || 'https://api.github.com').replace(/\/$/, '');
const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': `${username}-portfolio-refresh`,
};
if (process.env.GH_TOKEN) {
  if (api !== 'https://api.github.com') throw new Error('Authenticated public refresh requires the official GitHub API.');
  headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
}

/** Read a GitHub API resource, with bounded time and explicit missing-release handling. */
async function github(path, allowMissing = false) {
  const response = await fetch(`${api}${path}`, { headers, signal: AbortSignal.timeout(20000) });
  if (response.status === 404 && allowMissing) return null;
  if (!response.ok) {
    const remaining = response.headers.get('x-ratelimit-remaining');
    throw new Error(`GitHub API ${response.status} for ${path}${remaining === '0' ? ' (rate limit exhausted)' : ''}`);
  }
  return response.json();
}

/** Collect the complete public owner inventory, checking pagination against the account count. */
async function discover() {
  const account = await github(`/users/${encodeURIComponent(username)}`);
  const all = [];
  const ids = new Set();
  for (let page = 1; ; page += 1) {
    const repositories = await github(`/users/${encodeURIComponent(username)}/repos?type=owner&sort=full_name&direction=asc&per_page=100&page=${page}`);
    if (!Array.isArray(repositories)) throw new Error('Unexpected repository response.');
    for (const repository of repositories) {
      if (repository.private !== false || repository.owner?.login?.toLowerCase() !== username.toLowerCase() ||
          !isOwnedRepository(repository.html_url, username) || repository.visibility === 'internal') {
        throw new Error('Non-public or unrelated repository returned by the public discovery endpoint.');
      }
      if (!Number.isSafeInteger(repository.stargazers_count) || repository.stargazers_count < 0) {
        throw new Error(`Invalid public star count for ${repository.name}.`);
      }
      if (ids.has(repository.id)) throw new Error('Pagination returned a duplicate repository. Retry the refresh.');
      ids.add(repository.id);
      all.push(repository);
    }
    if (repositories.length < 100) break;
  }
  if (account.public_repos !== all.length) {
    throw new Error(`Repository inventory changed during discovery (expected ${account.public_repos}, received ${all.length}). Retry the refresh.`);
  }
  return all
    .filter(repository => !excluded.has(repository.name.toLowerCase()))
    .map(repository => ({
      id: repositoryId(repository.name),
      name: repository.name,
      repo: repository.html_url,
      description: repository.description,
      language: repository.language,
      topics: [...(repository.topics || [])].sort(),
      defaultBranch: repository.default_branch,
      createdAt: repository.created_at,
      // The profile repository contains this generated inventory. Its own bot commits
      // must not create another apparent activity change on the next refresh.
      pushedAt: repository.name.toLowerCase() === username.toLowerCase()
        ? previousInventory.find(item => item.name.toLowerCase() === username.toLowerCase())?.pushedAt || repository.pushed_at
        : repository.pushed_at,
      archived: repository.archived,
      fork: repository.fork,
      stars: repository.stargazers_count,
      hasPages: repository.has_pages,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Fetch the most recent public, non-prerelease GitHub release for a curated repository. */
async function latestRelease(repository) {
  const release = await github(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(repository.name)}/releases/latest`, true);
  if (!release) return null;
  if (release.draft || release.prerelease || !release.tag_name || !release.html_url || !release.published_at) {
    throw new Error(`Unexpected stable release payload for ${repository.name}.`);
  }
  const url = new URL(release.html_url);
  if (url.origin !== 'https://github.com' || !url.pathname.toLowerCase().startsWith(`/${username.toLowerCase()}/${repository.name.toLowerCase()}/releases/tag/`)) {
    throw new Error(`Unexpected release URL for ${repository.name}.`);
  }
  const assets = (release.assets || []).filter(asset => asset.state === 'uploaded').map(asset => {
    const download = new URL(asset.browser_download_url);
    if (download.origin !== 'https://github.com' || !download.pathname.toLowerCase().startsWith(`/${username.toLowerCase()}/${repository.name.toLowerCase()}/releases/download/`) || !asset.name) {
      throw new Error(`Unexpected download URL for ${repository.name}.`);
    }
    return { name: asset.name, url: asset.browser_download_url };
  }).sort((a, b) => a.name.localeCompare(b.name));
  return { tag: release.tag_name, name: release.name || release.tag_name, url: release.html_url, publishedAt: release.published_at, assets };
}

/** Apply verified public metadata while retaining manually curated editorial content. */
async function refreshProjects(inventory) {
  const publicRepos = new Map(inventory.map(repository => [repository.repo.toLowerCase(), repository]));
  const eligible = existing.filter(project => publicRepos.has(project.repo.toLowerCase()) && !publicRepos.get(project.repo.toLowerCase()).fork);
  const ids = new Set(eligible.map(project => project.id));
  const updated = [];
  for (const project of eligible) {
    const repository = publicRepos.get(project.repo.toLowerCase());
    updated.push({
      ...project,
      repo: repository.repo,
      language: repository.language,
      createdAt: repository.createdAt,
      pushedAt: repository.pushedAt,
      stars: repository.stars,
      latestRelease: await latestRelease(repository),
      related: project.related.filter(id => ids.has(id)),
    });
  }
  if (eligible.length !== existing.length) {
    console.log(`Omitted ${existing.length - eligible.length} curated project(s) that are excluded, forked, or no longer in the public inventory.`);
  }
  return updated;
}

/** Stage every refreshed file before replacing the previous snapshot. */
async function writeSnapshot(inventory, projects) {
  const generatedDirectory = resolve(root, 'assets/generated');
  await mkdir(generatedDirectory, { recursive: true });
  const files = [
    [resolve(root, 'data/inventory.json'), `${JSON.stringify(inventory, null, 2)}\n`],
    [resolve(root, 'data/projects.json'), `${JSON.stringify(projects, null, 2)}\n`],
    [resolve(generatedDirectory, 'activity.svg'), activitySvg(projects)],
  ];
  const staged = files.map(([path, content]) => [path, `${path}.${process.pid}.tmp`, content]);
  try {
    for (const [, temp, content] of staged) await writeFile(temp, content, { flag: 'wx' });
    for (const [path, temp] of staged) await rename(temp, path);
  } finally {
    await Promise.all(staged.map(([, temp]) => rm(temp, { force: true })));
  }
}

const inventory = await discover();
const projects = await refreshProjects(inventory);
await writeSnapshot(inventory, projects);
console.log(`Refreshed ${inventory.length} public repositories and ${projects.length} curated projects.`);
