# reproductions

Public minimal repros for bugs and DX friction — **[github.com/aurorascharff/reproductions](https://github.com/aurorascharff/reproductions)**.

Each case is a standalone Next.js app under `cases/<name>/`. Install and run from that directory.

**Layout (this repo should look like this on disk and on GitHub):**

```text
reproductions/
├── README.md
├── docs/
│   └── repro-cookies-opaque-error.png
├── scripts/
│   └── publish-to-github.sh
└── cases/
    ├── next-cookies-opaque-error/   # Next app (own package.json)
    ├── 04-04-2026/                  # Next app
    └── instant-favicon-repro/       # Next app
```

If [github.com/aurorascharff/reproductions](https://github.com/aurorascharff/reproductions) shows a **single** Next app at the **root** (e.g. `app/` next to `package.json` with **no** `cases/`), you are either looking at an **old push** or `git push` was run from a **different folder**. Fix: `cd ~/Documents/Development/reproductions`, run `ls cases` (you should see three directories), then `git add -A && git status`, commit, and `git push`.

## Cases

| Folder | Description | Source |
|--------|-------------|--------|
| [`cases/fallback-shell-stale-tag`](./cases/fallback-shell-stale-tag) | After `revalidateTag(tag, { expire: 0 })`, the first prerendered post still shows its build value on the next request (16.5.3) | [Next.js PR #103950](https://github.com/vercel/next.js/pull/103950) |
| [`cases/action-interrupts-navigation-conditional-use`](./cases/action-interrupts-navigation-conditional-use) | In dev, a server action whose response arrives during a pending navigation makes the App Router log React's false conditional `use()` error (16.6.0-canary.30) | [Next.js PR #103852](https://github.com/vercel/next.js/pull/103852) |
| [`cases/third-party-new-date-missing-stack`](./cases/third-party-new-date-missing-stack) | A third-party Server Component calls `new Date()`; the full debug-prerender terminal stack names the dependency, but the dev overlay loses its frames, including when all frames are shown | Minimal mock dependency |
| [`cases/instant-query-navigation`](./cases/instant-query-navigation) | Query-only Link navigation with a nested request-time region stalls inside `instant()`, despite full prefetching | Minimal production reproduction |
| [`cases/draft-mode-cache-warming-warning`](./cases/draft-mode-cache-warming-warning) | Draft Mode logs an unexpected cache miss for a no-argument, constant cached function when Partial Prefetching is enabled | [Next.js #100680](https://github.com/vercel/next.js/issues/100680) |
| [`cases/cache-warming-miss-zero-arg-reads`](./cases/cache-warming-miss-zero-arg-reads) | In Draft Mode, a `prefetch={true}` link to a page with a no-argument `'use cache'` read logs an unexpected cache miss that blames arguments (16.6.0-canary.16, Partial Prefetching) | Minimal production reproduction |
| [`cases/next-cookies-opaque-error`](./cases/next-cookies-opaque-error) | `cookies()` not awaited → opaque `TypeError` at runtime | Authored for friction log |
| [`cases/04-04-2026`](./cases/04-04-2026) | App router demo: `/` → `/products/[id]`, `cacheComponents` | Mirrored from **[github.com/aurorascharff/04-04-2026](https://github.com/aurorascharff/04-04-2026)** |
| [`cases/instant-favicon-repro`](./cases/instant-favicon-repro) | `app/favicon.ico` vs `unstable_instant` + cache components build failure | Mirrored from **[github.com/aurorascharff/instant-favicon-repro](https://github.com/aurorascharff/instant-favicon-repro)** |
| [`cases/empty-generate-static-params`](./cases/empty-generate-static-params) | `cacheComponents: true` + `generateStaticParams` returning `[]` → 500 + blank screen at request time | Authored for friction log |
| [`cases/force-runtime-prefetch-date-payload`](./cases/force-runtime-prefetch-date-payload) | `unstable_prefetch = 'force-runtime'` + cached navigation payload containing `Date` → noisy `Connection closed` profile streams | Authored for friction log |
| [`cases/not-found-blocking-attribution`](./cases/not-found-blocking-attribution) | `cacheComponents` + root layout `cookies()` → `next build` fails on synthetic `/_not-found` without naming the root layout | Authored for friction log |
| [`cases/allow-runtime-link-list-fanout`](./cases/allow-runtime-link-list-fanout) | `prefetch = 'allow-runtime'` on every link in an unbounded list → one runtime prerender per link on load (N server renders per page view); mirrors next-beats' structure ([live](https://allow-runtime-link-list-fanout.labs.vercel.dev)) | Authored for friction log |
| [`cases/soft-nav-broken-canary-80`](./cases/soft-nav-broken-canary-80) | Soft `<Link>` nav stuck (URL commits, content stays on prev page) on canary builds **after** `16.3.0-canary.80` (React `20260707` upgrade, #95581) — #86151 resurfaced. canary.80 = 100% ok; branch HEAD = 0% ok | Authored for friction log |
| [`cases/metadata-suspense-title-timing`](./cases/metadata-suspense-title-timing) | Static metadata title updates immediately during soft navigation even while an unrelated layout Suspense boundary remains pending for 3s; original late-title report not reproduced on `16.3.1-canary.0` | Authored for friction log |
| [`cases/dynamic-metadata-sibling-title-stale`](./cases/dynamic-metadata-sibling-title-stale) | Dynamic `generateMetadata` title remains stale after sibling `/[slug]` soft navigation on Next.js 16.3.0, even with `prefetch={false}` | Extracted from next16-team-chat |
| [`cases/app-router-hash-back-stale-content`](./cases/app-router-hash-back-stale-content) | Browser Back restores a native fragment URL while App Router leaves the next dynamic route rendered | Extracted from the react.dev App Router migration |
| [`cases/ios-app-router-sticky-header-history`](./cases/ios-app-router-sticky-header-history) | iOS Safari can flash a sticky blurred header when Cache Components restores an inactive route through React Activity | Extracted from the react.dev App Router migration |
| [`cases/use-cache-empties-instant-error-stack`](./cases/use-cache-empties-instant-error-stack) | `use cache` + `generateStaticParams` + `partialPrefetching` → the `instant-shell-url-data` insight fires with an **empty Call Stack** (no user frame); removing `use cache` brings the `await params` frame back. `addErrorContext` isn't cache-aware unlike `applyOwnerStack`. Possibly #96028 | Authored for friction log |
| [`cases/cache-components-nested-scroll-restoration`](./cases/cache-components-nested-scroll-restoration) | A route-owned nested scroller restores while Activity retains the route, but returns at the top after the three-route Cache Components retention window evicts it ([live](https://cache-components-nested-scroll-rest.vercel.app)) | Extracted from next-beats |
| [`cases/ssr-stack-overflow-ignore-listed`](./cases/ssr-stack-overflow-ignore-listed) | Recursive Server Component rendering overflows inside React, but the dev-server log contains only `at ignore-listed frames`; the browser remains blank before returning HTTP 500 | Authored from dxagent reproduction `wrun_41M3Q61B8G0GTAH52E818ZZ92A` |
| [ensureStatic framework follow-ups](./cases/ensure-static-framework-followups) | Five `unstable_ensureStatic` follow-ups: blocking `use(browser())`, duplicate `use(io())` errors, a locationless unused promise, misleading short-cache guidance, and route-hint stage behavior | Extracted from Next.js PR #99171 and Joseph's follow-up notes |
| [`cases/ensure-static-instant-false-empty-prefetch`](./cases/ensure-static-instant-false-empty-prefetch) | `ensureStatic = 'shell'` + `instant = false` + a `cookies()` read without `<Suspense>` → the build passes, the static prefetch is served, but the navigation waits on the server (3 s) as if `ensureStatic` were not set | Found while testing the Keeping pages static guide (Next.js PR #99493) |
| [`cases/use-search-params-suspense-false-positive`](./cases/use-search-params-suspense-false-positive) | Bun logs `CLIENT_HOOK_DYNAMIC` for `useSearchParams()` directly inside `<Suspense>`, still prerenders the route, and exits `0`; the identical Node build is clean | Extracted from agent feedback reports 42 and 43 |
| [`cases/next-code-frame-unicode-panic`](./cases/next-code-frame-unicode-panic) | A long Persian source line makes `next-code-frame` slice through a UTF-8 character boundary and abort the dev server; reproduces with both Turbopack and webpack | Reproduced from Next.js issue #92641 |
| [`cases/use-io-current-time-hydration`](./cases/use-io-current-time-hydration) | PR #99677 `use(io())` + `Date.now()` in a request-rendered Client Component → deterministic hydration mismatch | Extracted from Next.js PR #99677 |
| [`cases/date-hydration-matrix`](./cases/date-hydration-matrix) | Thirteen current-time variants comparing Client and Server Components, `io()`, `connection()`, Suspense, `instant = false`, build failures, and hydration mismatches | Extracted from Next.js PR #99677 |
| [`cases/dynamic-metadata-hydration-gate`](./cases/dynamic-metadata-hydration-gate) | A `connection()` marker inside a client hydration gate does not clear the runtime-data `generateMetadata()` Blocking Route diagnostic; the same marker outside the gate does | Extracted from a Songbook Studio report |
| [`cases/io-cached-prefetch-omission`](./cases/io-cached-prefetch-omission) | Cached content after `io()` is omitted from a full-link prefetch on an otherwise static route, while the same cache without `io()` is instant and `connection()` correctly waits for navigation | Extracted from agent feedback finding 5688 |
| [`cases/non-ascii-redirect-sources`](./cases/non-ascii-redirect-sources) | Compare literal Unicode, ASCII, and encoded redirect sources with curl and browser requests, locally and on Vercel | [Next.js #33470](https://github.com/vercel/next.js/issues/33470), [docs PR #101845](https://github.com/vercel/next.js/pull/101845) |
| [`cases/playwright-route-hides-dev-blocking-route`](./cases/playwright-route-hides-dev-blocking-route) | Any Playwright `route()` makes Chromium send `Cache-Control: no-cache`; `next dev` then bypasses server caches and stops reporting blocking routes, in the terminal, the console and the MCP `get_errors` tool. `next build` still fails | Authored for friction log |
| [`cases/not-found-in-suspense-react-419`](./cases/not-found-in-suspense-react-419) | `notFound()` under `<Suspense>` with Cache Components: after loading the unknown id directly, the first `<Link>` click away from the not-found page raises React error #419 as a page error in production; no error on load, so a load-and-watch probe misses it | Authored for friction log |

Shared assets for READMEs (e.g. screenshots) may live in [`docs/`](./docs/).

## Maintainer: first publish (404 → live repo)

From this folder, with [`gh` CLI](https://cli.github.com/) logged in (`gh auth login`):

```bash
bash scripts/publish-to-github.sh
```

That commits any pending changes, runs `gh repo create reproductions --public … --push` if the repo does not exist yet, otherwise pushes to `origin`.

## Maintainer: later pushes

```bash
cd ~/Documents/Development/reproductions
git add -A
git commit -m "your message"
git push
```

If you still use standalone repos (**[04-04-2026](https://github.com/aurorascharff/04-04-2026)**, **[instant-favicon-repro](https://github.com/aurorascharff/instant-favicon-repro)**), add a README banner pointing here or archive them to avoid drift.
