# Accessibility

docvelte aims to be usable by everyone, including people who use a keyboard only, screen readers, screen magnifiers, voice control or other assistive technology. This document states what we aim for, what we ask of contributors, and how to report a barrier.

This statement covers the Svelte components, layouts and DOM enhancers docvelte ships (`@docvelte/docvelte`, `@docvelte/editor` and `@docvelte/kit`, in `packages/`). A site built with docvelte is responsible for its own content; [Keep pages accessible](docs/02-guides/05-accessibility.md) explains how to keep it there.

## Goals

We aim to meet the [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) at level AA. This is a goal, not a claim of conformance. Our priorities are:

- **Keyboard:** every action works with the keyboard alone, with a visible and logical focus order.
- **Screen readers:** content uses semantic HTML and landmarks; controls have accessible names, roles and states.
- **Readable content:** sufficient contrast, text that reflows at 400% zoom, and color never the only signal.
- **Motion:** animation respects `prefers-reduced-motion`.
- **Language:** each page declares its language, including translated pages.

For the components:

- **Reader settings:** the accessibility menu in `SiteHeader` offers reduced motion, high-contrast text, a stronger focus ring, a dyslexic-friendly font and text scaling from 100 to 150 percent, applied before the first paint.
- **Structure:** `SkipLink` is the first focusable element; `SiteHeader`, `DocsLayout` and `TableOfContents` are labeled landmarks, and the current page link has `aria-current="page"`.
- **Keyboard:** menus, dropdowns and tooltips work with the keyboard; `CodeTabs` follows the ARIA tabs pattern with arrow keys; the playground divider is a focusable separator moved with the arrow keys.
- **Editors:** the editors label their text area, expose completions as a listbox with `aria-activedescendant`, and give the problem count in the status bar an accessible name.
- **Rendered MDRS:** heading permanent links and code block controls have accessible names.

## Contributor expectations

Changes that affect the user interface must:

- pass an axe check with the WCAG 2.2 AA rules, run locally on a page that uses the component, as described in [Check pages with axe](docs/02-guides/05-accessibility.md#check-pages-with-axe). docvelte's own CI has no automated accessibility check yet;
- be tried once with the keyboard alone;
- be spot-checked with a screen reader when they add or change interactive elements;
- follow the accessibility checklist in the pull request template.

Content changes use real headings in order, real lists, descriptive link text, text alternatives for images, and captions or transcripts for audio and video.

## Reporting a barrier

Open an issue with the [accessibility template](../../issues/new?template=accessibility.yml), or email [contact@fkp.my.id](mailto:contact@fkp.my.id) if you prefer not to use GitHub. Tell us what you were trying to do, where, what happened, and which browser and assistive technology you used. You never need to share personal or medical information.

### Severity

| Severity | Meaning |
|---|---|
| Critical | A task cannot be completed at all. |
| Serious | A task can be completed only with great difficulty. |
| Moderate | A task is frustrating but can be completed. |
| Minor | An inconvenience. |

### How we respond

docvelte is maintained by one person, so responses are best-effort. We aim to acknowledge a report within a week, to work on Critical and Serious barriers before other work, and to offer a workaround when we can. We ask the reporter to confirm a fix before closing the issue when possible.

## Supported environments

We aim to support the current versions of Firefox, Chrome, Edge and Safari on desktop, Safari on iOS and Chrome on Android, with common screen readers such as NVDA, JAWS, VoiceOver and TalkBack. We have not tested every combination, so please report any barrier you find.

## Known limitations

- **Charts:** `MarkdownChart` draws an SVG with no text alternative; the title is shown but not linked to the chart, and values appear only in a pointer tooltip.
- **MDRS tabs:** `enhanceMarkdownTabs` does not link tabs to their panels (`aria-controls`, `aria-labelledby`) and does not add arrow-key movement; each tab is a separate button in the Tab order. `CodeTabs` does not have this limitation.
- **Diagrams:** a Mermaid diagram has an accessible name only when its source sets `accTitle` (and `accDescr` for a description).
- **Editor problems:** new problems are not announced to screen readers; they are listed behind the Problems button in the status bar.
- **No automated check in CI:** regressions are caught only by the sites built with docvelte or by a local axe run.

## Ownership

The maintainer, Farhan Kurnia Pratama, is responsible for accessibility triage and for keeping this document current. Suggestions for this document are welcome as an issue or pull request.
