import { mkdir, cp, writeFile, readFile, rm, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { root, distDirectory, readJson, escapeMarkup } from './paths.mjs';
import { socialLinks } from '../website/views.js';

const profile = await readJson('data/profile.json');
const projects = await readJson('data/projects.json');
const baseUrl = new URL(profile.siteUrl);

/** Resolve a deployed project, asset, or index path against the configured Pages URL. */
function siteUrl(path = '') {
  return new URL(path, baseUrl).href;
}

const mainPattern = /(<main\b[^>]*\bid="main-content"[^>]*>)[\s\S]*?(<\/main>)/;

/** Choose the prepared sharing image, falling back to the profile's social preview. */
async function sharingImage(id) {
  const path = `assets/social/${id}.png`;
  try {
    await access(resolve(root, path));
    return siteUrl(path);
  } catch {
    return siteUrl('assets/social/profile.png');
  }
}

/** Apply absolute share metadata and a canonical address to a generated page. */
function pageMetadata(template, title, description, url, image) {
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeMarkup(title)}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/, `<meta name="description" content="${escapeMarkup(description)}">`)
    .replace(/<meta\s+property="og:[^"]+"[^>]*>\s*/g, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/g, '')
    .replace(/<head>/, `<head>
  <link rel="canonical" href="${escapeMarkup(url)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeMarkup(title)}">
  <meta property="og:description" content="${escapeMarkup(description)}">
  <meta property="og:url" content="${escapeMarkup(url)}">
  <meta property="og:image" content="${escapeMarkup(image)}">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="640">`);
}

/** Render a useful initial homepage before the interactive catalogue loads. */
async function buildHomePage(template) {
  const selected = projects.filter(project => project.selection === 'featured');
  const content = `<section class="container project-fallback">
      <h1>${escapeMarkup(profile.tagline)}</h1>
      <p>${escapeMarkup(profile.introduction)}</p>
      <h2>Selected projects</h2>
      <ul>${selected.map(project => `<li><a href="projects/${project.id}/">${escapeMarkup(project.name)}</a> · ${escapeMarkup(project.summary)}</li>`).join('')}</ul>
      <p><a href="https://github.com/${escapeMarkup(profile.username)}">Explore all public repositories on GitHub</a></p>
    </section>`;
  const updated = pageMetadata(template, `${profile.name} · ${profile.role}`, profile.introduction, siteUrl(), await sharingImage('profile'))
    .replace(mainPattern, (_match, opening, closing) => `${opening.replace('aria-busy="true"', 'aria-busy="false"')}\n${content}\n${closing}`);
  await writeFile(resolve(distDirectory, 'index.html'), updated);
}

/** Generate crawlable project detail pages that the website can progressively enhance. */
async function buildProjectPages() {
  const template = (await readFile(resolve(root, 'website/index.html'), 'utf8'))
    .replace(/(<nav\b[^>]*\bid="footer-social-links"[^>]*>)[\s\S]*?(<\/nav>)/, (_match, opening, closing) => `${opening}${socialLinks(profile.links)}${closing}`);
  if (!mainPattern.test(template)) throw new Error('The website must provide a main element with id="main-content".');
  await buildHomePage(template);
  for (const project of projects) {
    const path = `projects/${project.id}/`;
    const image = project.screenshot || project.artwork;
    const description = project.summary;
    const content = `<section class="container project-fallback">
      <p><a href="./#projects">All projects</a></p>
      <h1>${escapeMarkup(project.name)}</h1>
      <p>${escapeMarkup(description)}</p>
      ${image ? `<img src="${escapeMarkup(image)}" alt="${escapeMarkup(project.screenshotCaption || `${project.name} project artwork`)}" width="1000">` : ''}
      <p>${escapeMarkup(project.description)}</p>
      <h2>Technical highlights</h2>
      <ul>${project.highlights.map(highlight => `<li>${escapeMarkup(highlight)}</li>`).join('')}</ul>
      <p><a href="${escapeMarkup(project.repo)}">Explore repository on GitHub</a>${project.latestRelease ? ` · <a href="${escapeMarkup(project.latestRelease.url)}">Latest public release</a>` : ''}${project.demo ? ` · <a href="${escapeMarkup(project.demo)}">Open demonstration</a>` : ''}</p>
    </section>`;
    const html = pageMetadata(template, `${project.name} | ${profile.name}`, description, siteUrl(path), await sharingImage(project.id))
      .replace(/<head>/, '<head>\n  <base href="../../">')
      .replace(/<body\b/, `<body data-initial-route="project/${project.id}"`)
      .replace(/href="#main-content"/g, `href="${path}#main-content"`)
      .replace(mainPattern, (_match, opening, closing) => `${opening.replace('aria-busy="true"', 'aria-busy="false"')}\n${content}\n${closing}`);
    const directory = resolve(distDirectory, path);
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'index.html'), html);
  }
}

/** Write a public release RSS feed and sitemap without third-party services. */
async function buildDiscoveryFiles() {
  const released = projects.filter(project => project.latestRelease)
    .toSorted((a, b) => b.latestRelease.publishedAt.localeCompare(a.latestRelease.publishedAt));
  const items = released.map(project => {
    const release = project.latestRelease;
    return `    <item>
      <title>${escapeMarkup(project.name)} ${escapeMarkup(release.tag)}</title>
      <link>${escapeMarkup(release.url)}</link>
      <guid isPermaLink="true">${escapeMarkup(release.url)}</guid>
      <description>${escapeMarkup(`${project.name}: ${release.name}. ${project.summary}`)}</description>
      <pubDate>${new Date(release.publishedAt).toUTCString()}</pubDate>
    </item>`;
  }).join('\n');
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeMarkup(profile.name)} · Public software releases</title>
    <link>${escapeMarkup(siteUrl())}</link>
    <description>Latest stable public GitHub releases from the curated software collection.</description>
    <atom:link href="${escapeMarkup(siteUrl('feed.xml'))}" rel="self" type="application/rss+xml"/>
${released.length ? `    <lastBuildDate>${new Date(released[0].latestRelease.publishedAt).toUTCString()}</lastBuildDate>\n` : ''}${items}
  </channel>
</rss>\n`;
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${escapeMarkup(siteUrl())}</loc></url>
${projects.map(project => `  <url><loc>${escapeMarkup(siteUrl(`projects/${project.id}/`))}</loc></url>`).join('\n')}
</urlset>\n`;
  await writeFile(resolve(distDirectory, 'feed.xml'), feed);
  await writeFile(resolve(distDirectory, 'sitemap.xml'), sitemap);
  await writeFile(resolve(distDirectory, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl('sitemap.xml')}\n`);
}

await rm(distDirectory, { recursive: true, force: true });
await mkdir(distDirectory, { recursive: true });
await cp(resolve(root, 'website'), distDirectory, { recursive: true });
await cp(resolve(root, 'assets'), resolve(distDirectory, 'assets'), { recursive: true });
await cp(resolve(root, 'data'), resolve(distDirectory, 'data'), { recursive: true });
await writeFile(resolve(distDirectory, '.nojekyll'), '');
await buildProjectPages();
await buildDiscoveryFiles();
console.log(`Built static Pages portfolio with ${projects.length} project detail pages, release feed and sitemap in dist/.`);
