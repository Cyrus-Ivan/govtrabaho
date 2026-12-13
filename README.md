# GovTrabaho

**A free, open-source, privacy-first builder for the Philippine Personal Data Sheet (CS Form No. 212) and Work Experience Sheet.**

Enter your data once with a guided, mobile-friendly form, then export the official layout for the version your agency asks for: **Revised 2026** (current), **2025**, or **2017**, as PDF, Excel or Word. There are no accounts and no database. Your work stays in your browser and in a save file (`.govtrabaho`) you keep, the way draw.io works.

**Live:** https://govtrabaho.govtrabaho.workers.dev

> GovTrabaho is an independent project. It is **not affiliated with or endorsed by the Civil Service Commission** or any government agency. Always check which form version your target agency requires.

## Status

**Phase 1 (foundation) is done.** The responsive app shell, wizard navigation, version switching, automatic saving to the device, English/Filipino, dark mode, and the privacy page are in place. Form sections, save files, and exports are coming in the next phases.

| Feature                                                    | Status  |
| ---------------------------------------------------------- | ------- |
| Responsive app shell (phone → desktop), EN/FIL, light/dark | ✅      |
| Wizard navigation, version switch (2026/2025/2017)         | ✅      |
| Autosave to this device (IndexedDB)                        | ✅      |
| `.govtrabaho` save files (open/save anywhere)              | Phase 2 |
| All PDS sections, validation, photo and e-signature        | Phase 3 |
| Live preview + PDF export (user-selectable paper size)     | Phase 4 |
| Excel and Word export in the official layout               | Phase 5 |
| Work Experience Sheet builder                              | Phase 6 |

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
| `npm run check`         | Typecheck, lint, format check, unit tests                                                                 |
| `npm test`              | Unit tests (Vitest)                                                                                       |
| `npm run test:e2e:prod` | The same end-to-end tests against the live site (set `PLAYWRIGHT_BASE_URL` to test a preview instead)     |
| `npm run test:e2e`      | End-to-end tests on 6 screen sizes with accessibility checks (run `npx playwright install chromium` once) |

## Hosting

Static site on **Cloudflare Workers** (static assets, free plan) at https://govtrabaho.govtrabaho.workers.dev, deployed automatically from `main`. Every other branch and pull request gets a preview at `https://<version>-govtrabaho.govtrabaho.workers.dev`. See [CONTRIBUTING.md](CONTRIBUTING.md#deployment).

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Cyrus Ivan H. Cruz
