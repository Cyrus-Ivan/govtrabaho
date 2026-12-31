# GovTrabaho

**A free, open-source, privacy-first builder for the Philippine Personal Data Sheet (CS Form No. 212) and Work Experience Sheet.**

Enter your data once with a guided, mobile-friendly form, then export the official layout for the version your agency asks for: **Revised 2026** (current), **2025**, or **2017**. The PDS exports as PDF or as the official Excel workbook; the Work Experience Sheet as PDF or Word. There are no accounts and no database. Your work stays in your browser and in a save file (`.govtrabaho`) you keep, the way draw.io works.

**Live:** https://govtrabaho.govtrabaho.workers.dev

> GovTrabaho is an independent project. It is **not affiliated with or endorsed by the Civil Service Commission** or any government agency. Always check which form version your target agency requires.

## How the app is organised

GovTrabaho is growing from a single PDS builder into a set of tools for applying to government jobs. The flow is modelled on online document editors:

1. **`/`: the landing page.** Full-screen sections that snap into place: the hero, the PDS & WES Builder, how it works, Compare, help, privacy, and about. The header links scroll to them. Separate pages hold the full help (`/help`), privacy statement (`/privacy`) and about (`/about`), each with a link back.
2. **`/pds`: the PDS & WES Builder's documents page.** Start a new PDS, open a `.govtrabaho` file, or search, rename, copy, download and remove the documents kept in this browser.
3. **`/pds/d/<id>/<section>`: the editor.** Its header has the logo (back to all documents) and the document name on the left; on the right, whether the latest changes are in a backup file (No backup yet, Backed up or Backup is old), **Back up** (a new `.govtrabaho` file, optionally protected with a passphrase), **Export**, and the **☰** menu, whose File, Version and Settings tabs switch what it shows. The document name can be changed anytime and is also the name of its `.govtrabaho` file and PDF: saving to a file or opening one names the document after that file. Changes are always saved in the browser automatically. One section is shown at a time; **Export** opens the official form full-screen, where you can switch between the PDS and the Work Experience Sheet, zoom, pan, pick the paper size, print, and export a PDF, an Excel workbook (PDS), a Word document (WES), or a `.govtrabaho` file.
4. **`/compare`: Compare.** A tool of its own, opened from the landing page. Add several `.govtrabaho` files, such as versions of one PDS or several people's, to get one column per file and one row per item of the form. It shows the answers and does not rate them. The files are only read in memory, never stored.

## Status

The **PDS & WES Builder** works from start to finish: every section of the PDS, the Work Experience Sheet, a review step, and print, PDF, and Excel output for all three form versions.

| Feature                                                            | Status  |
| ------------------------------------------------------------------ | ------- |
| Responsive app shell (phone → desktop), EN/FIL                     | ✅      |
| Wizard navigation, version switch (2026/2025/2017)                 | ✅      |
| Autosave in this browser (IndexedDB)                               | ✅      |
| `.govtrabaho` save files (open/save anywhere, optional passphrase) | ✅      |
| Landing page, documents page, document-editor header               | ✅      |
| All PDS sections, validation, photo and e-signature                | ✅      |
| Full-screen preview, print and PDF export (choice of paper size)   | ✅      |
| PDS in capital letters or as typed, chosen per document            | ✅      |
| Continuation sheets (C5–C11) for entries that do not fit           | ✅      |
| PDS as the official Excel workbook (cells, tick boxes, pictures)   | ✅      |
| Work Experience Sheet builder, with PDF and Word export            | ✅      |
| Compare: `.govtrabaho` files side by side                          | ✅      |
| Review step: what is left to fill in and fix, per section          | ✅      |
| PDS as a Word document                                             | Planned |

## Continue anywhere

You always work on the copy in your browser, which saves itself as you type. A `.govtrabaho` file is a backup, and how your PDS travels to another device or storage:

1. **Back up** in the header (or **Menu → File → Back up to a file**, Ctrl/⌘+S) saves a new `.govtrabaho` file with everything up to that moment. Nothing is overwritten in place. On phones you can share it to Drive, Files or Messenger; other browsers download it, and Chrome or Edge on a computer let you pick where.
2. Optionally **protect it with a passphrase** (AES-256-GCM encryption in your browser). There is no way to recover a forgotten passphrase.
3. On any device, **Menu → File → Open** (Ctrl/⌘+O), the **Open a saved file** button, or drag the file onto the page.

The header shows where the document stands: **No backup yet**, **Backed up** (the last file has everything) or **Backup is old** (back up again to include the latest changes); hover over it for details.

If this browser has newer changes than the file you open, GovTrabaho asks whether to use the file, keep this browser's version, or open the file as a separate copy.

## Privacy

- Everything you type stays in your browser (IndexedDB) and in files you choose to save. Nothing is sent to a server.
- No cookies. Preferences (language, paper size) live in `localStorage`.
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
