# Self-hosted fonts

Space Grotesk and Space Mono Latin `.woff2` files for `next/font/local`.

Committed here so production builds do not fetch Google Fonts at build time.
Turbopack can fail deploy with `Module not found: @vercel/turbopack-next/internal/font/google/font` when that fetch 404s or flakes.
