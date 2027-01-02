# Changelog

All notable changes are listed here, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html) with pre-releases that carry the day they were tagged (`X.Y.Z-alpha.YYYYMMDD.N`).

## [Unreleased]

## [0.1.0-alpha.20270102.3] - 2027-01-02

### Added

- `ThemeSettings` takes an optional `appearance` (`auto`, `light` or `dark`): what a reader sees until they pick a mode. `ThemeHead` publishes it for `theme-init.js`.
- `MarkdownEditor`, `CodeEditor` and `EditorCodeArea` take `id` for the textarea.
- `MarkdownEditor` no longer needs `render`: without it, the preview uses `renderMarkdown` from `@mdrs/mdrs/lazy`, loaded on first use.

### Changed

- `themeStore` stores the reader's mode only when they pick one, not on the first visit. Without `appearance`, a new reader still sees `auto`.
- The `PlaygroundShell` divider is a soft line in the border color with a grip in its middle. The line and the grip turn darker, or lighter in dark mode, on hover, keyboard focus and while dragging, and keyboard focus also shows a ring.

### Fixed

- `shortcutStore` no longer throws when a key event comes from a text-entry target that is not an element.
- `EditorCodeArea` no longer throws when `cursor` or `problemLines` is not given.
- The language badge on code blocks in tabs uses muted text at full strength, which reaches 4.5:1 in every color scheme.

## [0.1.0-alpha.20270102.2] - 2027-01-02

### Added

- `MdrsHtml` takes `sanitize`, off by default, to sanitize HTML again in the browser with the `@mdrs/mdrs` sanitizer. It shows nothing until `loadMdrsSanitizer()` has loaded the sanitizer and nothing if loading fails, never the raw HTML. `@docvelte/docvelte/dom` also exports `sanitizeMdrsHtml`, `mdrsSanitizerReady`, `mdrsSanitizerFailed` and `loadMdrsEngine`.
- `MarkdownEditor` takes `menu` for a menu bar with keyboard shortcuts and `contextMenu` for editor actions on right-click. Both are off by default.
- `@docvelte/editor` exports `EditHistory`, `replaceRange` and `shiftLines`.

### Changed

- Mermaid diagrams are drawn again when the color scheme changes, not only when the page switches between light and dark.
- With a selection over several lines, Tab indents those lines and Shift+Tab outdents them. Shift+Tab without such a selection still moves the focus out of the editor.
- The editor status bar shows the MDRS mark in place of the Markdown icon.
- `@docvelte/docvelte` is a peer dependency of `@docvelte/editor`, so an app loads one copy of its stores. Install it next to the editor.
- Both packages depend on `@mdrs/mdrs` and `@pelers/pelers` 0.1.0-alpha.20270102.2, whose code no longer panics outside tests.

### Fixed

- Undo and redo work in both editors after toolbar edits, Tab and completions, not only after typing.
- The editors update their code colors when the color scheme changes within light or dark mode.
- `enhanceMarkdownContent` no longer throws without a `document` when `isDark` is not given.

## [0.1.0-alpha.20270102.1] - 2027-01-02

The first release of docvelte: the packages behind the pelers, up2down and MDRS documentation sites, and a generator that builds a static docs site from the `docs/` folder of Git repositories. The packages ship Svelte 5 and TypeScript source for SvelteKit or Vite projects.

### Added

- `@docvelte/docvelte`, in two parts. `@docvelte/docvelte/ui`: design tokens, the Atkinson Hyperlegible Next, Lexend, Archivo, Paper Mono and Martian Mono fonts, base16 color schemes with light and dark defaults, theme, accessibility, reading mode and keyboard shortcut stores, and Svelte components: buttons, form fields, dropdowns, tooltips, toasts, a site header and footer, a docs layout with a table of contents, and a playground frame with a resizable split that turns into tabs on small screens.
  `@docvelte/docvelte/dom`: browser enhancements for HTML rendered by `@mdrs/mdrs`: highlighted code blocks with line numbers, copy, download and wrap controls, tabs, charts, Mermaid diagrams drawn by pelers, and heading anchors. Links to a heading work with or without the `mdrs-` id prefix.
- `@docvelte/editor`: an MDRS editor with syntax highlighting, a formatting toolbar (including `:::literal` blocks), a live preview, and diagnostics, completion, hover and an outline from `@mdrs/mdrs/language`. `CodeEditor` gives other languages the same editing area, line numbers and status bar.
- `docvelte`, the docs site generator: `docvelte dev`, `build` and `preview` build a three-column site (navigation, article, table of contents) from `docs.config.ts`, with pages pinned to commits in `docs.lock.json` (`docvelte lock --update`). A build stops on a broken link, a link to a missing heading, a missing asset or a page without a title. It is not published to npm yet.
- Documentation for installing the packages, rendering MDRS, the editor, playgrounds, theming, accessibility, the site config and command line, and deploying a site from any CI.

[Unreleased]: https://github.com/farhnkrnapratma/docvelte/compare/v0.1.0-alpha.20270102.3...develop
[0.1.0-alpha.20270102.3]: https://github.com/farhnkrnapratma/docvelte/compare/v0.1.0-alpha.20270102.2...v0.1.0-alpha.20270102.3
[0.1.0-alpha.20270102.2]: https://github.com/farhnkrnapratma/docvelte/compare/v0.1.0-alpha.20270102.1...v0.1.0-alpha.20270102.2
[0.1.0-alpha.20270102.1]: https://github.com/farhnkrnapratma/docvelte/releases/tag/v0.1.0-alpha.20270102.1
