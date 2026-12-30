import { escapeMarkup } from './paths.mjs';

/** Generate a stable, theme-neutral activity summary from curated repository dates. */
export function activitySvg(projects) {
  const recent = projects
    .filter(project => !['archived', 'older'].includes(project.status.toLowerCase()) && project.pushedAt)
    .toSorted((a, b) => b.pushedAt.localeCompare(a.pushedAt) || a.id.localeCompare(b.id))
    .slice(0, 3);
  const height = 75 + 58 * recent.length;
  const titles = recent.map(project => `${project.name}, updated ${project.pushedAt.slice(0, 10)}`).join('; ');
  const rows = recent.map((project, index) => {
    const y = 60 + 58 * index;
    return `    <g transform="translate(0 ${y})">
      <path d="M28 36H772" stroke="#d5dce6"/>
      <circle cx="40" cy="8" r="5" fill="#2458d7"/>
      <text x="60" y="17" fill="#111318" font-size="32" font-weight="650">${escapeMarkup(project.name)}</text>
      <text x="765" y="17" fill="#526071" font-size="26" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" text-anchor="end">${escapeMarkup(project.pushedAt.slice(0, 10))}</text>
    </g>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Recently updated public projects</title>
  <desc id="desc">${escapeMarkup(titles || 'No recent public project dates available.')}</desc>
  <rect width="800" height="${height}" rx="14" fill="#f3f6fa"/>
  <rect x="1" y="1" width="798" height="${height - 2}" rx="13" fill="none" stroke="#d5dce6" stroke-width="2"/>
  <g font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif">
    <text x="30" y="37" font-size="22" font-weight="650" fill="#2458d7">Project</text>
    <text x="765" y="37" font-size="22" font-weight="650" fill="#2458d7" text-anchor="end">Last push</text>
${rows}
  </g>
</svg>\n`;
}
