# Contributing to GovTrabaho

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
  features/       landing, wizard, pages, compare (files side by side)
  forms/          form version metadata (one entry per CSC version)
  i18n/           English and Filipino strings (fil.ts must match en.ts)
  lib/            storage (IndexedDB, localStorage), analytics
  model/          profile model, Zod schemas, paper sizes
  session/        .govtrabaho save files: format, codec, encryption, migrations, browser file access
  stores/         Zustand stores (session autosave, preferences)
tools/
  prerender/      last build step: ready-made pages, sitemap and robots.txt for search engines
  licenses/       third-party license list
  logo/           the logo as SVG files: golden sun or one colour, for light and dark backgrounds
  share/          source of the image for shared links
tests/e2e/        Playwright tests (device matrix in playwright.config.ts)
```

### Conventions

- TypeScript strict. No `any`.
- Style with the semantic Tailwind utilities in `src/styles/app.css` (`bg-surface`, `text-support`, `border-line`…), not raw hex colours. They map to Kapwa tokens.
- Every user-facing string goes in `src/i18n/en.ts` **and** `src/i18n/fil.ts`. The form sections' text
  is in `src/i18n/en/`, which only the editor downloads: public pages cannot use it.
  The text of the file dialogs is in `src/i18n/en/dialogs.ts` for the same reason.
- A new public page needs a route and a `/fil` route in `src/app/router.tsx`, and an entry in
  `tools/prerender/pages.ts`. Code it runs on the first draw must not use `window` or `document`.
- Keep the first-load bundle small. It must stay under 150 KB compressed
  (`tests/e2e/first-load.spec.ts`). Load heavy libraries (storage, exporters) with `import()`.

### Save file format

`.govtrabaho` files are documented in `src/session/format.ts` and encoded/decoded in `src/session/codec.ts`.
Old files must always open:

- Never change the meaning of an existing field.
- When you change the profile model, bump `PROFILE_SCHEMA_VERSION` (`src/model/constants.ts`) and add a
  migration in `src/session/migrations.ts`, with a test.

## Pull requests

1. Branch from **`staging`** (the default branch) with a prefix: `feature/`, `fix/`, `docs/` or `chore/`.
2. Keep PRs focused. Include tests for behaviour changes. Run `npm run verify` before opening the PR.
3. Open the pull request **into `staging`**. The quick CI tier must pass. It is merged with **Rebase and merge**,
   so every commit is kept: make one commit per piece of work, never several pieces of work in one commit.
4. `main` is production. Only release pull requests from `staging` (and hotfixes) go there.

CI runs on pull requests only: into `staging`, the quick tier (checks plus e2e on a phone and a desktop
screen size); into `main`, the full tier (e2e on all 6 screen sizes with accessibility checks, and in the engines of
Safari and Firefox: `npm run test:e2e:engines`). Feature-branch
pushes do not run CI, so run `npm run verify` locally.

## Deployment

The site is a static build hosted on **Cloudflare Workers** (static assets, free plan). Cloudflare's Git
integration builds and deploys it directly from this repository. **There is no deploy workflow in GitHub
Actions and no deploy secrets in GitHub.** GitHub Actions only runs CI (`.github/workflows/ci-staging.yml`
and `ci-release.yml`; see [Pull requests](#pull-requests)).

How it works:

- **Merge into `main`** → Cloudflare runs `npm run build` then `npx wrangler deploy` → production at
  https://govtrabaho.govtrabaho.workers.dev.
- **Merge into `staging`** (or push any other branch) → Cloudflare runs `npx wrangler preview` (Worker
  Previews, enabled by the empty `[previews]` block in `wrangler.toml`) → a preview at `https://<branch>-govtrabaho.govtrabaho.workers.dev`, for example
  https://staging-govtrabaho.govtrabaho.workers.dev. Cloudflare reports the build on the commit or pull
  request.
- Check a deployment with the end-to-end tests: `npm run test:e2e:prod` (production),
  `npm run test:e2e:staging` (staging), or `PLAYWRIGHT_BASE_URL=<preview URL> npm run test:e2e` (any preview).
- Build logs: Cloudflare dashboard → Workers & Pages → `govtrabaho` → Deployments.

Configuration in this repo:

| File                | Purpose                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wrangler.toml`     | Worker name (`govtrabaho`, must match the Cloudflare project), the `workers.dev` address, serves `dist/` with single-page-app routing, enables Worker Previews (`[previews]`) |
| `public/_headers`   | Security headers: Content-Security-Policy, frame, referrer and permissions policies                                                                                           |
| `public/_redirects` | Sends the app's routes (`/pds/…`, `/privacy`, `/about`) to the app on Cloudflare Previews, which ignore the SPA setting                                                       |
| `.env.production`   | Production build settings (Cloudflare Web Analytics site token)                                                                                                               |
| `.nvmrc`            | Node.js version used by CI and Cloudflare builds                                                                                                                              |

Cookieless **Cloudflare Web Analytics** is on. Its site token is in `.env.production`
(`VITE_CF_ANALYTICS_TOKEN`). The token is not a secret: it is visible in every visitor's browser. The
app loads the beacon only in production builds, and never when the browser sends Do Not Track or Global
Privacy Control. Visit counts are in the Cloudflare dashboard under Web Analytics. Leave Cloudflare's
one-click analytics injection **off**, because it ignores those signals.

End-to-end tests stub the beacon (`tests/e2e/fixtures.ts`), so test runs never count as visits.

Workers **Observability** (logs) does not apply: the site has no server code to log.

### Deploying your own copy (forks)

Create a Worker from your fork in the Cloudflare dashboard (Workers & Pages → Create → Import a
repository) with build command `npm run build`, deploy command `npx wrangler deploy`, and non-production
deploy command `npx wrangler preview`. If you choose a different project name, change `name` in
`wrangler.toml` to match. Replace the token in `.env.production` with your own Web Analytics token, or
remove it, so your visits are not counted in this project's analytics.
