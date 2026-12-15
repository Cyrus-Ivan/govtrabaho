# GovTrabaho

**A free, open-source, privacy-first builder for the Philippine Personal Data Sheet (CS Form No. 212) and Work Experience Sheet.**

Enter your data once with a guided, mobile-friendly form, then export the official layout for the version your agency asks for: **Revised 2026** (current), **2025**, or **2017**, as PDF, Excel or Word. There are no accounts and no database. Your work stays in your browser and in a save file (`.govtrabaho`) you keep, the way draw.io works.

**Live:** https://govtrabaho.govtrabaho.workers.dev

> GovTrabaho is an independent project. It is **not affiliated with or endorsed by the Civil Service Commission** or any government agency. Always check which form version your target agency requires.

## How the app is organised

GovTrabaho is growing from a single PDS builder into a set of tools for applying to government jobs. The flow is modelled on online document editors:

1. **`/`: the landing page.** Full-screen sections that snap into place: the hero, the PDS & WES Builder, how it works, help, privacy, and about. The header links scroll to them. Separate pages hold the full help (`/help`), privacy statement (`/privacy`) and about (`/about`), each with a link back.
2. **`/pds`: the PDS & WES Builder's documents page.** Start a new PDS, open a `.govtrabaho` file, or search, rename, copy, download and remove the documents kept in this browser.
3. **`/pds/d/<id>/<section>`: the editor.** Its header has the logo (back to all documents), the editable document name, the **File**, **Version** and **Settings** menus, and whether the work is saved to a file. Changes are always saved in the browser automatically. One section is shown at a time; the **Preview** button above it opens the official form full-screen, where you can zoom, pan, pick the paper size, print, and export a PDF or a `.govtrabaho` file.

## Status

**Phases 1–2 are done.** The responsive app shell, wizard navigation, version switching, automatic saving in the browser, `.govtrabaho` save files (open and continue anywhere), English/Filipino, dark mode, and the privacy page are in place. Form sections and exports are coming next.

| Feature                                                            | Status  |
| ------------------------------------------------------------------ | ------- |
| Responsive app shell (phone → desktop), EN/FIL, light/dark         | ✅      |
| Wizard navigation, version switch (2026/2025/2017)                 | ✅      |
| Autosave in this browser (IndexedDB)                               | ✅      |
| `.govtrabaho` save files (open/save anywhere, optional passphrase) | ✅      |
| Landing page, documents page, document-editor header               | ✅      |
| All PDS sections, validation, photo and e-signature                | Phase 3 |
| Full-screen preview, print and PDF export (choice of paper size)   | ✅      |
| Excel and Word export in the official layout                       | Phase 5 |
| Work Experience Sheet builder                                      | Phase 6 |

## Continue anywhere

GovTrabaho has no accounts, so your PDS travels in a file you keep:

1. **File → Save** (Ctrl/⌘+S) saves a `.govtrabaho` file. On Chrome or Edge desktop, later saves go straight back to the same file. On phones you can share it to Drive, Files or Messenger. Other browsers download it.
2. Optionally **protect it with a passphrase** (AES-256-GCM encryption in your browser). There is no way to recover a forgotten passphrase.
3. On any device, **File → Open** (Ctrl/⌘+O), the **Open a saved file** button, or drag the file onto the page.

If this browser has newer changes than the file you open, GovTrabaho asks whether to use the file, keep this browser's version, or open the file as a separate copy.

## Privacy

- Everything you type stays in your browser (IndexedDB) and in files you choose to save. Nothing is sent to a server.
- No cookies. Preferences (language, theme, paper size) live in `localStorage`.
- Visit counts only, through cookieless [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/). It is disabled when your browser sends Do Not Track or Global Privacy Control.

## Tech stack

TypeScript (strict) · React 19 · Vite · Tailwind CSS v4 · [Kapwa](https://github.com/bettergovph/kapwa) (BetterGov.ph design system) · TanStack Router · Zustand · Zod · Dexie (IndexedDB) · i18next · Radix UI · Vitest · Playwright + axe.

## Getting started

Requires Node.js 22+.

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script                  | What it does                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| `npm run dev`           | Start the dev server                                                                                      |
| `npm run build`         | Typecheck and build to `dist/`                                                                            |
| `npm run verify`        | `check` plus end-to-end tests on phone and desktop. Run it before opening a pull request                  |
| `npm run check`         | Typecheck, lint, format check, unit tests                                                                 |
| `npm test`              | Unit tests (Vitest)                                                                                       |
| `npm run test:e2e:prod` | The same end-to-end tests against the live site. `npm run test:e2e:staging` tests the staging preview     |
| `npm run test:e2e`      | End-to-end tests on 6 screen sizes with accessibility checks (run `npx playwright install chromium` once) |

## Hosting

Static site on **Cloudflare Workers** (static assets, free plan), deployed automatically by Cloudflare. See [CONTRIBUTING.md](CONTRIBUTING.md#deployment).

| Branch               | Role                                    | Address                                           |
| -------------------- | --------------------------------------- | ------------------------------------------------- |
| `main`               | Production                              | https://govtrabaho.govtrabaho.workers.dev         |
| `staging`            | Pre-deployment testing (default branch) | https://staging-govtrabaho.govtrabaho.workers.dev |
| `feature/…`, `fix/…` | Work in progress                        | —                                                 |

Changes flow `feature/…` → `staging` → `main`. See [CONTRIBUTING.md](CONTRIBUTING.md#pull-requests).

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Cyrus Ivan H. Cruz
