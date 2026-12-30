# Portfolio discovery and editorial selection

Public repository research snapshot, 30 December 2026. The source account is [lcherone](https://github.com/lcherone), identified from the profile repository remote. The catalogue records public evidence only, and the portfolio uses the supplied United Kingdom location.

## Discovery coverage

| Collection | Count | Source |
| --- | ---: | --- |
| Public repositories | 100 | Paginated public [owner repository API](https://api.github.com/users/lcherone/repos?type=owner&per_page=100&page=1) and [next page](https://api.github.com/users/lcherone/repos?type=owner&per_page=100&page=2) |
| Repositories that are not forks | 71 | Public repository metadata, including this profile repository |
| Forks | 29 | Public repository metadata, retained as metadata-only entries |
| Curated projects | 27 | Repository README, targeted manifests/source files, documentation, screenshots and release pages |
| Flagship projects | 4 | Blueprint, Trace, DropBoxMate and CTL2 |
| Lab projects | 10 | Selected prototypes, playful experiments and historical engineering explorations |
| Curated projects with a public stable release | 7 | GitHub's `/releases/latest` destinations and release-page publication timestamps |

The complete [inventory](../data/inventory.json) records repository name, description, primary language, topic tags, creation and last-push dates, archival and fork status, default branch and Pages configuration. This is a catalogue of public repository metadata, including forks, empty repositories and historical experiments. Fork designations distinguish upstream work, and the curated catalogue uses verified owned repositories.

The [curated project file](../data/projects.json) captures the purpose, motivation, category, technologies, platform, development status, features, technical highlights, architecture, established identity, public screenshots, latest stable release, demonstration opportunities, related projects and repository-specific evidence links. Where a project has no unambiguous stable GitHub release destination, `latestRelease` is null. Source builds, npm distributions, Composer packages and GitHub releases have different publication mechanisms. A null release means that the stable GitHub release endpoint supplied no confirmed result.

I fetched 37 README candidates directly, inspected available documentation, selected source files and manifests from the public default branches, and followed public screenshot and release references. Research used public source files and documentation. GitHub publication timestamps are preserved as returned, and the timeline describes public repository creation and last pushes. Current deployment and runtime compatibility of older projects have not been independently established. The public GitHub REST quota was exhausted during investigation, so public raw file URLs, release-page redirects and their publication timestamps supplied the remaining evidence without depending on authentication or accessing private data.

## What the work has in common

Four recurring interests emerge from the actual projects.

| Interest | Evidence |
| --- | --- |
| Make complicated development work understandable | [Trace](https://github.com/lcherone/CodeTrace) makes source evidence and relationship uncertainty inspectable. [Scout](https://github.com/lcherone/Scout) resolves development questions into context and ordered actions. [Page Notes](https://github.com/lcherone/Page-Notes) freezes visual feedback evidence. [Blueprint](https://github.com/lcherone/BluePrint) brings those creative and implementation decisions into a local workspace. |
| Prefer concrete, reviewable contracts | [CTL2](https://github.com/lcherone/ctl2) defines a canonical, reversible task format. [Mesh Observatory](https://github.com/lcherone/mesh-json-network) separates payload handling from broker metadata. [HarvestTime Companion](https://github.com/lcherone/harvest-time-companion) turns collected context into user-reviewable suggestions. |
| Give system tools a usable interface | [LXD-UI](https://github.com/lcherone/LXD-UI), [Snappi](https://github.com/lcherone/Snappi), [DropBoxMate](https://github.com/lcherone/DropBoxMate) and [Codex Quota](https://github.com/lcherone/CodexQuota) use desktop interfaces to make otherwise technical workflows approachable. The underlying platform evolves from Electron and Vue to native Mac applications and Rust services. |
| Experiment with software for its own sake | [Pip](https://github.com/lcherone/Pip) combines window geometry, procedural character animation and optional assistance. [Cloud Developer](https://github.com/lcherone/cloud-developer) explored building a PHP application through the application itself in 2017. [Sharp Test](https://github.com/lcherone/sharp-test) explored visual image-resize behaviour, and small PHP/networking prototypes predate later distributed systems work. |

These editorial relationships reflect shared themes. An explicitly documented dependency between projects is [Node Petname's](https://github.com/lcherone/node-petname) port from [PHP Petname](https://github.com/lcherone/php-petname).

## Why these flagship projects

The selection favours distinct engineering problems and visual proof, independent of star counts. It also includes unusual small projects and earlier work alongside recent systems.

| Project | Reason to feature | Public proof |
| --- | --- | --- |
| Blueprint | The most cohesive example of the creative workflow interest: a native workspace with visual planning, workbook, design comparison and development approvals. | [Fieldnote product example](https://github.com/lcherone/BluePrint/blob/main/README.md), [native package manifest](https://github.com/lcherone/BluePrint/blob/main/Package.swift), [user guide](https://github.com/lcherone/BluePrint/blob/main/docs/getting-started.md) |
| Trace | An evidence-backed treatment of code archaeology across PHP, Composer and revision history, with a genuinely visual graph. | [Scope and confidence model](https://github.com/lcherone/CodeTrace/blob/master/README.md), [companion package](https://github.com/lcherone/CodeTrace/blob/master/packages/companion/package.json) |
| DropBoxMate | A practical released desktop application, with explicit file policies, verified archives and a native interface backed by a Rust storage service. | [Documented storage policies](https://github.com/lcherone/DropBoxMate/blob/main/README.md), [Rust service dependencies](https://github.com/lcherone/DropBoxMate/blob/main/Cargo.toml), [latest release](https://github.com/lcherone/DropBoxMate/releases/latest) |
| CTL2 | A deliberately narrow technical invention whose deterministic structured-data contract contrasts with the visual flagship applications. Visitors can experiment with it immediately. | [Codec guarantees](https://github.com/lcherone/ctl2/blob/main/README.md), [public package entry point](https://github.com/lcherone/ctl2/blob/main/src/index.ts), [interactive playground](https://lcherone.github.io/ctl2/) |

The remaining selection adds animation (Pip), native test exploration (Verifact), visual annotation (Page Notes), context orchestration (Scout), encrypted network exploration (Mesh Observatory), local automation (HarvestTime Companion), quota visualisation (Codex Quota), older Linux desktop tools, reusable libraries, web programming and networking experiments. The independent catalogue makes those projects discoverable without asking every visitor to read 100 repository entries.

### Evaluation rubric

Each curated record includes an editorial assessment from 1 to 3 for portfolio selection based on available public evidence. A score of 1 indicates focused, limited or lightly evidenced capability, 2 indicates a clearly documented contribution, and 3 indicates strong potential or evidence.

- `originality` measures how specifically the project combines ideas or addresses a distinctive problem. Ports and wrappers can score lower while remaining useful.
- `technicalCraft` measures evidence from architecture, implementation boundaries, documentation, verification approaches or packaging. The assessment covers the public material inspected.
- `practicalUsefulness` measures the usefulness of the documented functionality in its intended environment. Historical compatibility remains unverified.
- `visualPotential` measures how readily the work can be communicated through genuine captures, product graphics or a demonstration.
- `creativity` measures unusual combinations, exploratory techniques and the strength of the underlying concept.
- `engineeringComplexity` measures the breadth and difficulty of the engineering problem evidenced by the implementation.
- `recurringInterest` measures alignment with themes repeatedly evident in Lawrence's projects. Personal significance ultimately requires Lawrence's judgement.
- `capabilityDiversity` measures contribution to the breadth of the portfolio.

Scores are deliberately not combined into a ranking. The strongest visual projects sit alongside smaller libraries with tangible engineering value, and the lab gives creative work a specific place. Selection remains curated when metadata changes.

### Status definitions

- **Active** describes recent publicly evidenced implementation or stable release work.
- **Experimental** means the project explicitly presents itself as a prototype or exploratory development effort. Some such repositories have recent activity too.
- **Older** identifies earlier public work without recent development evidence in this snapshot. It can still demonstrate a useful idea or engineering capability.
- **Archived** records the repository's explicit archival state.

## Visual evidence and asset stewardship

The existing application identities are useful evidence of each project's personality. The portfolio uses a consistent LC visual frame and project-specific accents rather than replacing application marks without review.

| Capture retained locally | Source | Context |
| --- | --- | --- |
| `assets/portfolio/blueprint.webp` | [Fieldnote designs](https://github.com/lcherone/BluePrint/blob/main/docs/screenshots/fieldnote-workspace-designs-final-20261223.jpg) | Real Blueprint workspace using a representative example project |
| `assets/portfolio/trace-light.webp`, `trace-dark.webp` | [Light](https://github.com/lcherone/CodeTrace/blob/master/docs/assets/readme/trace-overview-light.png), [dark](https://github.com/lcherone/CodeTrace/blob/master/docs/assets/readme/trace-overview-dark.png) | Fixture-backed code relationship graph |
| `assets/portfolio/dropboxmate.webp` | [Managed storage](https://github.com/lcherone/DropBoxMate/blob/main/docs/assets/screenshots/managed-storage.webp) | Cropped genuine capture with sample storage entries |
| `assets/portfolio/codexquota.webp` | [Sample overview](https://github.com/lcherone/CodexQuota/blob/main/docs/assets/screenshots/overview-light.png) | Offline sample-data application view |
| `assets/portfolio/page-notes.webp` | [Annotation editor](https://github.com/lcherone/Page-Notes/blob/master/design/page-notes-panel-implementation.png) | Local demonstration fixture for checkout button alignment |
| `assets/portfolio/scout.webp` | [Resolved plan](https://github.com/lcherone/Scout/blob/master/docs/images/scout-result.jpg) | Synthetic example data explicitly labelled in the application |
| `assets/portfolio/mesh-json-network.webp` | [Mesh test dashboard](https://github.com/lcherone/mesh-json-network/blob/main/docs/assets/screenshots/mesh-observatory-dashboard.png) | Public six-node local test network capture |

Historical screenshots hosted on external image services are documented as opportunities in individual catalogue records. The original Cloud Developer recording URL returned 404 during link verification and was removed from the catalogue. Available historical screenshots remain linked as provenance for older software. Pip's original illustration and CTL2's encoding diagram are labelled artwork. The stable release records include verified uploaded download links for the DropBoxMate Apple silicon disk image and the LXD-UI Linux AppImage. The directly linked [CTL2 playground](https://lcherone.github.io/ctl2/) is an existing working browser demonstration. Other demonstration opportunities in the catalogue are documented local workflows or potential future work, clearly distinguished from a deployed live demo.

## Personal site and Pages discovery

The root address [lcherone.github.io](https://lcherone.github.io/) and [profile repository Pages path](https://lcherone.github.io/lcherone/) returned HTTP 404 on 30 December 2026. There is no `lcherone.github.io` repository in the public owner inventory, and the profile repository reports `hasPages: false`. The [existing personal website](https://cherone.co.uk/) responded successfully, and the established [CTL2 project Pages deployment](https://lcherone.github.io/ctl2/) also responded successfully. They remain independent destinations. Preparing this repository for project-level Pages deployment avoids creating a remote repository or modifying the domain or existing demonstrations.

## Prioritised wider GitHub improvements

Verified public account settings at discovery time: the profile biography is blank, the profile's website field points to Stack Overflow, and the six pinned repositories are DropBoxMate, Blueprint, CTL2, LXD-UI, LXC Query and Node Postcodes.io. These observations come from the [public profile](https://github.com/lcherone). No account settings or other repositories were modified.

| Priority | Proposed improvement | Rationale |
| --- | --- | --- |
| 1 | Enable the profile project's Pages deployment and update the profile website field to that portfolio URL once it is live and checked. | A single clear destination links the theme of the profile to interactive project discovery. Preserve the existing personal website and Stack Overflow as links in the profile. |
| 2 | Retain Blueprint, DropBoxMate and CTL2 pins, then add Trace, Pip and Mesh Observatory. | The first four communicate workflow tooling and released native software. The latter two add distinctive creative and distributed-system work. Keep previous pinned utilities prominent in the historical catalogue. |
| 3 | Add profile biography: “Software developer in the UK. PHP, JavaScript, native Mac apps, developer tools and curious experiments.” | Provides a short factual introduction for search and the GitHub sidebar. |
| 4 | Give Trace, Page Notes and Verifact concise repository descriptions. Refine DropBoxMate's description to communicate storage policies and verification without a competitor comparison. | The selected metadata snapshot has blank descriptions for those three repositories and no topic tags for them. Visitors scanning search results or pins benefit from standalone explanations. |
| 5 | Add focused repository topics. Trace: `php`, `static-analysis`, `composer`, `vscode-extension`, `git`. CTL2: `typescript`, `serialization`, `agent-tooling`. DropBoxMate: `macos`, `rust`, `swift`, `backup`, `synchronization`. Page Notes: `chrome-extension`, `typescript`, `visual-feedback`, `mcp`. Verifact: `rust`, `testing`, `playwright`, `macos`. Pip: `macos`, `electron`, `animation`, `typescript`. | Blueprint and LXD-UI already use topics well. Relevant tags improve discoverability for selected applications whose catalogued topics are empty. |
| 6 | Add project-specific social sharing cards for the selected products, using their existing artwork and accurately labelled sample captures. | Makes links to individual projects carry the clear identity already visible in their documentation. |
| 7 | Keep published release notes short and useful: principal changes, supported platform, install/build instructions and compatibility boundaries. Link the latest stable release from the relevant project page. | DropBoxMate, CTL2 and HarvestTime Companion already have documented public releases. Existing source-build-only projects should continue to state that clearly until a usable release is available. |
| 8 | Add or strengthen focused demonstrations where the implementation supports them. Preserve CTL2's live playground and consider a safe Trace fixture tour, a Page Notes local walkthrough and a Pip animation demo. | Extends the useful visual evidence already present in those repositories. Capture from actual software and label any simulation or conceptual view. |

Each account change, repository metadata change, upload and separate repository modification requires Lawrence's approval. The present implementation stays within the profile repository and its associated static portfolio.
