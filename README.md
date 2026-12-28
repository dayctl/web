# dayctl web

The website for [dayctl](https://github.com/dayctl/dayctl), a local-first calendar for macOS.

Built with Astro, TypeScript and CSS.

## Development

Requires Node.js 22.23.4 or newer and pnpm.

```sh
pnpm install
pnpm dev
```

## Commands

| Command        | Description                  |
| -------------- | ---------------------------- |
| `pnpm dev`     | Start the development server |
| `pnpm build`   | Build the static website     |
| `pnpm preview` | Preview the production build |
| `pnpm check`   | Run project checks           |
| `pnpm format`  | Format source files          |
| `pnpm sync`    | Update content from dayctl   |

## Content

Release information, changelog, keyboard shortcuts and themes are synchronized from dayctl.

Run `pnpm sync` after each release. The app repository must be available at `../dayctl` or specified through `DAYCTL_APP`.

## License

See [LICENSE](LICENSE).
