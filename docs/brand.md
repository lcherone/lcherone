# Portfolio visual identity

The LC identity takes familiar details of engineering work, including circuit traces, geometric grids and precise typography, and places them in a crisp graphite, white and electric-blue frame. Projects retain their own personalities and product identities within the collection.

## Creative direction

A digital engineering journal balances experimentation, practical software and accessible presentation. The circuit motif, cool neutral surfaces and blue accent create a technical editorial style that lets genuine product captures carry most of the visual story.

## Personal brand palette

| Role | Colour | Hex |
| --- | --- | --- |
| White | Light canvas and dark-theme headlines | `#ffffff` |
| Cool mist | Light secondary surface | `#f3f6fa` |
| Carbon | Primary light-theme text | `#111318` |
| Graphite | Dark canvas and monogram tile | `#0b0d12` |
| Slate | Dark cards and circuit illustrations | `#191e29` |
| Silver | Light borders | `#d5dce6` |
| Muted slate | Light-theme secondary text | `#526071` |
| Electric blue | Light-theme actions and accents | `#2458d7` |
| Sky blue | Dark-theme actions and accents | `#78a6ff` |

Use electric blue on light surfaces and sky blue on graphite surfaces for clear contrast. Use the geometric motif in illustrations and selected backgrounds with subdued contrast so it does not compete with product imagery. Keep shared portfolio and profile artwork in this cool palette. The Recently active artwork uses a cool mist surface with dark text, blue accents and silver borders. Keep it compact at 440 pixels wide with 16-pixel project names to match surrounding README text.

## Typography and marks

The scalable vector graphics use system sans-serif typography with strong headline weights and clear hierarchy. Monospace is reserved for exact structured data or short technical labels. Text intended to be read or copied belongs in HTML or Markdown, with useful descriptions for image links.

The standalone [LC monogram](../assets/brand/monogram.svg) uses interlocking white and blue letters on a graphite tile. The [light](../assets/hero-light.svg) and [dark](../assets/hero-dark.svg) personal banners are equivalent representations of the same identity. Keep their geometry and composition consistent when updating the colours or copy.

## Project artwork

The six [project cards](../assets/projects/) share a flexible 880 × 440 format, strong project title, concise purpose, key technologies and a directional link. They use project-specific colour palettes, original project marks where available and genuine documented screenshots. Each standalone card works against both GitHub themes. The artwork is hand-curated and independent of repository activity updates.

| Project | Brand accent and visual source |
| --- | --- |
| Blueprint | Royal blue `#2454d6`. [original mark](https://github.com/lcherone/BluePrint/blob/main/docs/assets/branding/blueprint-mark.svg), [Fieldnote Studio sample screenshot](https://github.com/lcherone/BluePrint/blob/main/docs/screenshots/fieldnote-workspace-designs-final-20261223.jpg) |
| Trace | Navy and sky blue `#6bd0ff`. A geometric layer mark informed by the [original header artwork](https://github.com/lcherone/CodeTrace/blob/master/docs/assets/readme/trace-header.png), [genuine fixture-backed diagram capture](https://github.com/lcherone/CodeTrace/blob/master/docs/assets/readme/trace-overview-dark.png) |
| DropBoxMate | Storage green `#17624c` and mint. [original mark](https://github.com/lcherone/DropBoxMate/blob/main/docs/assets/branding/icon.svg), [Managed Storage sample capture](https://github.com/lcherone/DropBoxMate/blob/main/docs/assets/screenshots/managed-storage.webp) |
| CTL2 | Navy `#07172c` and lime `#cfff2e`. [playground favicon](https://github.com/lcherone/ctl2/blob/main/playground/public/favicon.svg), conceptual codec diagram based on the published [contract](https://github.com/lcherone/ctl2#guarantees) |
| Pip | Cream, gold `#e2a44b` and warm brown; [original paw mark](https://github.com/lcherone/Pip/blob/master/docs/brand/pip-mark.svg), portion of the [original illustrated banner](https://github.com/lcherone/Pip/blob/master/docs/brand/pip-banner.svg) labelled as brand illustration |
| Codex Quota | Warm cream and spruce `#145245`. [original mark](https://github.com/lcherone/CodexQuota/blob/main/docs/assets/branding/mark.svg), [genuine sample overview capture](https://github.com/lcherone/CodexQuota/blob/main/docs/assets/screenshots/overview-light.png) |

## Maintain the graphics

- Edit the project card's vector text, colour values and geometry in `assets/projects/<project>.svg`. Keep the `viewBox`, generous text margins, title and description.
- When replacing a capture, use a public example from the project itself and store the higher-quality detail image in `assets/portfolio/`. The card carries a reduced JPEG thumbnail as an embedded `data:image/jpeg;base64` image so it works as a standalone image on GitHub. Create a replacement thumbnail with `sips -s format jpeg -s formatOptions 75 -Z 660 <source> --out <thumbnail.jpg>` on macOS, or your preferred equivalent encoder, then replace the existing embedded base64 data and keep a source comment next to the capture. Update the card's dimensions for the new aspect ratio.
- Mark illustrations and diagrams as conceptual when they are not actual application captures. Avoid private accounts, real customer data, internal paths and credentials.
- Use descriptive alternative text whenever embedding cards or screenshots. Link profile cards to the corresponding public repository and keep normal-text project navigation available on the website.
- Preview cards at approximately 390 pixels wide and the profile at desktop and narrow mobile widths with both colour themes. Use the existing brand palette as the shared identity and preserve established project marks.

## Social previews

The pre-rendered [social previews](../assets/social/) are 1280 × 640 PNG exports for the personal profile and the four flagship projects. Each uses the same artwork, colours and public-source captures as the corresponding profile card. `profile.png` is also suitable as the portfolio's sharing image. These files can be uploaded manually as GitHub social previews once repository owners approve changes to their public settings.

To regenerate a flagship preview, open its project SVG in a browser at 1280 × 640 against the card's solid background colour and export a viewport screenshot at that exact size. For the personal preview, centre the dark profile banner on a graphite 1280 × 640 canvas, leave 64 pixels of horizontal padding and add the short work-area summary below the banner. Inspect each export at reduced size for legibility and verify no edges are clipped.
