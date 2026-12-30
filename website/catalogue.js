/** Escape catalogue content before placing it in HTML. */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

/** Allow only HTTPS archive/evidence and project links. */
export function externalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? escapeHtml(url.href) : '';
  } catch (error) {
    return '';
  }
}

/** Resolve artwork only from the published local assets directory. */
export function localAsset(value) {
  return typeof value === 'string' && /^assets\/[\w./-]+$/u.test(value) && !value.includes('..') ? escapeHtml(value) : '';
}

/** Format a public GitHub date without implying anything about private activity. */
export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('en-GB', options) : 'Not available';
}

/** Provide a machine-readable local navigation address for a project. */
export function projectUrl(project) {
  return `projects/${encodeURIComponent(project.id)}/`;
}

/** Request a static JSON snapshot without needing a live application backend. */
async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return response.json();
}

/** Load the catalogue, with an optional full-inventory snapshot and profile content. */
export async function loadCatalogue() {
  const [projects, inventory, profile] = await Promise.all([
    fetchJson('data/projects.json'),
    fetchJson('data/inventory.json').catch(() => []),
    fetchJson('data/profile.json').catch(() => ({}))
  ]);
  if (!Array.isArray(projects) || !projects.length) throw new Error('The curated project catalogue is empty.');
  return { projects, inventory: Array.isArray(inventory) ? inventory : [], profile: profile ?? {} };
}

/** Return distinct, alphabetically sorted labels for filter options. */
export function distinct(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

/** Sort entries by their most recent public push. */
export function byActivity(a, b) {
  return String(b.pushedAt ?? '').localeCompare(String(a.pushedAt ?? '')) || a.name.localeCompare(b.name);
}

/** Sort known public GitHub star counts first, using public activity to break ties. */
export function byStars(a, b) {
  return (b.stars ?? -1) - (a.stars ?? -1) || byActivity(a, b);
}

/** Filter curated entries by indexed fields and the user's search terms. */
export function filterProjects(projects, filters) {
  const terms = filters.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const now = Date.now();
  const cutoff = filters.activity === 'year' ? 365 : 90;
  return projects.filter(project => {
    const searchable = [project.name, project.category, project.summary, project.description, ...(project.technologies ?? []), ...(project.platforms ?? [])].join(' ').toLowerCase();
    const elapsedDays = (now - Date.parse(project.pushedAt)) / 86400000;
    return terms.every(term => searchable.includes(term)) &&
      (!filters.category || project.category === filters.category) &&
      (!filters.technology || project.technologies?.includes(filters.technology)) &&
      (!filters.platform || project.platforms?.includes(filters.platform)) &&
      (!filters.status || project.status === filters.status) &&
      (!filters.activity || (filters.activity === 'older' ? elapsedDays > 365 : elapsedDays <= cutoff));
  }).sort(filters.sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : filters.sort === 'stars' ? byStars : byActivity);
}

/** Return the complete public inventory entries that are not curated projects. */
export function otherRepositories(projects, inventory) {
  const ids = new Set(projects.map(project => project.id));
  const repoUrls = new Set(projects.map(project => project.repo.toLowerCase()));
  return inventory.filter(repo => !ids.has(repo.id) && !repoUrls.has(repo.repo.toLowerCase()));
}

/** Calculate the number of curated projects associated with each technology. */
export function technologyCounts(projects) {
  const counts = new Map();
  projects.forEach(project => new Set(project.technologies ?? []).forEach(technology => counts.set(technology, (counts.get(technology) ?? 0) + 1)));
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
