# Branching and release workflow

GovTrabaho uses three kinds of branches, so unfinished work never reaches production and CI only runs
when it matters.

```
feature/<name> ─┐  commit locally, run `npm run verify`
fix/<name>     ─┼─ pull request (squash) ──► staging ──► preview: staging-govtrabaho.govtrabaho.workers.dev
docs/<name>    ─┤                              │          (check it: npm run test:e2e:staging)
chore/<name>   ─┘                              │
                                               │ pull request "Release vX.Y.Z" (merge commit)
                                               ▼
                                             main ──► production: govtrabaho.govtrabaho.workers.dev
                                               │      tag vX.Y.Z + GitHub release
hotfix/<name> ── pull request ──► main, then merge main back into staging
```

## Branches

| Branch                                 | Purpose                                                                                                                                                                                  | Deploys to                                                            | Rules                                                                                                                                                                                                                                                                         |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main`                                 | **Production.** What users see.                                                                                                                                                          | https://govtrabaho.govtrabaho.workers.dev                             | **Protected:** changes only through a pull request from `staging` (or a `hotfix/` branch). Required checks: "Typecheck, lint, unit tests, build" and "End-to-end (6 screen sizes + accessibility)". No direct pushes, force-pushes or deletion, for anyone, including admins. |
| `staging`                              | **Pre-deployment.** Finished features collect here and are tested together before a release. This is the repository's **default branch**, so new pull requests and Dependabot target it. | Cloudflare preview: https://staging-govtrabaho.govtrabaho.workers.dev | Changes through pull requests from work branches.                                                                                                                                                                                                                             |
| `feature/…` `fix/…` `docs/…` `chore/…` | Work in progress, one topic per branch                                                                                                                                                   | Nothing by default (see [Cloudflare](#cloudflare))                    | Short-lived, deleted after merging                                                                                                                                                                                                                                            |
| `hotfix/…`                             | Urgent production fix                                                                                                                                                                    | Production, after merging into `main`                                 | Branch from `main`, merge back into `staging` afterwards                                                                                                                                                                                                                      |

Name branches with a prefix and a short kebab-case description, for example
`feature/family-background`, `fix/date-picker-ios`, `docs/branching`.

## 1. Work on a feature

```bash
git switch staging && git pull
git switch -c feature/family-background

# …work…
git add -A && git commit -m "Add spouse and parents fields"     # commit as often as you like, locally
npm run verify                                                   # typecheck, lint, format, unit, e2e (phone + desktop)

git push -u origin feature/family-background                     # push when the feature is ready
gh pr create --base staging --fill                               # open the pull request into staging
```

- **Don't push after every commit.** Pushing doesn't run CI on work branches. Push when the feature is ready
  for review, or to back up your work.
- The pull request into `staging` runs the **quick CI tier** (below). Fix anything that fails, then push again.
- **Merge with "Squash and merge"**, so each feature is one commit on `staging`. Delete the branch afterwards.

```bash
gh pr merge --squash --delete-branch
```

## 2. Test on staging

Cloudflare builds `staging` after every merge (about 2 minutes). Check the preview like a user would, and
run the full end-to-end suite against it:

```bash
npm run test:e2e:staging
```

Collect several features on `staging` before releasing. There's no need to release each one separately.

## 3. Release to production

```bash
git switch staging && git pull
npm version minor --no-git-tag-version      # or patch / major (bumps package.json and the lockfile)
git commit -am "Release v0.3.0"
git push

gh pr create --base main --head staging --title "Release v0.3.0" --body "What's new: …"
```

- The pull request into `main` runs the **full CI tier**. Branch protection only allows merging when it passes.
- **Merge with "Create a merge commit"**, not squash, so `staging` and `main` keep the same history:

```bash
gh pr merge --merge
git switch main && git pull
git tag v0.3.0 && git push origin v0.3.0
gh release create v0.3.0 --generate-notes
npm run test:e2e:prod        # after Cloudflare finishes the production deploy

# Bring staging level with main (it lacks the release merge commit)
git switch staging && git merge --ff-only origin/main && git push
```

Versions follow [semantic versioning](https://semver.org/): **patch** for fixes, **minor** for new features,
**major** for breaking changes, such as a save-file format that older versions can't open.

## 4. Hotfix (urgent production bug)

```bash
git switch main && git pull
git switch -c hotfix/save-dialog-crash
# …fix, commit, npm run verify…
gh pr create --base main --fill            # full CI tier
gh pr merge --merge --delete-branch

git switch staging && git pull && git merge origin/main && git push   # keep staging up to date
```

Tag and release the hotfix as a patch version (for example `v0.3.1`), as in step 3.

## CI: what runs where

| When                           | Workflow         | Runs                                                                                                                                                                                               | Time   |
| ------------------------------ | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Push to a work branch          | none             | Run `npm run verify` locally                                                                                                                                                                       | –      |
| Pull request → `staging`       | `ci-staging.yml` | Typecheck, lint, format, unit tests, build, e2e on **2 screen sizes** (phone 360 px + desktop 1920 px). **Skipped** for pull requests that only change Markdown, `LICENSE`, or issue/PR templates. | ~2 min |
| Pull request → `main`          | `ci-release.yml` | Everything, e2e on **all 6 screen sizes** with accessibility checks. Never skipped (it's a required check).                                                                                        | ~4 min |
| Merge into `staging` or `main` | none             | Cloudflare builds and deploys                                                                                                                                                                      | ~2 min |

Both workflows can also be started by hand from the GitHub **Actions** tab ("Run workflow").

Local commands:

| Command                    | What it does                                                                 |
| -------------------------- | ---------------------------------------------------------------------------- |
| `npm run check`            | Typecheck, lint, format check, unit tests                                    |
| `npm run verify`           | `check` plus e2e on phone and desktop. Run it before opening a pull request. |
| `npm run test:e2e`         | e2e on all 6 screen sizes, against a local build                             |
| `npm run test:e2e:staging` | e2e against the staging preview                                              |
| `npm run test:e2e:prod`    | e2e against production                                                       |

## Cloudflare

Cloudflare's Git integration (project `govtrabaho`) deploys:

- **`main` → production** with `npx wrangler deploy`
- **other branches → Worker Previews** with `npx wrangler preview`. Each branch gets a Preview named after
  it, at `<branch>-govtrabaho.govtrabaho.workers.dev`, for example `staging-govtrabaho.govtrabaho.workers.dev`.
  A Preview URL always serves that branch's latest deploy. This needs the (empty) `[previews]` block in
  `wrangler.toml`. The free plan keeps up to 100 Previews and removes the least recently deployed automatically.
- **Preview limitation:** Previews ignore `not_found_handling = "single-page-application"`. The app's routes
  (`/pds/…`, `/privacy`, `/about`) are rewritten to the app by `public/_redirects`, so they work on staging.
  Add any new top-level route there. Unknown addresses show Cloudflare's plain 404 on previews, but the
  app's own "Page not found" in production.

**Recommended setting:** by default every pushed work branch also gets a Cloudflare preview build. To save
build time, limit previews to `staging`:

1. Cloudflare dashboard → **Workers & Pages** → **govtrabaho** → **Settings** → **Build** → **Branch control**.
2. Keep **production branch** = `main`.
3. Under **non-production branch builds**, include only `staging`.

## Commit rules

- Commits are authored by the maintainer's own Git identity.
- **No `Co-Authored-By` lines and no AI or tool attribution** in commits, pull requests, or release notes.
- Never commit real personal data. Use obviously fictional people in tests and screenshots.
