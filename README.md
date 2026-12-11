# HomeBotRadar

Compare, score, and track home robots on [homebotradar.com](https://homebotradar.com).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Comments (local demo)

User comments appear on:

- Robot pages → **Reviews** tab
- News articles → **Discussion** section

Storage is file-based for now (`data/comments.json`). Comments are rendered in HTML for SEO (microdata + JSON-LD). Production will move to Supabase.

Features:

- No account sign-up (username only)
- One reply level per comment
- Staff/admin usernames map to editor profiles with avatar + HomeBotRadar logo
- 500 character limit per comment or reply

### Admin comment usernames

Enter one of these **exact usernames** in the comment form to post as a verified HomeBotRadar editor (avatar + small HR logo next to the name):

| Username | Posts as |
| --- | --- |
| `oguzhan-aydin26` | Ozzy Aydin |
| `chuck-steward26` | Chuck Steward |
| `maya-chen26` | Maya Chen |

Usernames are case-insensitive. Codes live in `config/admin-codes.ts`.

**Do not share these publicly.** They are for internal staff replies only until proper auth exists.

## Email alerts

Homepage email signup is disabled (`siteConfig.features.emailSubscription = false`) until the list is live.

## Social feed

Homepage social teaser and `/feeds` are disabled (`siteConfig.features.socialFeed = false`). Data and components stay in the repo; `/feeds` permanent-redirects to `/news` while the flag is off.

## News content

Markdown sources live in `data/news/`. Rebuild with:

```bash
npm run news:build
```

`predev` / `prebuild` run this automatically.

## Deploy

Standard Next.js deploy (Vercel or similar). Set `NEXT_PUBLIC_SITE_URL` for canonical URLs and OG tags.

Copy `.env.example` to `.env` locally. In Vercel → Project → Settings → Environment Variables, add at minimum:

- `NEXT_PUBLIC_SITE_URL` = `https://homebotradar.com`
- `ADMIN_PASSWORD` = your admin login password
- `ADMIN_SESSION_SECRET` = long random string (32+ chars)
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (comment reads)
- `SUPABASE_SERVICE_ROLE_KEY` (comment writes via `/api/comments`; server-only)

Redeploy after changing env vars.

### Yearly redeploy (January 1)

Robot page titles and meta descriptions include the current year (`lib/robot-seo.ts`, `new Date().getFullYear()`). Pages are generated at build time, so the year only changes on a new build. Redeploy on January 1 so titles stop showing last year.

Ranking titles use a `{year}` token in `data/rankings/*.md`, filled in by `lib/rankings.ts` at build time. A ranking can also set `holidayTitle` and `holidayIntro`; those show only in builds made in November or December (the desk robots gift guide). The January 1 redeploy switches that page back to its normal `title`.

List pages (`/lists/`) use the same `{year}` token in `lib/lists.ts`, and the coming-soon "Waiting" column counts from the build year, so they also need that redeploy. Rows and summaries are computed from `data/robots.ts`; editor notes live in `data/lists/*.md` and are built by `npm run lists:build`.

### GoDaddy DNS → Vercel

1. Vercel project → **Settings → Domains** → add `homebotradar.com` and `www.homebotradar.com`
2. GoDaddy → DNS for the domain:
   - **A** record `@` → IP Vercel shows (often `76.76.21.21`)
   - **CNAME** `www` → `cname.vercel-dns.com`
3. Wait for propagation, then confirm SSL in Vercel

### Admin

- URL: `/admin/login` (middleware protects `/admin/*`)
- Password: `ADMIN_PASSWORD` env var only (no public sign-up)
- Session cookie signed with `ADMIN_SESSION_SECRET`

## Legal pages

Public policy pages for Search and AdSense:

- `/privacy` — Privacy Policy
- `/cookies` — Cookie Policy
- `/terms` — Terms of Service

Footer links appear site-wide. Contact and last-updated dates live in `config/legal.ts`. Review with counsel before production ads go live.
