# A fallback shell can reuse a value after its tag expires

Next.js 16.5.3, Cache Components and Partial Prefetching. See [vercel/next.js#103950](https://github.com/vercel/next.js/pull/103950).

```sh
npm ci
npm run build
npm start
```

Open <http://127.0.0.1:3950> and click **Run comparison**. Use a production build: the bug depends on prerendering. To reset, stop the server and run `npm run build && npm start` again.

For each post, the button reads the HTML, calls a [Route Handler](app/revalidate/route.js) that runs `revalidateTag(tag, { expire: 0 })`, then reads the HTML twice. Both posts should get a new ID on the first request after expiration.

Example run (IDs abbreviated):

| Route | Before | First request | Second request |
| --- | --- | --- | --- |
| `/posts/first` | 23f35519 | **23f35519** | 5a3519c0 |
| `/posts/second` | 1ead0871 | 7126a34e | 7126a34e |

The [page](app/posts/%5Bslug%5D/page.jsx) marks each render as `build` or `runtime` outside the cached function. The first post renders at runtime but returns its build ID.

Next.js seeds the fallback shell with the cache of the first page in `generateStaticParams`. The shell doesn't know the slug, so it doesn't read the post or collect its tag. Saving the whole seed lets the shell keep an old copy of that post after the tag expires.
