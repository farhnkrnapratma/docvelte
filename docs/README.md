# docvelte documentation

docvelte has two layers, and these pages cover both:

- **Packages** you add to your own SvelteKit or Vite app: design tokens, themes and layout components (`@docvelte/docvelte/ui`), browser enhancements for rendered MDRS (`@docvelte/docvelte/dom`), and an MDRS editor (`@docvelte/editor`).
- **A docs site generator**, the `docvelte` command (`@docvelte/kit`), that builds a static site from the `docs/` folders of Git repositories with the same packages.

If you are new, start with one of the two tutorials, then come back to this table when you need one answer.

## Every page

| Page | Use this when |
| --- | --- |
| **Getting started** | |
| [Choose a path](01-getting-started/README.md) | You are not sure whether you need the packages or the site generator |
| [Install the packages](01-getting-started/01-install.md) | You want docvelte's look and MDRS rendering in a SvelteKit app of your own |
| [Build a docs site](01-getting-started/02-docs-site.md) | You want to publish the `docs/` folder of a repository as a website |
| **Guides** | |
| [Guides overview](02-guides/README.md) | You have a task and want the page for it |
| [Render MDRS](02-guides/01-rendering-mdrs.md) | You need to turn MDRS into HTML and add code highlighting, tabs, charts and diagrams |
| [Add an editor](02-guides/02-editor.md) | You want an MDRS editor with a preview, or a code editor for another language |
| [Build a playground](02-guides/03-playground.md) | You want a full-screen page with source on one side and output on the other |
| [Change the theme](02-guides/04-theming.md) | You want other color schemes, your own scheme, or colors that follow the theme |
| [Keep pages accessible](02-guides/05-accessibility.md) | You want to know what the components handle and how to test your pages with axe |
| [Deploy with any CI](02-guides/06-deploy.md) | You want to build and publish a docs site from CircleCI, GitHub Actions, GitLab CI or Woodpecker |
| **Reference** | |
| [Reference overview](03-reference/README.md) | You need the exact name, type or default of something |
| [`@docvelte/docvelte/ui`](03-reference/01-docs-ui.md) | You need a component's props, a store's methods or a utility |
| [`@docvelte/docvelte/dom`](03-reference/02-mdrs-dom.md) | You need the options of `enhanceMarkdownContent` or another enhancement |
| [`@docvelte/editor`](03-reference/03-mdrs-editor.md) | You need the props of `MarkdownEditor` or `CodeEditor`, or a text helper |
| [`docs.config.ts`](03-reference/04-docs-config.md) | You are writing or changing a docs site's config |
| [Command line](03-reference/05-cli.md) | You need a `docvelte` command or option |
| [Errors](03-reference/06-errors.md) | A build or a page failed with a message and you want the fix |
| **Explanation** | |
| [Explanation overview](04-explanation/README.md) | You want to understand why docvelte works the way it does |
| [How docvelte works](04-explanation/01-how-it-works.md) | You want the design: source packages, locked commits, build-time checks |
| [Licensing](04-explanation/02-license.md) | You need to know which license covers which files |

## Words used on these pages

| Word | Meaning |
| --- | --- |
| MDRS | The Markdown dialect docvelte renders. Ordinary Markdown is valid MDRS |
| Source | A Git repository whose `docs/` folder a docs site reads, listed in `docs.config.ts` |
| Lock | `docs.lock.json`: the commit each source is pinned to |
| Scheme | A Base16 color palette, such as `one-light` or `one-dark` |
| Enhance | What `@docvelte/docvelte/dom` does to rendered HTML in the browser: highlighting, tabs, charts, diagrams |
