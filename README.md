# Snoop website

A separate marketing website and documentation experience for [Snoop](https://github.com/rubyaj24/snoop-ui).

## Stack
- Next.js App Router
- React + TypeScript
- Tailwind CSS v4
- Lucide icons

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Routes
- `/` — product landing page
- `/docs` — documentation home
- `/docs/installation` — installation guide
- `/docs/vite` — Vite integration
- `/docs/nextjs` — Next.js integration

## Before launch
1. Replace the CSS-built product preview with current Snoop workbench screenshots.
2. Verify install commands and supported versions against the current package release.
3. Set the production domain and social preview metadata.
4. Review all feature statements against the current release.

The website is separate from the npm package repository so marketing and documentation changes do not affect package releases.

## Release data
The latest version, changelog, version table and npm download counts are fetched on the server and cached for 30 minutes.
After the cache expires, the next visitor can still see the previous copy once while it refreshes in the background.

To refresh straight away when a version ships, set `REVALIDATE_SECRET` on the server (see `.env.example`) and call the endpoint from the
`snoop-ui` release workflow:

```yaml
- name: Refresh the website
  run: |
    curl --fail -X POST https://YOUR-DOMAIN/api/revalidate \
      -H "Authorization: Bearer ${{ secrets.WEBSITE_REVALIDATE_SECRET }}"
```

Use the same value for `WEBSITE_REVALIDATE_SECRET` in the `snoop-ui` repository secrets. Run it after `npm publish`, so the registry already has the new version.