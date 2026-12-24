# False conditional `use()` error when a server action interrupts a navigation

In `next dev`, the browser console logs React's conditional `use()` error from
the App Router's own `InnerLayoutRouter`. The app never calls `use()`, and the
page renders correctly.

Fix: [vercel/next.js#103852](https://github.com/vercel/next.js/pull/103852)

## Run

Tested with Next.js **16.6.0-canary.30**. Development only.

```sh
npm install
npx playwright install chromium
npm run repro
```

It exits 0 when every run logged the error. By hand: `npm run dev`, open
<http://localhost:3211> and click "Run the sequence". The sequence is in
[`app/controls.tsx`](app/controls.tsx), and [`proxy.ts`](proxy.ts) stands in for
a slow page.

```text
Error: This library called use() to suspend in a previous render but did not call use() when it finished. This indicates an incorrect use of use().
    at InnerLayoutRouter
```

## Results

Three runs each, one thing changed at a time.

| Setup | Runs with the error |
| --- | --- |
| As committed (Turbopack) | 3 of 3 |
| webpack (`WEBPACK=1`) | 3 of 3 |
| Cache Components off (`CACHE_COMPONENTS=0`) | 3 of 3 |
| Two items visited instead of five | 0 of 3 |
| No server action | 0 of 3 |
| Navigation response not held | 0 of 3 |

## Expected

No error: the app has no conditional `use()`.
