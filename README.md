# Snoop UI website

The marketing site and documentation for [Snoop UI](https://github.com/rubyaj24/snoop-ui), a local-first workbench for React that runs in your dev server.

**Live:** https://snoopui.vercel.app

> **Status: alpha.** Snoop UI is in early releases (currently 0.6.x), and this site follows it. Content is checked against the published package, but things move fast. If something here is wrong, please [open an issue](https://github.com/rubyaj24/snoop-ui/issues).

The site is separate from the npm package repository, so marketing and documentation changes never affect package releases.

## What is in it

| Route | Content |
| --- | --- |
| `/` | Landing page: the hero with a "Try it now" demo, how it works, comparison with other tools, FAQ |
| `/docs` | Documentation home |
| `/docs/installation` | Requirements, tested versions and setup steps |
| `/docs/concepts` | Manifest, scanner, diagnostics, confidence |
| `/docs/workbench` | A tour of the dashboard |
| `/docs/styling` | How values are traced back to their source |
| `/docs/diagnostics` | Every rule, severities, route sweep |
| `/docs/vite`, `/docs/nextjs` | Framework setup |
| `/docs/configuration` | `snoop.config.ts` options and the CLI |
| `/docs/packages` | What each published package does |
| `/docs/security` | What runs, what never happens, local server protections |
| `/docs/troubleshooting` | Fixes for common problems |
| `/changelog` | Release notes from the repo, plus every version on npm |
| `/api/revalidate` | Refreshes release data (POST, needs a secret) |

## Stack

- Next.js 16 (App Router) and React 19, TypeScript
- Tailwind CSS v4 with CSS variables for light and dark themes
- Docs are MDX (`@next/mdx`), highlighted with Shiki through `rehype-pretty-code`
- Inter Tight, Plus Jakarta Sans (wordmark) and JetBrains Mono through `next/font`
- Lucide icons

## Run locally

Requires Node.js 20.9 or newer, the minimum for Next.js 16.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Writing docs

Each docs page is `src/app/docs/<name>/page.mdx`. Write Markdown, and import the shared pieces from `@/components/doc`:

- `DocHeader` for the title block
- `Callout`, `StepList` and `Step`
- `PackageGraph`, `LayoutDiagram`, `PipelineDiagram` and the other illustrations

To add a page, create the folder, add it to the sidebar list in `src/app/docs/layout.tsx`, and add a card in `src/app/docs/page.tsx`. Before you publish a change, check it against the current [snoop-ui docs](https://github.com/rubyaj24/snoop-ui/tree/HEAD/docs) and changelog.

## Release data

The latest version, changelog, version table and npm download counts are fetched on the server (`src/lib/releases.ts`) and cached for 30 minutes. After the cache expires, the next visitor can still see the previous copy once while it refreshes in the background.

To refresh straight away when a version ships:

1. Set `REVALIDATE_SECRET` on the server. Any long random string works. See `.env.example`.
2. Call the endpoint from the `snoop-ui` release workflow, after `npm publish`, so the registry already has the new version:

```yaml
- name: Refresh the website
  run: |
    curl --fail -X POST https://snoopui.vercel.app/api/revalidate \
      -H "Authorization: Bearer ${{ secrets.WEBSITE_REVALIDATE_SECRET }}"
```

Use the same value for `WEBSITE_REVALIDATE_SECRET` in the `snoop-ui` repository secrets. Without `REVALIDATE_SECRET`, the endpoint answers 503. With a wrong token, it answers 401.

## Environment variables

| Name | Where | Purpose |
| --- | --- | --- |
| `REVALIDATE_SECRET` | Server | Enables `POST /api/revalidate` |
| `NEXT_PUBLIC_SITE_URL` | Build | Optional. A custom domain for social preview images. On Vercel the production domain is used automatically. |

## Deploy

The site deploys to Vercel from the `main` branch. Pushing to `main` starts a new build. Set `REVALIDATE_SECRET` in the project's environment variables (Production), then redeploy.

## Good to know

- The social preview image is generated from `src/app/opengraph-image.tsx`, with fonts in `src/assets/og`. Social sites cache these images, so a new card can take a while to show on links that were shared before.
- The "Try it now" demo shrinks this page into a Snoop-style workbench and inspects the real page, so the page content sits inside a `data-page` wrapper. Keep that wrapper when you edit `src/app/page.tsx`.
