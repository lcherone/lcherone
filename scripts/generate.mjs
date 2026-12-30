import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { root, readJson } from './paths.mjs';
import { activitySvg } from './activity.mjs';

const projects = await readJson('data/projects.json');
const directory = resolve(root, 'assets/generated');
await mkdir(directory, { recursive: true });
await writeFile(resolve(directory, 'activity.svg'), activitySvg(projects));
console.log('Generated repository activity artwork.');
