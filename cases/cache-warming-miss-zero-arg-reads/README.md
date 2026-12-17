# Draft Mode: a full prefetch warns about a cache miss on a no-argument cached read

On Next.js 16.6.0-canary.16, with Cache Components and Partial Prefetching
enabled, a `<Link prefetch={true}>` to a page that awaits a `'use cache'`
function logs "Unexpected cache miss after cache warming phase during
prerendering" on the server whenever the browser holds the Draft Mode cookie.
The cached function takes **no arguments**, so the arguments the message blames
cannot differ.

Related: [`draft-mode-cache-warming-warning`](../draft-mode-cache-warming-warning)
([vercel/next.js#100680](https://github.com/vercel/next.js/issues/100680)) showed
the warning on 16.4.5 from loading a page in Draft Mode, and stopped showing it
on 16.5.0-canary.49. This case is the path that still warns: the prefetch.

## The app

| File | What it holds |
| --- | --- |
| [`lib/data.ts`](lib/data.ts) | `getTeams()`: `'use cache'`, no arguments, waits 200 ms |
| [`app/teams/page.tsx`](app/teams/page.tsx) | awaits `getTeams()` |
| [`app/layout.tsx`](app/layout.tsx) | `<Link href="/teams" prefetch={true}>` on every page |
| [`app/story/page.tsx`](app/story/page.tsx) | a static page to load; it reads nothing |
| [`app/api/draft/route.ts`](app/api/draft/route.ts) | turns Draft Mode on, `?off=1` turns it off |

No database, network request, client component of the app, proxy or test
instrumentation.

## Run

Requires Node.js 20.9 or later. Tested with Next.js **16.6.0-canary.16**, React
**19.2.4**, and a Turbopack production build.

```sh
npm install
npm run build
npm start
```

1. Open <http://localhost:3210/story>. The server logs nothing.
2. Open <http://localhost:3210/api/draft>. It turns Draft Mode on and lands on
   `/story`. Reload `/story`. The Teams link is prefetched and the server logs
   the warning below for `/teams`, a page that was never opened. The first load
   after the redirect does not log it; every reload after it does.
3. Open <http://localhost:3210/api/draft?off=1>. Reloading no longer logs it.

The draft endpoint deliberately has no authorization because this is a local
reproduction. Do not deploy it.

## Automated reproduction

Builds, starts the server on port 3210, and loads `/story` four times in
Chromium under each condition. It exits 0 only when the warning appeared with
Draft Mode on.

```sh
npx playwright install chromium
npm run repro
```

Observed on December 17, 2026:

| Condition | Loads | HTTP status | Cache-miss warnings |
| --- | --- | --- | --- |
| Draft Mode off | 4 | 200 | 0 |
| Draft Mode on | 4 | 200 | 3, all for `/teams` (one per load after the first) |
| Draft Mode off again | 4 | 200 | 0 |

```text
Error: Route "/teams": Unexpected cache miss after cache warming phase during prerendering. This is likely caused by non-deterministic arguments that differ between the cache warming phase and the final prerender phase (e.g. unstable array order). Ensure that arguments passed to cached functions are deterministic.
```

## What each part does

Each row is the same run with one thing changed.

| Change | Warnings with Draft Mode on |
| --- | --- |
| As committed | 3 |
| `partialPrefetching` removed from `next.config.mjs` | 0 |
| `prefetch={true}` removed from the link | 0 |
| Draft Mode off | 0 |

## What the server does

With `NEXT_PRIVATE_DEBUG_CACHE=1` on `next start`, each prefetch in Draft Mode
prints, for the one cache key:

```text
'use cache' registering as intra-request invocation leader [...]
'use cache' leader resolved with generated entry [...]
'use cache' Resume Data Cache entry not found [...] (0 entries)
Error: Route "/teams": Unexpected cache miss after cache warming phase ...
```

The entry is generated, and the final phase then finds the Resume Data Cache
empty (`0 entries`) and reports that as unstable arguments. The key is the same
in every line. With Draft Mode off the prefetch is answered from the route
cache and none of these lines print.

## Expected

No warning. Draft Mode bypassing the cache is expected; a diagnostic that tells
the developer to fix the arguments of a function that has none is not. Either
the prefetch should not run the two-phase prerender in Draft Mode, or the final
phase should not treat a Draft Mode miss as unexpected.

## Where it was first seen

In a larger app the same warning named two static routes while a draft of a
third page was being previewed: the header's `prefetch={true}` links to those
routes were prefetched with the Draft Mode cookie. Proxy rewrites,
`generateStaticParams`, `ensureStatic`, `instant` and metadata were all present
there and none of them is needed.
