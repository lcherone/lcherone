import { loadCatalogue, filterProjects, byActivity, byStars } from './catalogue.js';
import {
  homeView, projectsView, projectResults, repositoryView, repositoryResults,
  detailView, labView, timelineView, aboutView, releasesView, notFoundView, constellationResults
} from './views.js';

const main = document.getElementById('main-content');
const navigation = document.getElementById('navigation');
const menuButton = document.getElementById('menu-toggle');
const themeButton = document.getElementById('theme-toggle');
const mediaTheme = window.matchMedia('(prefers-color-scheme: dark)');
const defaultFilters = Object.freeze({ query: '', category: '', technology: '', status: '', platform: '', activity: '', sort: 'recent' });
let filters = { ...defaultFilters };
let catalogue;
let activeRoute = '';

/** Restore a visitor's own filter preferences for navigation back from project details. */
function restoreFilters() {
  try {
    const stored = JSON.parse(sessionStorage.getItem('lc-filters') || '{}');
    filters = Object.fromEntries(Object.keys(defaultFilters).map(key => [key, typeof stored[key] === 'string' ? stored[key] : defaultFilters[key]]));
  } catch (error) {
    filters = { ...defaultFilters };
  }
}

/** Save filters for the current browsing session. */
function saveFilters() {
  try {
    sessionStorage.setItem('lc-filters', JSON.stringify(filters));
  } catch (error) {
    // Filtering still works when session storage has been disabled.
  }
}

/** Determine the currently effective colour mode. */
function effectiveTheme() {
  return document.documentElement.dataset.theme || (mediaTheme.matches ? 'dark' : 'light');
}

/** Keep the theme control and documented image variants in sync. */
function applyTheme() {
  const theme = effectiveTheme();
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  themeButton.querySelector('.theme-label').textContent = theme === 'dark' ? 'Light' : 'Dark';
  themeButton.dataset.current = theme;
  document.querySelectorAll('[data-light-src][data-dark-src]').forEach(img => {
    img.src = theme === 'dark' ? img.dataset.darkSrc : img.dataset.lightSrc;
  });
}

/** Toggle the visitor-controlled theme and remember it when storage is available. */
function toggleTheme() {
  const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('lc-theme', next);
  } catch (error) {
    // The selected theme still applies for the current page.
  }
  applyTheme();
}

/** Close the compact navigation when the visitor leaves it or follows a link. */
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('open');
}

/** Resolve hash routes, with an injected route on static project detail pages. */
function readRoute() {
  const fragment = location.hash.slice(1);
  if (fragment === 'main-content') return activeRoute || document.body.dataset.initialRoute || 'home';
  if (fragment) return fragment;
  return document.body.dataset.initialRoute || 'home';
}

/** Focus the first content heading after direct user navigation. */
function focusPage() {
  const heading = main.querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

/** Update the curated project results and its screen-reader status. */
function updateProjectResults() {
  const results = filterProjects(catalogue.projects, filters);
  document.getElementById('project-results').innerHTML = projectResults(results);
  document.getElementById('project-count').textContent = `${results.length} of ${catalogue.projects.length} projects`;
}

/** Read the project filter form without rebuilding its controls. */
function readProjectFilters(form) {
  const values = new FormData(form);
  filters = Object.fromEntries(Object.keys(defaultFilters).map(key => [key, String(values.get(key) ?? defaultFilters[key])]));
  saveFilters();
  updateProjectResults();
}

/** Attach the search and clear-filter actions for the project index. */
function setupProjectFilters() {
  const form = document.getElementById('project-filters');
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', () => readProjectFilters(form));
  form.addEventListener('change', () => readProjectFilters(form));
  document.getElementById('clear-filters').addEventListener('click', () => {
    filters = { ...defaultFilters };
    for (const [name, value] of Object.entries(filters)) form.elements[name].value = value;
    saveFilters();
    updateProjectResults();
    form.elements.query.focus();
  });
  // Discard stale selections if the repository snapshot changed between visits.
  readProjectFilters(form);
}

/** Filter the metadata-only inventory by text, primary language and repository type. */
function updateRepositoryResults(form) {
  const values = new FormData(form);
  const query = String(values.get('query') || '').toLowerCase().trim();
  const language = values.get('language');
  const ownership = values.get('ownership');
  const results = catalogue.inventory.filter(repo => {
    const searchable = [repo.name, repo.description, repo.language, ...(repo.topics || [])].join(' ').toLowerCase();
    return searchable.includes(query) && (!language || repo.language === language) && (!ownership || (ownership === 'fork' ? repo.fork : !repo.fork));
  }).sort(values.get('sort') === 'stars' ? byStars : byActivity);
  document.getElementById('repository-results').innerHTML = repositoryResults(catalogue.projects, results);
  document.getElementById('repository-count').textContent = `${results.length} of ${catalogue.inventory.length} repositories`;
}

/** Attach the controls for the complete repository inventory. */
function setupRepositoryFilters() {
  const form = document.getElementById('repository-filters');
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', () => updateRepositoryResults(form));
  form.addEventListener('change', () => updateRepositoryResults(form));
  updateRepositoryResults(form);
}

/** Activate category buttons to reveal the corresponding project constellation nodes. */
function setupConstellation() {
  const nodes = [...document.querySelectorAll('[data-map-category]')];
  nodes.forEach(node => node.addEventListener('click', () => {
    nodes.forEach(other => other.setAttribute('aria-pressed', String(node === other)));
    document.getElementById('map-projects').innerHTML = constellationResults(catalogue.projects, node.dataset.mapCategory);
  }));
}

/** Link discovery to a real curated experiment rather than a fabricated demo. */
function setupDiscovery() {
  const button = document.getElementById('discover-project');
  if (!button) return;
  const experiments = catalogue.projects.filter(project => project.selection === 'lab');
  if (!experiments.length) {
    button.hidden = true;
    return;
  }
  button.addEventListener('click', () => {
    const chosen = experiments[Math.floor(Math.random() * experiments.length)];
    location.hash = `project/${encodeURIComponent(chosen.id)}`;
  });
}

/** Render a route and connect the corresponding accessible interaction controls. */
function renderRoute({ moveFocus = false } = {}) {
  const route = readRoute();
  if (route === activeRoute && moveFocus) return;
  activeRoute = route;
  let title = 'Software developer';
  let view;
  const sections = {
    home: () => homeView(catalogue),
    projects: () => projectsView(catalogue, filters),
    repositories: () => repositoryView(catalogue),
    lab: () => labView(catalogue),
    timeline: () => timelineView(catalogue),
    about: () => aboutView(catalogue),
    releases: () => releasesView(catalogue)
  };
  if (route.startsWith('project/')) {
    let id;
    try { id = decodeURIComponent(route.slice('project/'.length)); } catch (error) { id = ''; }
    const project = catalogue.projects.find(candidate => candidate.id === id);
    title = project?.name || 'Project not found';
    view = project ? detailView(project, catalogue.projects, effectiveTheme()) : notFoundView();
  } else if (Object.hasOwn(sections, route)) {
    title = route === 'home' ? 'Software developer' : route === 'lab' ? 'The Lab' : `${route[0].toUpperCase()}${route.slice(1)}`;
    view = sections[route]();
  } else {
    title = 'Page not found';
    view = notFoundView();
  }
  main.innerHTML = view;
  main.removeAttribute('aria-busy');
  document.title = route === 'home' ? 'Lawrence Cherone · Software developer' : `${title} · Lawrence Cherone`;
  navigation.querySelectorAll('a').forEach(link => {
    const page = link.getAttribute('href').slice(1);
    if (page === route || (page === 'projects' && (route.startsWith('project/') || route === 'repositories'))) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (route === 'projects') setupProjectFilters();
  if (route === 'repositories') setupRepositoryFilters();
  if (route === 'lab') setupDiscovery();
  setupConstellation();
  closeMenu();
  applyTheme();
  if (moveFocus) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    focusPage();
  }
}

/** Load the local snapshots and display a recovery link if they are unavailable. */
async function start() {
  applyTheme();
  restoreFilters();
  try {
    catalogue = await loadCatalogue();
    renderRoute();
  } catch (error) {
    console.error('Portfolio catalogue could not be loaded.', error);
    main.removeAttribute('aria-busy');
    if (document.body.dataset.initialRoute && main.querySelector('h1')) return;
    main.innerHTML = `<section class="container loading-state"><h1>Lawrence Cherone</h1><p>The project catalogue could not be loaded. My public software projects are also available directly on GitHub.</p><a class="primary-button" href="https://github.com/lcherone?tab=repositories">Explore repositories <span aria-hidden="true">↗</span></a></section>`;
  }
}

themeButton.addEventListener('click', toggleTheme);
mediaTheme.addEventListener('change', applyTheme);
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
window.addEventListener('hashchange', () => {
  if (catalogue) renderRoute({ moveFocus: true });
});
start();
