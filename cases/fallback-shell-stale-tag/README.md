# The old title appears after saving a post

Next.js 16.5.3 with Cache Components and Partial Prefetching. See [vercel/next.js#103950](https://github.com/vercel/next.js/pull/103950).

```sh
npm ci
npm run build
npm start
```

1. Open [Post 1](http://127.0.0.1:3950/posts/first). Click **Edit title**, change “A morning in Oslo” to “A night in Oslo” and click **Save**.
2. The post still says “A morning in Oslo”. Refresh and it says “A night in Oslo”.
3. Edit **Post 2**. The new title appears immediately.

Both saves should show the new title immediately. The [Route Handler](app/revalidate/route.js) updates the title in memory, calls `revalidateTag` with `{ expire: 0 }`, and redirects to the [post](app/posts/%5Bslug%5D/page.jsx).

Use a fresh production build for each run. Stop the server and run `npm run build && npm start` to reset the posts and their caches.
