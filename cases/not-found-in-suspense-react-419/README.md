# not-found-in-suspense-react-419

Minimal reproduction: after a page calls `notFound()` under `<Suspense>`, the
first `<Link>` click away from its not-found page raises React error #419 as
an uncaught page error, in production.

The error does not appear when the page loads. It appears only when the
not-found page was loaded directly (a document request) and the visitor then
navigates away with a `<Link>`. A probe that loads the page and watches for
errors sees none.

## App shape

- `cacheComponents: true`, `partialPrefetching: true`
- `app/streamed/[id]/page.tsx`: lists one id in `generateStaticParams`; a
  component under `<Suspense>` awaits `params` and calls `notFound()` for any
  other id
- `app/blocking/[id]/page.tsx` (control): the same, with no `<Suspense>`
- `app/not-found.tsx`: a `<Link href="/">`

## Run

```bash
pnpm install
pnpm reproduce
```

`run.mjs` runs `next build`, serves it with `next start`, and for each
scenario counts the page errors before and after the click, over three fresh
browser contexts. `node run.mjs <text>` runs only the scenarios whose name
contains `<text>`; `RUNS=10 node run.mjs` repeats more.

By hand: `pnpm build && pnpm start`, open `/streamed/missing` in a new tab
with the console open, wait for "Page not found", click "Back to the home
page".

## Result

Next.js 16.6.0-canary.16 and 16.4.0 (identical), React 19.3.1, Playwright
1.61.1, Chromium. Two #419 errors per click.

| Scenario | Page errors before the click | Page errors after the click |
| --- | --- | --- |
| Streamed: load unknown id, wait 5 s, no click | 0 | 0 |
| Streamed: load unknown id, click the Link home | 0 | **6 over 3 runs** (#419) |
| Streamed: reach unknown id by Link, then click the Link home | 0 | 0 |
| Blocking (control): load unknown id, click the Link home | 0 | 0 |

```text
Error: Minified React error #419; visit https://react.dev/errors/419 for the
full message or use the non-minified dev environment for full errors and
additional helpful warnings.
```

Both routes answer the first request for an unknown id with status 200 and
later requests for the same id with 404. The error follows the click in both
cases: the three runs of a scenario share one server, so the second and third
load a 404 document.

## What is known

- The document for `/streamed/missing` carries the boundary as one the server
  did not finish, with the digest `NEXT_HTTP_ERROR_FALLBACK;404`. The client
  renders the not-found page from it without an error.
- React reports a boundary the server did not finish as a recoverable error
  (#419). Next.js's `onRecoverableError` passes recoverable errors to the
  global error handler, except the bail-out-to-client-rendering error and #419
  during an `instant()` test. A `notFound()` digest is not among the
  exceptions.
- Not known: why the report is raised at the first navigation and not at
  hydration.

## Expected

Navigating away from a not-found page raises no page error, however the page
was reached. `notFound()` under `<Suspense>` is a supported way to answer an
unknown id after the shell has been sent.

## Workaround

Call `notFound()` with no `<Suspense>` above it (the control route). The
route then waits for its data before sending anything.
