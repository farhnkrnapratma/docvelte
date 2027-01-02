# @docvelte/editor

The MDRS editor and a code editor for any language. [The editor guide](../02-guides/02-editor.md) shows them in use.

| Import path | Contents |
| --- | --- |
| `@docvelte/editor` | `MarkdownEditor`, `CodeEditor`, `highlightCode` and the text helpers |
| `@docvelte/editor/MarkdownEditor.svelte`, `@docvelte/editor/CodeEditor.svelte` | One component each |
| `@docvelte/editor/editor.css` | Editor styles |

`@docvelte/docvelte` is a peer dependency: install it next to the editor, so the editor and your pages share one theme store and one set of reader settings.

## MarkdownEditor

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Bindable. The document |
| `id` | `string` | generated | `id` of the textarea |
| `render` | `(markdown) => string \| Promise<string>` | `renderMarkdown` from `@mdrs/mdrs/lazy` | Turns the document into HTML for the Preview tab. The default loads the engine on first use |
| `autosaveKey` | `string` | | Saves drafts to `localStorage` under this key |
| `placeholder` | `string` | `'Write your markdown content here...'` | |
| `minHeight` | `string` | `'400px'` | CSS height of the writing area |
| `stickyTopClass`, `stickyBottomClass` | `string` | `'top-0'`, `'bottom-0'` | Where the toolbar and status bar stick, for pages with a fixed header |
| `onblur` | `() => void` | | Called when the writing area loses focus |
| `onImageUpload`, `onVideoUpload` | `(file: File) => Promise<string \| null>` | | Upload a file and return its URL, or `null` to insert nothing |
| `onImport` | `(file: File) => void` | | Shows an import button |
| `importAccept` | `string` | | `accept` value of the import file picker |
| `menu` | `boolean` | `false` | Shows a menu bar (File, Edit, Format, Paragraph, Insert, Blocks, View) and turns on its keyboard shortcuts |
| `contextMenu` | `boolean` | `false` | Shows editor actions on right-click. Shift + right-click opens the browser's own menu |
| `class` | `string` | | |

## CodeEditor

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Bindable. The code |
| `id` | `string` | generated | `id` of the textarea |
| `language` | `string` | | Required. A highlight.js language name, `mdrs` or `mermaid`. Unknown names show plain text |
| `label` | `string` | | Required. Accessible name |
| `readonly` | `boolean` | `false` | |
| `wrap` | `boolean` | the reader's preference | Soft-wrap long lines |
| `lineNumbers` | `boolean` | the reader's preference | Show the line number column |
| `status` | `boolean` | `true` | Show the status bar |
| `placeholder` | `string` | `''` | |
| `class` | `string` | | |

With `language="mdrs"`, the editor adds diagnostics, completion and hover, as long as it is not `readonly`.

## Editing keys

Both editors keep an undo history: Ctrl+Z (⌘Z) undoes, and Ctrl+Shift+Z or Ctrl+Y redoes. Typing in one burst undoes as one step. A new `value` from outside clears the history.

Tab inserts the indent. With a selection over several lines, Tab indents those lines and Shift+Tab outdents them. Without such a selection, Shift+Tab moves the focus out of the editor, so the keyboard is never trapped.

## Functions

- `highlightCode(code, language)` returns highlighted HTML, or the escaped code when highlight.js does not know the language. `highlightCode('const x = 1;', 'ts')` returns `<span class="hljs-keyword">const</span> x = <span class="hljs-number">1</span>;`, and `highlightCode('<b>', 'nope')` returns `&lt;b&gt;`.
- `wrapSelection(value, start, end, prefix, suffix?)` wraps the selection, or unwraps it when it is already wrapped, and returns a `TextEdit`.
- `continueBlock(value, start, end)` handles Enter in a list, task list or quote: it starts the next item, or removes an empty item to end the block. It returns `null` outside those blocks.
- `assetMarkdown(url, alt)` returns the MDRS for an image.
- `replaceRange(value, start, end, text)` puts `text` over the selection and moves the caret after it.
- `shiftLines(value, start, end, indent, outdent)` indents, or outdents, every line the selection touches.
- `EditHistory` is the undo history the editors use: `record`, `undo`, `redo`, `breakMerge` and `clear`.

`TextEdit` is `{ value, selectionStart, selectionEnd }`: the new text and where to put the selection. [Add an editor](../02-guides/02-editor.md#build-your-own-toolbar-with-the-text-helpers) shows each helper's output.

## See also

- [Add an editor](../02-guides/02-editor.md): both editors and the text helpers in use.
- [Build a playground](../02-guides/03-playground.md): `CodeEditor` in a full-screen page.

---

[Index](../README.md) · Previous: [`@docvelte/docvelte/dom`](02-mdrs-dom.md) · Next: [`docs.config.ts`](04-docs-config.md)
