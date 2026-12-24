// CACHE_COMPONENTS=0 turns both off, to compare.
const enabled = process.env.CACHE_COMPONENTS !== '0'

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: enabled,
  partialPrefetching: enabled,
}
export default nextConfig
