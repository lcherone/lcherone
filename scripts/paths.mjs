import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const dataDirectory = resolve(root, 'data');
export const distDirectory = resolve(root, 'dist');

/** Read a JSON file relative to the repository. */
export async function readJson(path) {
  return JSON.parse(await readFile(resolve(root, path), 'utf8'));
}

/** Return an escaped string safe to insert into HTML or XML text and attributes. */
export function escapeMarkup(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

/** Return the stable identifier for a public repository name. */
export function repositoryId(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Return true when a link is a public GitHub repository owned by this profile. */
export function isOwnedRepository(url, username) {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split('/').filter(Boolean);
    return parsed.protocol === 'https:' && parsed.hostname === 'github.com' &&
      parts.length === 2 && parts[0].toLowerCase() === username.toLowerCase() &&
      /^[A-Za-z0-9_.-]+$/.test(parts[1]) && !parsed.search && !parsed.hash && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}
