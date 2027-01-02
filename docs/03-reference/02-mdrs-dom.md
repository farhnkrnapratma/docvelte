# @docvelte/docvelte/dom

Browser enhancements for HTML rendered by [`@mdrs/mdrs`](https://github.com/farhnkrnapratma/mdrs). [Rendering MDRS](../02-guides/01-rendering-mdrs.md) shows how the pieces fit together.

| Import path | Contents |
| --- | --- |
| `@docvelte/docvelte/dom` | The functions and components below |
| `@docvelte/docvelte/dom/MdrsHtml.svelte` | Inserts rendered HTML |
| `@docvelte/docvelte/dom/mdrs.css` | Styles for rendered MDRS, including code highlighting |
| `@docvelte/docvelte/dom/mermaidHighlight.ts` | The Mermaid grammar for highlight.js |

## MdrsHtml

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `html` | `string` | | Required. HTML from `@mdrs/mdrs`; inserted without further sanitizing unless `sanitize` is set |
| `sanitize` | `boolean` | `false` | Sanitize `html` again in the browser with the `@mdrs/mdrs` sanitizer, for HTML that did not come straight from `@mdrs/mdrs` |
| `as` | `'div' \| 'span'` | `'div'` | Wrapper element |

Other attributes go on the wrapper.

With `sanitize`, nothing is shown until the sanitizer is loaded, and nothing is shown if it fails to load: the raw HTML is never inserted. Load it once before the content appears:

```ts
import { loadMdrsSanitizer } from '@docvelte/docvelte/dom';
await loadMdrsSanitizer();
```

The sanitizer is WebAssembly. In the browser, `loadMdrsSanitizer()` fetches it from a URL that Vite (or another bundler that handles `new URL(file, import.meta.url)`) emits. When a page with `sanitize` is rendered on the server, load it in `src/hooks.server.ts` with the bytes of `@mdrs/mdrs/sanitize/wasm`:

```ts
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { loadMdrsSanitizer } from '@docvelte/docvelte/dom';

const wasm = createRequire(import.meta.url).resolve('@mdrs/mdrs/sanitize/wasm');
await loadMdrsSanitizer(await readFile(wasm));
```

- `loadMdrsSanitizer(source?)` loads the sanitizer. It rejects when loading fails, and a later call tries again.
- `mdrsSanitizerReady()` and `mdrsSanitizerFailed()` report its state; both are reactive.
- `sanitizeMdrsHtml(html)` returns the sanitized HTML, or `''` before the sanitizer is loaded.
- `loadMdrsEngine(source?)` loads the `@mdrs/mdrs/lazy` renderer the same way.

## Enhancing content

### `enhanceMarkdownContent(options?)`

Enhances code blocks, tabs, details, charts and Mermaid diagrams inside a container. Returns a promise that settles when the diagrams are drawn. Call it after the HTML is in the page, and again whenever the HTML is replaced.

| Option | Type | Default | |
| --- | --- | --- | --- |
| `container` | `Element \| null` | `document.body` | Where to look |
| `isDark` | `boolean` | `<html>` has the `dark` class | Colors for diagrams |
| `onCodeCopy` | `(message: string) => void` | | Called after a code block is copied |

### `enhanceHeadingAnchors(container, options?)`

Makes each heading in `container` a link to itself. Headings inside charts and diagrams are left alone. Returns a cleanup function.

| Option | Type | Default | |
| --- | --- | --- | --- |
| `bareFragments` | `boolean` | `false` | Use `#install` in links instead of the rendered id `#mdrs-install` |
| `mountActions` | `(slot, link) => () => void` | | Mount extra controls next to each heading; return a cleanup. `link` is a `HeadingLink`: `{ id, fragment, url, text }` |

### Heading helpers

- `resolveMdrsHash(hash, container?)` finds the element a URL hash points to, accepting both `#install` and `#mdrs-install`.
- `mdrsFragment(id)` strips the `mdrs-` prefix from a heading id: `mdrsFragment('mdrs-install')` returns `install`.
- `activateHeadingAnchor(anchor)` marks one heading anchor as the active one.

## Code blocks

- `codeBlockPrefsStore` holds the reader's code block choices, saved in `localStorage`: `current` (`colorScheme`, `wrap`, `lineNumbers`, `minimal`), and `setColorScheme`, `setWrap`, `setLineNumbers`, `setMinimal`.
- `refreshCodeBlockPrefs()` applies changed choices to blocks already on the page.
- `applyCodeThemeVariables(target, source)` copies a code theme's colors from one element to another.
- `splitHighlightedHtmlLines(html)` splits highlighted HTML into lines, closing and reopening tags at each line break.
- `CodeColorScheme` is `'auto' | 'light' | 'dark'`.

## Components

### CodeTabs

Tabbed code samples with copy and optional download buttons, for example one install command per package manager.

| Prop | Type | |
| --- | --- | --- |
| `tabs` | `{ label, code, copyLabel?, downloadUrl?, downloadLabel? }[]` | Required |
| `ariaLabel` | `string` | Required. Names the tab list |
| `syncKey` | `string` | Tab groups with the same key switch together, and the choice is remembered |
| `command` | `boolean` | Style the code as a shell command |
| `class` | `string` | |

### MarkdownChart

Draws one chart from a `ChartSpec`, the same format as an MDRS chart block. `enhanceMarkdownContent` uses it; mount it yourself to draw a chart outside rendered MDRS.

| Prop | Type |
| --- | --- |
| `spec` | `ChartSpec` |
| `class` | `string` |

## highlight.js grammars

`mermaidLanguage` is a highlight.js grammar for Mermaid. `@docvelte/docvelte/dom` registers it, and the MDRS grammar, with highlight.js when it loads.

## See also

- [Render MDRS](../02-guides/01-rendering-mdrs.md): rendering and enhancing step by step.
- [`@docvelte/editor`](03-mdrs-editor.md): editing the same content.
- [How docvelte works](../04-explanation/01-how-it-works.md#rendering-once-at-build-time-enhanced-in-the-browser): why enhancement runs in the browser.

---

[Index](../README.md) · Previous: [`@docvelte/docvelte/ui`](01-docs-ui.md) · Next: [`@docvelte/editor`](03-mdrs-editor.md)
