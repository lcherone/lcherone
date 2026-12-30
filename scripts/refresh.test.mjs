import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, cp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { root, readJson } from './paths.mjs';

const execute = promisify(execFile);

/** Exercise the refresh against a local public API fixture and isolated snapshots. */
test('refresh is public-only, preserves curation, and commits no artificial activity changes', async () => {
  const directory = await mkdtemp(resolve(tmpdir(), 'portfolio-refresh-'));
  const profile = await readJson('data/profile.json');
  const inventory = await readJson('data/inventory.json');
  const projects = await readJson('data/projects.json');
  const target = projects.find(project => project.selection === 'featured');
  const repo = inventory.find(item => item.repo === target.repo);
  const self = inventory.find(item => item.name.toLowerCase() === profile.username.toLowerCase());
  const updatedDate = '2027-01-01T00:00:00Z';
  const state = { failReleases: false, returnPrivate: false, invalidStars: false, selfDate: updatedDate, pages: [] };
  const upstream = inventory.map((item, index) => ({
    id: index + 1, name: item.name, html_url: item.repo, description: item.description,
    language: item.language, topics: item.topics, default_branch: item.defaultBranch,
    created_at: item.createdAt, pushed_at: item.id === repo.id ? updatedDate : item.pushedAt,
    archived: item.archived, fork: item.fork, has_pages: item.hasPages, private: false,
    stargazers_count: item.id === repo.id ? (item.stars ?? 0) + 1 : (item.stars ?? 0),
    visibility: 'public', owner: { login: profile.username },
  }));
  const releaseByName = new Map(projects.map(item => [item.repo.split('/').pop(), item.latestRelease]));

  const server = createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    let payload;
    let status = 200;
    if (url.pathname === `/users/${profile.username}`) {
      payload = { public_repos: upstream.length };
    } else if (url.pathname === `/users/${profile.username}/repos`) {
      const page = Number(url.searchParams.get('page'));
      state.pages.push(page);
      payload = upstream.slice((page - 1) * 100, page * 100).map(item => ({
        ...item,
        pushed_at: item.name === self?.name ? state.selfDate : item.pushed_at,
        private: state.returnPrivate && item.name === repo.name,
        stargazers_count: state.invalidStars && item.name === repo.name ? -1 : item.stargazers_count,
      }));
    } else if (url.pathname.endsWith('/releases/latest')) {
      const name = decodeURIComponent(url.pathname.split('/')[3]);
      const release = releaseByName.get(name);
      if (state.failReleases) {
        status = 503;
        payload = {};
      } else if (!release) {
        status = 404;
        payload = {};
      } else {
        payload = { tag_name: release.tag, name: release.name, html_url: release.url, published_at: release.publishedAt, draft: false, prerelease: false, assets: (release.assets || []).map(asset => ({ name: asset.name, browser_download_url: asset.url, state: 'uploaded' })) };
      }
    } else {
      status = 404;
      payload = {};
    }
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(payload));
  });
  try {
    await new Promise((resolveReady, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolveReady);
    });
    await mkdir(resolve(directory, 'scripts'));
    await cp(resolve(root, 'data'), resolve(directory, 'data'), { recursive: true });
    for (const file of ['refresh.mjs', 'paths.mjs', 'activity.mjs']) {
      await cp(resolve(root, 'scripts', file), resolve(directory, 'scripts', file));
    }
    const env = { ...process.env, GH_TOKEN: '', GITHUB_API_URL: `http://127.0.0.1:${server.address().port}` };
    const refresh = () => execute(process.execPath, [resolve(directory, 'scripts/refresh.mjs')], { env, timeout: 30000 });
    const files = ['data/projects.json', 'data/inventory.json', 'assets/generated/activity.svg'];
    const snapshot = () => Promise.all(files.map(file => readFile(resolve(directory, file), 'utf8')));

    await refresh();
    assert.deepEqual(state.pages, Array.from({ length: Math.floor(inventory.length / 100) + 1 }, (_, index) => index + 1));
    const first = await snapshot();
    const refreshed = JSON.parse(first[0]).find(item => item.id === target.id);
    assert.equal(refreshed.pushedAt, updatedDate);
    assert.equal(refreshed.stars, (target.stars ?? 0) + 1);
    assert.equal(JSON.parse(first[1]).find(item => item.id === repo.id).stars, refreshed.stars);
    assert.deepEqual({ ...refreshed, pushedAt: target.pushedAt, stars: target.stars }, { ...target, stars: target.stars });
    if (self) assert.equal(JSON.parse(first[1]).find(item => item.id === self.id).pushedAt, self.pushedAt);

    state.selfDate = '2027-01-02T00:00:00Z';
    await refresh();
    assert.deepEqual(await snapshot(), first, 'Unchanged public metadata should be byte-identical.');

    state.failReleases = true;
    await assert.rejects(refresh(), /GitHub API 503/);
    assert.deepEqual(await snapshot(), first, 'Failed API checks must not replace snapshots.');
    state.failReleases = false;
    state.returnPrivate = true;
    await assert.rejects(refresh(), /Non-public or unrelated repository/);
    assert.deepEqual(await snapshot(), first, 'A private repository must not enter the snapshot.');
    state.returnPrivate = false;
    state.invalidStars = true;
    await assert.rejects(refresh(), /Invalid public star count/);
    assert.deepEqual(await snapshot(), first, 'Invalid star metadata must not replace snapshots.');
    state.invalidStars = false;

    await writeFile(resolve(directory, 'data/profile.json'), JSON.stringify({ ...profile, excludedRepositories: [repo.name] }));
    await refresh();
    const excludedSnapshot = await snapshot();
    const remaining = JSON.parse(excludedSnapshot[0]);
    assert.ok(!remaining.some(item => item.id === target.id));
    assert.ok(!remaining.some(item => item.related.includes(target.id)));
    assert.ok(!JSON.parse(excludedSnapshot[1]).some(item => item.id === repo.id));
  } finally {
    await new Promise(resolveClosed => server.close(resolveClosed));
    await rm(directory, { recursive: true, force: true });
  }
});
