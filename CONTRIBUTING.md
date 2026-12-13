# Contributing to OpenGovJobs

Thank you for helping make government job applications easier for Filipinos.

## Ground rules

- **Never commit real personal data.** Use obviously fictional people in fixtures, screenshots and issues.
- **Privacy is a feature.** Do not add code that sends form data anywhere, adds cookies, or adds third-party scripts. The only allowed external script is the cookieless Cloudflare Web Analytics beacon.
- **Accessibility and small screens are requirements.** Changes must work at 360 px wide, by keyboard, and with a screen reader. `npm run test:e2e` runs axe on six screen sizes.
- **Official forms are the source of truth.** Behaviour that depends on a form version must cite the CSC form, guide or memorandum circular.

## Development

```bash
npm install
npm run dev
npm run check        # before every PR
npm run test:e2e     # needs: npx playwright install chromium
```

### Project layout

```
src/
  app/            router
  components/     layout (app bar, footer) and UI primitives (Button, Menu, Sheet)
  features/       landing, wizard, pages
  forms/          form version metadata (one entry per CSC version)
  i18n/           English and Filipino strings (fil.ts must match en.ts)
  lib/            storage (IndexedDB, localStorage), theme, analytics
  model/          profile model, Zod schemas, paper sizes
  stores/         Zustand stores (session autosave, preferences)
tests/e2e/        Playwright tests (device matrix in playwright.config.ts)
```

### Conventions

- TypeScript strict. No `any`.
- Style with the semantic Tailwind utilities in `src/styles/app.css` (`bg-surface`, `text-support`, `border-line`…), not raw hex colours. They map to Kapwa tokens and handle dark mode.
- Every user-facing string goes in `src/i18n/en.ts` **and** `src/i18n/fil.ts`.
- Keep the first-load bundle small. Load heavy libraries (storage, exporters) with `import()`.

## Pull requests

1. Fork and create a branch from `main`.
2. Keep PRs focused. Include tests for behaviour changes.
3. Make sure CI is green (typecheck, lint, format, unit, e2e).

## Deployment

Production is a static build on Cloudflare Pages.

1. Create a Cloudflare account (free).
2. Create an API token with the **Cloudflare Pages: Edit** permission.
3. In GitHub → Settings → Secrets and variables → Actions, add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Optional: add a repository **variable** `CF_ANALYTICS_TOKEN` (Cloudflare Web Analytics site token).
5. Pushing to `main` deploys to production, and each pull request gets a preview URL.

The security headers (CSP and others) are in `public/_headers`. SPA routing is handled by `public/_redirects`.
