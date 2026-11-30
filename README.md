# Captain Extensions

Captain Extensions is the public, reviewed catalog for extensions that run in
[Captain](https://github.com/nvsinha/Captain). Each extension lives in its own
folder, declares its capabilities in `captain-extension.json`, and ships the
exact code Captain will run.

Extensions can provide responsive web interfaces in one or more placements
(`view`, `chat-bar`, `popup`, or `modal`) or run a command in a real Captain
terminal pane. Web interfaces are backed by one of three server declarations:
Captain's built-in static file server (`server.static`), an extension-owned
command server (`server.command`), or a fixed remote URL Captain opens directly
in the view (`server.url`). A `server.url` must be absolute and use `https`
unless its host is loopback, and it carries no `cwd`, `readiness`, or `install`.

## Repository layout

```text
extensions/<extension-id>/
├── captain-extension.json
├── icon.svg
├── README.md
├── CHANGELOG.md
├── metadata/
├── dist/
└── src/
```

- `schemas/captain-extension.schema.json` is the canonical manifest schema.
- `schemas/captain-sidebar-panel.schema.json` is the panel document a sidebar
  extension sends; Captain draws it in the sidebar or a side panel.
- `templates/` contains complete starting points for static web, command-server,
  terminal-pane and sidebar extensions.
- `tooling/new-extension.mjs` creates an extension from a template and sets its
  folder and manifest id together.
- `tooling/validate.mjs` validates manifests (and a sidebar extension's panel
  files) without third-party dependencies; `--panel <file>` checks one panel.
- `extensions/` contains published extensions, one kebab-case folder per id.

The manifest `name` must exactly match its folder name. Extension icons are
author-provided SVG files. Store screenshots belong in `metadata/`; audited
source belongs in `src/`; the self-contained runnable output belongs in
`dist/`. A `server.url` extension ships no code, so it has neither `src/` nor
`dist/` — only the manifest, icon, README, and changelog.

## Community themes

`themes/` holds the themes of Captain's Settings > Themes > Community themes, one
kebab-case folder per theme:

```text
themes/<theme-id>/
├── captain-theme.json   the name, author, description, mode and file names
├── theme.json           the theme's settings, { "key": "value" }
├── preview.webp         the picture on its card
└── art.webp             the picture behind the window (optional)
```

A theme is settings and pictures only; nothing in its folder runs. It may set the
colours, Colourfulness, terminal palette and background choices listed in
`tooling/theme-settings.mjs`, for its own mode (a dark theme leaves light mode
alone). Captain checks the same list again before it shows or applies a theme,
and checks each picture against the hash in the catalog.

A value is plain text with nothing invisible in it, a card picture is at most
128 KB and 1280 pixels a side, an artwork at most 2 MB and 4096 pixels a side,
and the catalog holds up to 300 themes.

- `schemas/captain-theme.schema.json` describes the manifest.
- `tooling/validate-themes.mjs` checks every theme folder.
- `tooling/captain-values.json` holds what only Captain knows (its terminal
  palette names, its own artworks, each number's range and step), so a
  misspelled palette is refused here; refresh it from a Captain checkout with
  `node tooling/update-captain-values.mjs <path>` when Captain adds one.
- `themes/order.json` is the order the page shows them in.
- `tooling/build-catalog.mjs` writes `catalog-themes.json` and the pictures into
  the `store` release. It is a catalog of its own, so the extension stores never
  see a theme.

### Sharing a theme

In Captain, save your look under Settings > Themes > Your themes, open its menu
and choose **Submit to Community themes…** (or run `captain theme submit`). Captain
opens a filled-in [Community theme issue](../../issues/new?template=community-theme.yml)
here; paste a screenshot of your window into it and press Create. The screenshot
is only for the review.

Maintainers turn an accepted issue into a theme folder with
`node tooling/theme-from-issue.mjs <issue number>`, add its picture, and merge.
Merged themes show in Captain on its next catalog refresh, with no app update.

## Create an extension

Use the scaffolder so the extension folder and manifest `name` are created with
the same id:

```sh
node tooling/new-extension.mjs static my-extension
```

The available templates are `static`, `command-server`, `terminal`, and
`sidebar` (Captain 11.8 and newer). The
command refuses invalid ids and existing destination folders. After creation,
replace the template metadata and implementation, then validate the manifest:

```sh
node tooling/validate.mjs extensions/my-extension/captain-extension.json
```

## Validate an extension

```sh
node tooling/validate.mjs extensions/my-extension/captain-extension.json
```

With no arguments, the validator checks every manifest under `templates/` and
`extensions/`.

## Publishing

Publishing follows a fork-and-pull-request workflow. Open a PR and apply exactly
one of the `new`, `update`, or `urgent` labels. Review covers the source,
permissions, bundled output, dependencies, and supply-chain integrity. Merging
to `main` publishes the extension: CI validates and rebuilds it, substitutes
`{PR_MERGE_DATE}` in the published changelog, creates a versioned zip and
SHA-256 digest, and updates the catalog consumed by Captain.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full review and security rules.

## License

This repository is available under the [MIT License](LICENSE). Individual
extension authors must ensure everything they submit can be redistributed
under compatible terms.
