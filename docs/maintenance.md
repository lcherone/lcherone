# Portfolio maintenance

The profile and project-level GitHub Pages site share a collection of hand-curated project descriptions, public repository metadata and local artwork. The site uses standard HTML, CSS and JavaScript. Node.js 22 or later is needed for the build and refresh commands, with no third-party packages to install.

## Preview and build

```sh
npm run generate
npm run build
npm run preview
```

Open `http://127.0.0.1:4173/`. The build validates local asset references and public metadata, then assembles the site in `dist/`, including project detail pages, a release RSS feed, sitemap and robots file. Generated site files are ignored by Git. The site uses relative URLs, so the same build works under GitHub Pages' `/lcherone/` path.

## Curate the collection

- `data/profile.json` defines the personal introduction, technology interests, external links, deployment address and excluded repository names.
- `data/projects.json` is the editorial catalogue. Add a researched public, non-fork repository from the inventory, give it a stable lowercase ID, and document its purpose, motivation, technologies, category, platform, status, distinct features and technical highlights. Link the public evidence. Use an actual screenshot or labelled concept artwork, and record the asset path relative to the repository.
- Set `selection` to `featured` for flagship projects, `lab` for experiments, or `collection` for the wider catalogue. Update the corresponding manually curated profile card in `README.md` when changing the featured set. Related entries use project IDs.
- For a repository you wish to exclude from the next public catalogue snapshot, add its actual GitHub repository name to `excludedRepositories`, run the refresh, and remove any manually curated profile card or associated artwork links. The refresh omits it from both the inventory and curated project output. Historical published versions are outside the refresh's scope.
- Update artwork using [the brand guide](brand.md). Keep screenshots genuine, and identify concept illustrations as such. The generated recent-activity panel is maintained with `npm run generate`.

## Refresh public information

```sh
npm run refresh
npm run build
```

The refresh queries the public user endpoint through every page of repositories, verifies the reported repository count, records verified GitHub star counts, and retrieves each curated project's current stable release. The homepage totals stars across non-fork public repositories only; individual counts appear on project cards, project pages and the repository inventory. It accepts an optional `GH_TOKEN` environment variable for GitHub's authenticated rate limit. The GitHub Actions workflow supplies its built-in repository-scoped token, so no additional secret is required. A local request without a token is subject to GitHub's lower anonymous request limit.

The refresh preserves editorial descriptions, branding, screenshots, relationship selections and project categorisation. Newly discovered repositories enter the inventory for review. Curated entries absent from the verified public inventory are omitted, as are entries on the exclusion list. The `pushedAt` value for the profile repository itself is held at the initial snapshot to avoid a bot commit creating another apparent metadata change on every subsequent refresh.

Data generation succeeds before replacing the snapshot. An incomplete inventory, rate limit or failed public release request aborts the refresh. The committed data remains usable for builds when GitHub is unavailable. The release feed contains the latest verified stable release for each curated project with a public release.

Run `npm run validate` for local catalogue and artwork validation and `npm test` for the isolated public refresh checks. `npm run check:links` checks the external public repository, release, evidence and profile links. Use `npm run check:links -- --include-site` once the new portfolio is live. Restricted responses require manual verification.

## Deploy with GitHub Pages

This repository is intended to publish at `https://lcherone.github.io/lcherone/`. On the initial research date, the personal root, this project address and a public `lcherone.github.io` repository were unavailable, and Pages was disabled on `lcherone/lcherone`. The existing `cherone.co.uk` site is independent.

After approving and publishing the repository changes, open the repository's **Settings → Pages** and select **GitHub Actions** under the build and deployment source. Run the **Portfolio** workflow from the default branch to publish `dist/`. The environment should allow deployment from the default branch. No additional repository or custom domain is needed. See [GitHub's Pages configuration guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

The workflow validates every push and pull request targeting `master`. It refreshes public metadata twice weekly and can be run manually with or without refresh. When refreshed data changes, a bot commits only the two catalogue snapshots and generated activity panel. It builds the resulting revision in the same run, since bot pushes do not trigger a second workflow. A failed refresh leaves the last successful site available. Publishing steps are skipped until Pages is enabled and never run from a pull request. The twice-weekly run also reports external link check failures independently of publishing.
