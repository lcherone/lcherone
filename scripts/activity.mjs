import { escapeMarkup } from './paths.mjs';

/** Generate a stable, theme-neutral activity summary from curated repository dates. */
export function activitySvg(projects) {
  const recent = projects
    .filter(project => !['archived', 'older'].includes(project.status.toLowerCase()) && project.pushedAt)
    .toSorted((a, b) => b.pushedAt.localeCompare(a.pushedAt) || a.id.localeCompare(b.id))
    .slice(0, 3);
  const height = 36 + 32 * recent.length;
  const titles = recent.map(project => `${project.name}, updated ${project.pushedAt.slice(0, 10)}`).join('; ');
  const rows = recent.map((project, index) => {
    const y = 28 + 32 * index;
    return `    <g transform="translate(0 ${y})">
      <path d="M16 0H424" stroke="#d5dce6"/>
      <circle cx="20" cy="16" r="3" fill="#2458d7"/>
      <text x="32" y="21" fill="#111318" font-size="16" font-weight="600">${escapeMarkup(project.name)}</text>
      <text x="424" y="21" fill="#526071" font-size="14" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" text-anchor="end">${escapeMarkup(project.pushedAt.slice(0, 10))}</text>
    </g>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Recently updated public projects</title>
  <desc id="desc">${escapeMarkup(titles || 'No recent public project dates available.')}</desc>
  <rect width="440" height="${height}" rx="8" fill="#f3f6fa"/>
  <rect x="0.5" y="0.5" width="439" height="${height - 1}" rx="7.5" fill="none" stroke="#d5dce6"/>
  <g font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif">
    <text x="16" y="18" font-size="13" font-weight="650" fill="#2458d7">Project</text>
    <text x="424" y="18" font-size="13" font-weight="650" fill="#2458d7" text-anchor="end">Last push</text>
${rows}
  </g>
</svg>\n`;
}
