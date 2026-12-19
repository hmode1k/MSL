# MSL — Minecraft Server List

A search-friendly Minecraft server directory built with Next.js, TypeScript, and Tailwind CSS.

## Current status

The first UI foundation is in place. The homepage includes responsive layouts, demo server cards, search, multi-select tags, Java/Bedrock filters, online-only filtering, sorting, and copy-address interactions.

**All current server entries are illustrative demo data.** The `.example` addresses are intentionally non-functional placeholders, not real servers. Replace them with verified listings before publishing the directory publicly.

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS (with a custom CSS design system)
- Lucide icons
- Local typed demo data for now; no database or secrets required

## Run locally

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Planned milestones

1. **Foundation and directory UI** — current milestone.
2. Server detail routes and reusable category/filter URLs.
3. Choose and integrate a server status provider with caching and sensible rate limits.
4. Database and moderated server submissions (after selecting a separate Supabase project).
5. SEO: canonical URLs, sitemap, robots rules, structured data where appropriate, and useful indexable category pages.
6. Deployment, performance checks, and ad integration after reviewing provider and hosting terms.

## Project principles

- No database or paid API required for the initial UI.
- Treat external status as cached, fallible data; never ping every server on every page request.
- Validate and moderate submitted listings.
- Avoid invented traffic, rankings, server counts, or online-status claims.
- Keep ads unobtrusive and avoid placing them where they interfere with copying a server address.
- MSL is an independent project and is not affiliated with Mojang or Microsoft.
