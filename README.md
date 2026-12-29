# dayctl web

The website for [dayctl](https://github.com/dayctl/dayctl), a keyboard-first calendar and task manager for macOS. It is published at <https://dayctl.github.io/web/>.

Built with Astro, TypeScript and CSS.

## Development

Requires Node.js 22.23.4 or newer and pnpm.

```sh
pnpm install
pnpm dev
```

## Commands

| Command                 | Description                                                     |
| ----------------------- | --------------------------------------------------------------- |
| `pnpm dev`              | Start the development server                                    |
| `pnpm build`            | Build the static website                                        |
| `pnpm preview`          | Preview the production build                                    |
| `pnpm check`            | Check types, formatting, scripts and file size                  |
| `pnpm check:site`       | Check links, anchors, metadata and the sitemap of a build       |
| `pnpm format`           | Format source files                                             |
| `pnpm sync`             | Update release, changelog, shortcuts and themes from dayctl     |
| `pnpm sync:demo`        | Build the interactive demo from the app and copy it here        |
| `pnpm sync:screenshots` | Copy the screenshots and the demo recording from the app folder |

## Content

`src/data/` is generated. Run `pnpm sync` after each release. The app repository must be available at `../dayctl` or specified through `DAYCTL_APP`. Shortcuts and themes are read from the latest release tag. The sync stops when the shortcut reference has a section or table it does not know.

Screenshots come from `assets/screenshots/` in the app repository, where `scripts/demo` captures them. The build creates the smaller sizes.

## Interactive demo

The demo on the homepage and the keyboard page is dayctl itself, built for the browser with sample data in memory. `pnpm sync:demo` builds it in the app repository and copies the result to `public/demo/`, which is generated and committed. Run it after `pnpm sync` when a new version is released, with the app repository at that version; it stops when the versions differ. A new workspace in the app appears in the demo without changes here.

`src/components/product/ProductDemo.astro` embeds it in an iframe and can be used on any page. It shows a screenshot until the demo is ready, starts on a tap on small and touch screens, and keeps the theme of the page and the demo the same. The app repository describes the [other side](https://github.com/dayctl/dayctl/blob/main/docs/development.md#browser-demo).

## Address

The address is set in one place, `astro.config.mjs`. The default is `https://dayctl.github.io/web/`. Two environment variables change it, for example to try the site at the root of another domain:

```sh
SITE_ORIGIN=https://example.com SITE_BASE=/ pnpm build
SITE_ORIGIN=https://example.com SITE_BASE=/ pnpm check:site
```

Write internal links with `sitePath` from `src/links.ts`. Pages, canonical addresses, the sitemap, `robots.txt` and social images follow the configured address. The app and the Google sign-in configuration link to `https://dayctl.github.io/web/` and `https://dayctl.github.io/web/privacy/`, so those addresses must keep working after a move.

[Google Search Console](docs/search-console.md) describes how to get the site indexed.

## License

See [LICENSE](LICENSE).
