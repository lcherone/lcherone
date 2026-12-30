import {
  escapeHtml as h, externalUrl, localAsset, formatDate, projectUrl,
  distinct, byActivity, otherRepositories, technologyCounts
} from './catalogue.js';

/** Render a decorative icon with consistent sizing and inherited colour. */
function icon(name) {
  return `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="icons.svg#${h(name)}"></use></svg>`;
}

/** Render a verified public GitHub star count when present in the snapshot. */
function stars(project) {
  if (!Number.isSafeInteger(project.stars) || project.stars < 0) return '';
  const label = `${project.stars.toLocaleString('en-GB')} GitHub ${project.stars === 1 ? 'star' : 'stars'}`;
  return `<span class="star-count" role="img" aria-label="${label}" title="${label}" data-stars="${project.stars}">${icon('star')}${project.stars.toLocaleString('en-GB')}</span>`;
}

/** Render the profile's public social destinations with icons and visible labels. */
export function socialLinks(links = []) {
  return links.map(link => {
    const url = externalUrl(link.url);
    return url ? `<a class="social-link" href="${url}">${icon(link.icon || 'globe')}<span>${h(link.label)}</span>${icon('arrow')}</a>` : '';
  }).join('');
}

/** Present community totals and public profile links from the verified snapshot. */
function communityStrip(inventory, profile) {
  const original = inventory.filter(repo => !repo.fork);
  const complete = original.length && original.every(repo => Number.isSafeInteger(repo.stars) && repo.stars >= 0);
  const total = complete ? original.reduce((sum, repo) => sum + repo.stars, 0) : null;
  const starredRepositories = externalUrl(`https://github.com/${encodeURIComponent(profile.username || 'lcherone')}?tab=repositories&sort=stargazers`);
  return `<section class="container community-strip" aria-label="GitHub community and social links">
    <div class="community-metrics">
      ${total !== null ? `<a class="community-metric" href="${starredRepositories}">${icon('star')}<div><strong>${total.toLocaleString('en-GB')}</strong><span>GitHub stars on original repos</span></div>${icon('arrow')}</a>` : ''}
      ${inventory.length ? `<a class="community-metric" href="#repositories">${icon('repo')}<div><strong>${inventory.length.toLocaleString('en-GB')}</strong><span>Public repositories</span></div>${icon('arrow')}</a>` : ''}
    </div>
    <div class="community-social"><h2>Find me elsewhere</h2><nav class="social-links" aria-label="Social profiles">${socialLinks(profile.links)}</nav></div>
  </section>`;
}

/** Render a labelled external link only when its URL is valid. */
function externalLink(url, label, className = '') {
  const link = externalUrl(url);
  return link ? `<a href="${link}"${className ? ` class="${className}"` : ''}>${h(label)}<span class="external-arrow" aria-hidden="true">↗</span></a>` : '';
}

/** Render the technologies stated in a project's catalogue entry. */
function technologies(values = [], limit = Infinity) {
  return `<ul class="technology-list" aria-label="Technologies">${values.slice(0, limit).map(value => `<li>${h(value)}</li>`).join('')}</ul>`;
}

/** Render project artwork or its real screenshot with an appropriate text alternative. */
function artwork(project, options = {}) {
  const graphic = localAsset(project.artwork);
  const screenshot = localAsset(project.screenshot || project.screenshotLight);
  const image = graphic || screenshot;
  if (!image) return '';
  const alt = graphic ? (project.artworkAlt || `${project.name} project artwork`) : (project.screenshotAlt || `${project.name} documented application screenshot`);
  return `<div class="project-art"><img src="${image}" alt="${h(alt)}" ${options.eager ? '' : 'loading="lazy"'} decoding="async"></div>`;
}

/** Render a single navigable card for a curated project. */
export function projectCard(project, options = {}) {
  const image = artwork(project, options);
  return `<article class="project-card${options.lead ? ' lead-card' : ''}${image ? ' has-art' : ' text-card'}">
    <a class="project-card-link" href="${projectUrl(project)}">
      ${image}
      <div class="project-card-copy">
        <div class="card-meta"><span>${h(project.category)}</span><span>${h(project.status)}</span>${stars(project)}</div>
        <div class="card-title"><h3>${h(project.name)}</h3><span class="card-arrow" aria-hidden="true">↗</span></div>
        <p>${h(project.summary)}</p>
        ${technologies(project.technologies, options.lead ? 5 : 3)}
      </div>
    </a>
  </article>`;
}

/** Format a collection of projects with a consistent list structure. */
function miniProjects(projects) {
  if (!projects.length) return '<p class="empty-note">No projects in this category.</p>';
  return `<ul class="mini-projects">${projects.map(project => `<li><a href="${projectUrl(project)}"><span><strong>${h(project.name)}</strong><small>${h(project.summary)}</small></span><span class="row-arrow" aria-hidden="true">↗</span></a></li>`).join('')}</ul>`;
}

/** Show the catalogue's public push dates for the most recently active projects. */
function activityRows(projects, count = 5) {
  return `<ul class="activity-list">${[...projects].sort(byActivity).slice(0, count).map(project => `<li><a href="${projectUrl(project)}"><div><strong>${h(project.name)}</strong><span>${h(project.category)}</span></div><time datetime="${h(project.pushedAt)}">${formatDate(project.pushedAt)}</time><span class="row-arrow" aria-hidden="true">↗</span></a></li>`).join('')}</ul>`;
}

/** Render the shared page heading for secondary routes. */
function pageHeading(title, description, extraClass = '') {
  return `<div class="container page-heading ${extraClass}"><h1>${h(title)}</h1><p>${h(description)}</p></div>`;
}

/** Render category membership as a browsable, accessible project constellation. */
function constellation(projects) {
  const categories = distinct(projects.map(project => project.category));
  const chosen = [...categories].sort((a, b) => projects.filter(project => project.category === b).length - projects.filter(project => project.category === a).length || a.localeCompare(b))[0] ?? '';
  return `<section class="constellation-section section-space" aria-labelledby="constellation-heading">
    <div class="container">
      <div class="section-heading"><div><h2 id="constellation-heading">The software constellation</h2><p>Explore connections between my interests through the projects they belong to.</p></div><a class="text-link" href="#projects">Open project index <span aria-hidden="true">↗</span></a></div>
      <div class="constellation">
        <div class="constellation-map" aria-label="Project categories">
          <div class="map-hub"><img src="assets/brand/monogram.svg" alt="Lawrence Cherone" width="68" height="68"><span>${projects.length} curated projects</span></div>
          <div class="category-nodes" style="--node-count:${categories.length}">${categories.map(category => `<button type="button" class="map-node" data-map-category="${h(category)}" aria-pressed="${category === chosen}" aria-controls="map-projects"><span class="node-dot" aria-hidden="true"></span><span>${h(category)}</span><strong>${projects.filter(project => project.category === category).length}</strong></button>`).join('')}</div>
        </div>
        <div class="constellation-results" id="map-projects">${constellationResults(projects, chosen)}</div>
      </div>
    </div>
  </section>`;
}

/** Display nodes in the chosen category as ordinary project links. */
export function constellationResults(projects, category) {
  return `<h3>${h(category)}</h3>${miniProjects(projects.filter(project => project.category === category))}`;
}

/** Render the home page as a portfolio introduction, showcase and evidence-based activity index. */
export function homeView({ projects, inventory, profile }) {
  const featured = projects.filter(project => project.selection === 'featured');
  const labFeature = projects.find(project => project.id === 'pip') || projects.find(project => project.selection === 'lab');
  const introduction = Array.isArray(profile.introduction) ? profile.introduction.join(' ') : profile.introduction;
  return `<section class="container home-hero" aria-labelledby="hero-title">
    <div class="hero-copy">
      <h1 id="hero-title">${h(profile.tagline || 'I build things I want to use.')}</h1>
      <p>${h(introduction || "I'm a software developer, problem solver and naturally curious builder.")}</p>
      <div class="hero-actions"><a class="primary-button" href="#projects">Explore projects <span aria-hidden="true">↗</span></a><a class="secondary-button" href="#lab">Visit the Lab <span aria-hidden="true">→</span></a></div>
      <div class="hero-location"><span class="location-dot" aria-hidden="true"></span>${h(profile.location || 'United Kingdom')}<span class="meta-divider" aria-hidden="true"></span>${h(profile.role || 'Software developer')}</div>
    </div>
    <div class="hero-visual" aria-label="Original LC geometric monogram and circuit illustration" role="img">
      <div class="hero-grid" aria-hidden="true"></div><div class="hero-orbit orbit-one" aria-hidden="true"></div><div class="hero-orbit orbit-two" aria-hidden="true"></div>
      <div class="hero-circuit circuit-one" aria-hidden="true"></div><div class="hero-circuit circuit-two" aria-hidden="true"></div><div class="hero-circuit circuit-three" aria-hidden="true"></div>
      <div class="hero-emblem"><img src="assets/brand/monogram.svg" alt="" width="176" height="176"></div>
      <div class="visual-caption" aria-hidden="true"><span>LC</span><span>@${h(profile.username || 'lcherone')}</span></div>
    </div>
  </section>
  ${communityStrip(inventory, profile)}
  <section class="container section-space featured-section" aria-labelledby="featured-heading">
    <div class="section-heading"><div><h2 id="featured-heading">Selected projects</h2><p>My current software collection, from native development workspaces to practical tools and experiments.</p></div><a class="text-link" href="#projects">All projects <span aria-hidden="true">↗</span></a></div>
    <div class="featured-grid">${featured.map((project, index) => projectCard(project, { lead: index === 0, eager: index === 0 })).join('')}</div>
  </section>
  <section class="container section-space activity-section" aria-labelledby="activity-heading"><div class="activity-intro"><h2 id="activity-heading">Recently active</h2><p>The latest public repository pushes, drawn from GitHub. Follow a project to explore its code and documentation.</p><a class="text-link" href="#timeline">View the development timeline <span aria-hidden="true">↗</span></a></div><div>${activityRows(projects)}</div></section>
  ${constellation(projects)}
  <section class="container section-space explore-section"><div><h2>Beyond the workbench</h2><p>The Lab is where I collect unusual ideas, technical investigations and projects built to see whether something could work.</p><a class="secondary-button" href="#lab">Explore experiments <span aria-hidden="true">→</span></a></div>${labFeature ? projectCard(labFeature) : ""}</section>`;
}

/** Render a semantically labelled select populated from catalogue values. */
function selectField(name, label, options, selected) {
  const tuples = options.map(option => Array.isArray(option) ? option : [option, option]);
  return `<label class="filter-field"><span>${h(label)}</span><select name="${h(name)}">${tuples.map(([value, text]) => `<option value="${h(value)}"${value === selected ? ' selected' : ''}>${h(text)}</option>`).join('')}</select></label>`;
}

/** Render the curated project directory and its search controls. */
export function projectsView({ projects, inventory }, filters) {
  const others = otherRepositories(projects, inventory);
  return `${pageHeading('Projects', 'A curated collection of the software I’ve built. Search by name, purpose or technology, or narrow the collection by category, platform and development status.')}
  <section class="container directory-section" aria-label="Project directory">
    <form id="project-filters" class="filters" role="search" aria-label="Filter projects">
      <div class="search-field"><label for="project-search">Search projects</label><input type="search" id="project-search" name="query" placeholder="Name, technology or idea…" value="${h(filters.query)}" autocomplete="off"></div>
      <div class="filter-grid">
        ${selectField('category', 'Category', [['', 'All categories'], ...distinct(projects.map(project => project.category))], filters.category)}
        ${selectField('technology', 'Technology', [['', 'All technologies'], ...distinct(projects.flatMap(project => project.technologies ?? []))], filters.technology)}
        ${selectField('status', 'Status', [['', 'All statuses'], ...distinct(projects.map(project => project.status))], filters.status)}
        ${selectField('platform', 'Platform', [['', 'All platforms'], ...distinct(projects.flatMap(project => project.platforms ?? []))], filters.platform)}
        ${selectField('activity', 'Public activity', [['', 'Any date'], ['quarter', 'Last 90 days'], ['year', 'Last year'], ['older', 'Over a year ago']], filters.activity)}
        ${selectField('sort', 'Sort by', [['recent', 'Most recent push'], ['stars', 'Most GitHub stars'], ['name', 'Project name']], filters.sort)}
      </div>
      <button class="text-button" id="clear-filters" type="button">Clear filters</button>
    </form>
    <div class="results-heading"><h2>Project collection</h2><p id="project-count" role="status" aria-live="polite"></p></div>
    <div id="project-results" class="directory-grid"></div>
    ${others.length ? `<aside class="inventory-callout"><div><h2>Explore the complete repository inventory</h2><p>There are ${others.length} further public repositories in the discovery snapshot, including older work and upstream forks.</p></div><a class="secondary-button" href="#repositories">Browse repositories <span aria-hidden="true">↗</span></a></aside>` : ''}
  </section>`;
}

/** Render the results list without replacing focused filter controls. */
export function projectResults(projects) {
  if (!projects.length) return '<div class="empty-state"><h3>No matching projects</h3><p>Try a different search term or clear one of the filters.</p></div>';
  return projects.map(project => projectCard(project)).join('');
}

/** Render the complete repository metadata directory without promoting uncurated entries. */
export function repositoryView({ inventory, projects }) {
  const languages = distinct(inventory.map(repo => repo.language));
  return `${pageHeading('Repository inventory', 'The complete public GitHub discovery snapshot. Metadata-only entries appear alongside curated projects, and upstream forks are identified.')}
  <section class="container directory-section">
    <a href="#projects" class="back-link">← Back to curated projects</a>
    <form id="repository-filters" class="filters" role="search" aria-label="Filter repositories">
      <div class="search-field"><label for="repository-search">Search repositories</label><input type="search" id="repository-search" name="query" placeholder="Repository name or description…" autocomplete="off"></div>
      <div class="inventory-filter-grid">${selectField('language', 'Primary language', [['', 'All languages'], ...languages], '')}${selectField('ownership', 'Repository type', [['', 'All repositories'], ['own', 'Non-fork repositories'], ['fork', 'Upstream forks']], '')}${selectField('sort', 'Sort by', [['recent', 'Most recent push'], ['stars', 'Most GitHub stars']], 'recent')}</div>
    </form>
    <div class="results-heading"><h2>Public repositories</h2><p id="repository-count" role="status"></p></div><ul class="repository-list" id="repository-results"></ul>
    <p class="small-note">GitHub's primary language is shown where available. Curated entries link to a project detail page.</p>
  </section>`;
}

/** Render the filtered repository inventory with ordinary links to either project details or GitHub. */
export function repositoryResults(projects, inventory) {
  const curated = new Map(projects.map(project => [project.repo.toLowerCase(), project]));
  if (!inventory.length) return '<li class="empty-state"><h3>No matching repositories</h3><p>Try a different search or language.</p></li>';
  return inventory.map(repo => {
    const project = curated.get(repo.repo.toLowerCase());
    const link = project ? projectUrl(project) : externalUrl(repo.repo);
    return `<li><a href="${link}"><div><strong>${h(repo.name)}</strong><p>${h(repo.description || 'No public description provided.')}</p></div><div class="repository-meta">${stars(repo)}<span>${h(repo.language || 'Unspecified')}</span><span>${repo.fork ? 'Fork' : repo.archived ? 'Archived' : 'Non-fork'}</span><time datetime="${h(repo.pushedAt)}">${formatDate(repo.pushedAt)}</time></div><span class="row-arrow" aria-hidden="true">↗</span></a></li>`;
  }).join('');
}

/** Render the actual screenshot, choosing the documented theme variant when available. */
function screenshot(project, theme) {
  const light = localAsset(project.screenshotLight || project.screenshot);
  const dark = localAsset(project.screenshotDark || project.screenshot);
  const selected = (theme === 'dark' ? dark : light) || light || dark;
  if (!selected || selected === localAsset(project.artwork)) return '';
  return `<figure class="detail-screenshot"><img src="${selected}"${light && dark ? ` data-light-src="${light}" data-dark-src="${dark}"` : ''} alt="${h(project.screenshotAlt || `${project.name} public project documentation visual`)}" loading="lazy" decoding="async"><figcaption>${h(project.screenshotCaption || 'From the public project documentation.')}</figcaption></figure>`;
}

/** Render a list of verified project details only when evidence-backed content is present. */
function detailList(title, values) {
  if (!values?.length) return '';
  return `<section class="detail-section"><h2>${h(title)}</h2><ul class="detail-points">${values.map(value => `<li>${h(value)}</li>`).join('')}</ul></section>`;
}

/** Render a project release and its optional downloadable files. */
function releaseLinks(release) {
  if (!release) return '<p class="muted">No public release recorded in the current catalogue.</p>';
  const assets = Array.isArray(release.assets) ? release.assets : [];
  return `<div class="release-summary"><div><strong>${h(release.name || release.tag)}</strong><p>${h(release.tag)} · ${formatDate(release.publishedAt)}</p></div>${externalLink(release.url, 'View release', 'text-link')}</div>${assets.length ? `<ul class="download-links">${assets.map(asset => `<li>${externalLink(asset.url || asset.browserDownloadUrl || asset.browser_download_url, asset.name || 'Download')}</li>`).join('')}</ul>` : ''}`;
}

/** Render a complete project dossier, including related projects and public source links. */
export function detailView(project, projects, theme) {
  const relatedIds = new Set(project.related ?? []);
  const related = projects.filter(candidate => relatedIds.has(candidate.id));
  const visual = artwork(project, { eager: true });
  const architecture = Array.isArray(project.architecture) ? project.architecture.join(' ') : project.architecture;
  return `<section class="container detail-header">
    <a class="back-link" href="#projects">← Back to projects</a>
    <div class="detail-hero ${visual ? '' : 'detail-no-art'}"><div class="detail-heading"><div class="detail-meta"><span>${h(project.category)}</span><span>${h(project.status)}</span>${stars(project)}</div><h1>${h(project.name)}</h1><p class="detail-summary">${h(project.summary)}</p><div class="hero-actions"><a class="primary-button" href="${externalUrl(project.repo)}">${icon('github')}View repository ${icon('arrow')}</a>${project.demo ? externalLink(project.demo, 'Open live demo', 'secondary-button') : ''}</div></div>${visual}</div>
  </section>
  <div class="container detail-layout"><div class="detail-main">
    <section class="detail-section"><h2>About this project</h2><p>${h(project.description || project.summary)}</p>${project.motivation ? `<h3>Why it exists</h3><p>${h(project.motivation)}</p>` : ''}</section>
    ${screenshot(project, theme)}
    ${detailList('What it does', project.features)}
    ${detailList('Technical highlights', project.highlights)}
    ${architecture ? `<section class="detail-section"><h2>Architecture</h2><p>${h(architecture)}</p></section>` : ''}
    ${project.demonstration ? `<section class="detail-section"><h2>Demonstration notes</h2><p>${h(project.demonstration)}</p>${project.demo ? externalLink(project.demo, 'Open demonstration', 'text-link') : ''}</section>` : ''}
    <section class="detail-section"><h2>Releases and downloads</h2>${releaseLinks(project.latestRelease)}</section>
    ${project.evidence?.length ? `<section class="detail-section evidence-section"><h2>Sources and documentation</h2><ul>${project.evidence.map((source, index) => `<li>${externalLink(typeof source === 'string' ? source : source.url, typeof source === 'string' ? evidenceLabel(source, index) : (source.label || evidenceLabel(source.url, index)))}</li>`).join('')}</ul></section>` : ''}
  </div><aside class="detail-aside" aria-label="Project facts">
    <div class="fact-panel"><h2>Project facts</h2><dl><div><dt>Category</dt><dd>${h(project.category)}</dd></div><div><dt>Status</dt><dd>${h(project.status)}</dd></div><div><dt>Created on GitHub</dt><dd>${formatDate(project.createdAt)}</dd></div><div><dt>Last public push</dt><dd>${formatDate(project.pushedAt)}</dd></div>${project.platforms?.length ? `<div><dt>Platforms</dt><dd>${h(project.platforms.join(' · '))}</dd></div>` : ''}</dl><h3>Technology fingerprint</h3>${technologies(project.technologies)}${project.language ? `<p class="small-note">GitHub primary language: ${h(project.language)}</p>` : ''}<div class="fact-links">${externalLink(project.repo, 'GitHub repository')}${externalLink(`${project.repo}/releases`, 'Release history')}${project.demo ? externalLink(project.demo, 'Live demonstration') : ''}</div></div>
    ${related.length ? `<div class="related-panel"><h2>Related projects</h2>${miniProjects(related)}</div>` : ''}
  </aside></div>`;
}

/** Turn public documentation paths into compact source labels. */
function evidenceLabel(value, index) {
  try {
    const url = new URL(value);
    const pieces = url.pathname.split('/').filter(Boolean);
    if (url.hostname === 'github.com') {
      if (pieces.length <= 2) return 'Repository overview';
      if (pieces.includes('releases')) return 'Public releases';
      if (pieces.includes('blob') || pieces.includes('tree')) return decodeURIComponent(pieces.at(-1)).replace(/[-_]/g, ' ');
    }
    if (url.hostname === 'api.github.com') return `GitHub metadata ${index + 1}`;
    return url.hostname + (pieces.length ? `/${pieces.at(-1)}` : '');
  } catch (error) {
    return `Source ${index + 1}`;
  }
}

/** Render the experimental portfolio section and a discovery action. */
export function labView({ projects }) {
  const lab = projects.filter(project => project.selection === 'lab');
  const entries = lab.length ? lab : projects.filter(project => project.status === 'Experimental');
  return `<section class="lab-hero"><div class="container lab-intro"><div><h1>The Lab</h1><p>Experiments, prototypes and unconventional ideas from across my software projects. A space for exploring how things work, and what else they could become.</p><button class="primary-button" id="discover-project" type="button">Discover an experiment <span aria-hidden="true">↗</span></button></div><div class="lab-graphic" aria-hidden="true"><div class="lab-ring ring-one"></div><div class="lab-ring ring-two"></div><div class="lab-ring ring-three"></div><img src="assets/brand/monogram.svg" alt="" width="104" height="104"></div></div></section>
  <section class="container section-space" aria-labelledby="lab-project-heading"><div class="section-heading"><div><h2 id="lab-project-heading">Experiments to explore</h2><p>Selected work whose originality, unusual approach or technical challenges make it interesting.</p></div></div><div class="directory-grid">${entries.map(project => projectCard(project)).join('')}</div></section>`;
}

/** Render a chronological record of when curated public repositories were created. */
export function timelineView({ projects, inventory }) {
  const grouped = new Map();
  [...projects].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).forEach(project => {
    const year = project.createdAt?.slice(0, 4) || 'Date unknown';
    if (!grouped.has(year)) grouped.set(year, []);
    grouped.get(year).push(project);
  });
  const originalRepos = inventory.filter(repo => !repo.fork);
  return `${pageHeading('Development timeline', 'A chronology based on public GitHub repository creation dates and last pushes, covering selected projects across my evolving technical interests.')}
  <section class="container timeline-section" aria-label="Development timeline">
    ${[...grouped.entries()].map(([year, entries]) => `<div class="timeline-year"><div class="timeline-year-label"><h2>${h(year)}</h2>${originalRepos.length ? `<span>${originalRepos.filter(repo => repo.createdAt?.startsWith(year)).length} non-fork repositories created</span>` : ''}</div><div class="timeline-items">${entries.map(project => `<article class="timeline-item"><time datetime="${h(project.createdAt)}">${formatDate(project.createdAt, { day: 'numeric', month: 'short' })}</time><div><h3><a href="${projectUrl(project)}">${h(project.name)} <span aria-hidden="true">↗</span></a></h3><p>${h(project.summary)}</p><span class="small-note">Last public push ${formatDate(project.pushedAt)}</span></div></article>`).join('')}</div></div>`).join('')}
    <p class="small-note">Repository creation dates document public GitHub history. Earlier work or private development may predate these records.</p>
  </section>`;
}

/** Render a technology count chart with visible labels and accessible exact values. */
function technologyChart(projects) {
  const counts = technologyCounts(projects).slice(0, 10);
  const max = counts[0]?.[1] || 1;
  return `<ol class="technology-chart">${counts.map(([technology, count]) => `<li><div><strong>${h(technology)}</strong><span>${count} ${count === 1 ? 'project' : 'projects'}</span></div><div class="chart-track" aria-hidden="true"><span style="--bar-width:${100 * count / max}%"></span></div></li>`).join('')}</ol>`;
}

/** Render the personal identity, technology ecosystem and evidence-counted project interests. */
export function aboutView({ projects, profile }) {
  const about = Array.isArray(profile.about) ? profile.about : [profile.about || profile.introduction || "I'm a software developer, problem solver and naturally curious builder."];
  const technologyGroups = profile.technologyGroups || [
    { title: 'Web engineering', technologies: ['PHP', 'JavaScript', 'HTML', 'CSS', 'SCSS', 'Twig', 'MySQL'] },
    { title: 'Native applications', technologies: ['Swift', 'Rust', 'macOS'] },
    { title: 'Developer tooling', technologies: ['TypeScript', 'Git', 'Bash', 'Composer'] },
    { title: 'Intelligent systems and automation', technologies: ['AI integrations', 'Local-first applications', 'Automation'] }
  ];
  return `<section class="container about-intro"><div><h1>About me</h1><div class="about-copy">${about.map(paragraph => `<p>${h(paragraph)}</p>`).join('')}</div><nav class="about-links social-links" aria-label="Social profiles">${socialLinks(profile.links)}</nav></div><div class="about-identity"><img src="assets/hero-light.svg" data-light-src="assets/hero-light.svg" data-dark-src="assets/hero-dark.svg" alt="Lawrence Cherone, software developer, United Kingdom"></div></section>
  <section class="container section-space about-technologies"><div><h2>My technology ecosystem</h2><p>My day-to-day background spans web development, with personal projects across native applications, developer tooling and automation.</p><div class="technology-groups">${technologyGroups.map(group => `<section><h3>${h(group.title)}</h3><p>${h(group.technologies.join(' · '))}</p></section>`).join('')}</div></div><div class="chart-panel"><h2>Languages and tools in use</h2><p>Frequency across the curated portfolio, based on its documented technology labels.</p>${technologyChart(projects)}</div></section>
  ${constellation(projects)}`;
}

/** Render latest public release entries as a browsable software catalogue. */
export function releasesView({ projects }) {
  const released = projects.filter(project => project.latestRelease).sort((a, b) => String(b.latestRelease.publishedAt).localeCompare(String(a.latestRelease.publishedAt)));
  return `${pageHeading('Release centre', 'The latest recorded public release for each curated project. Explore release notes and available downloads on GitHub.')}
  <section class="container release-section"><div class="section-heading"><div><h2>Public releases</h2><p>${released.length} ${released.length === 1 ? 'project' : 'projects'} with recorded releases.</p></div><a class="text-link" href="feed.xml">Release feed <span aria-hidden="true">↗</span></a></div>
  ${released.length ? `<div class="release-list">${released.map(project => `<article class="release-card"><div class="release-project"><span class="small-note">${h(project.category)}</span><h3><a href="${projectUrl(project)}">${h(project.name)}</a></h3><p>${h(project.summary)}</p></div>${releaseLinks(project.latestRelease)}</article>`).join('')}</div>` : '<div class="empty-state"><h3>No releases recorded</h3><p>Explore each project’s repository for its current development state.</p></div>'}
  </section>`;
}

/** Render a helpful destination for invalid public project URLs. */
export function notFoundView() {
  return `<section class="container loading-state"><h1>Project not found</h1><p>This entry isn’t in the current curated portfolio. Explore the project index or public repository inventory.</p><div class="hero-actions"><a class="primary-button" href="#projects">Projects</a><a class="secondary-button" href="#repositories">Repository inventory</a></div></section>`;
}
