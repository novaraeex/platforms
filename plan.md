> You are working inside a cloned copy of `vercel/platforms`.
> This is a Next.js 15 multi-tenant starter that already handles subdomain routing,
> Upstash Redis storage, and a basic admin UI.
> Your job is to transform it into a LinkedIn portfolio generation platform.
> Replace every `{{PLACEHOLDER}}` before starting.

---

## What This Repo Already Gives You (DO NOT REBUILD)

The following are **already working** in the repo. Understand them, then build on top:

| Already Exists | What It Does |
|---|---|
| `middleware.ts` | Detects subdomains, rewrites to internal routes. **Extend, do not replace.** |
| `app/` (App Router) | Next.js 15 App Router structure with tenant routing |
| `components/ui/` | Full shadcn/ui component library. **Use these everywhere.** |
| `lib/` | Redis client and tenant helpers |
| Tailwind v4 | CSS-first config (no `tailwind.config.js`). Uses `@import "tailwindcss"` in CSS. |
| `pnpm` | Package manager. Use `pnpm add`, never `npm install`. |

---

## What You Are Replacing or Gutting

| Existing Code | Action |
|---|---|
| Upstash Redis as primary data store | **Replace with Neon Postgres + Prisma** for portfolio data. Redis can remain for fast subdomain→slug lookups in middleware (see Phase 2). |
| Generic "tenant" pages and admin UI | **Replace** tenant content pages with portfolio rendering. Keep the admin shell. |
| Tenant creation flow (name + emoji) | **Replace** with the 3-step portfolio onboarding flow. |
| `lib/` Redis tenant helpers | **Replace** with Prisma client + portfolio-specific lib modules. |

---

## Project Identity

You are building `{{APP_NAME}}` — a portfolio generation platform.

Users upload their **resume PDF**, optionally connect GitHub,
choose a theme, and receive a live portfolio at `{username}.{{YOUR_DOMAIN}}`.

---

## Non-Negotiable Constraints

1. **Package manager is `pnpm`** throughout. Never use `npm` or `yarn`.
2. **Tailwind v4** — CSS-first. No `tailwind.config.js`. All customization goes in
   `app/globals.css` using `@theme {}` blocks. Import as `@import "tailwindcss"`.
3. **Next.js 15 / React 19** — use `async` Server Components everywhere data is fetched.
   Params are now `Promise<{ slug: string }>` — always `await params`.
4. **Never freely generate portfolio content.** AI is an editor only. It enhances tone,
   compresses, and surfaces achievements. It never fabricates facts.
5. **Schema starts JSON-first.** Store `rawData` and `parsedData` as `Json` in Postgres.
   Do not normalize into relational tables until Phase 4.
6. **TypeScript strict mode** throughout. No `any`. Use `zod` for all runtime validation.
7. **ISR for all portfolio pages.** Never SSR on every request. Set `export const revalidate = 3600`.
8. **Use shadcn/ui primitives** for all UI in onboarding and admin. Do not add Radix UI directly.
9. **Template quality is the product's primary risk.** Treat theme development as senior
   designer work. Every font, spacing, and color decision must be intentional.

---

## Environment Variables

Add these to `.env.local` alongside the existing `KV_REST_API_URL` / `KV_REST_API_TOKEN`:

```
# Keep existing Redis vars (used for fast middleware lookups)
KV_REST_API_URL=
KV_REST_API_TOKEN=

# Add these
DATABASE_URL=                    # Neon Postgres connection string
ANTHROPIC_API_KEY=
BLOB_READ_WRITE_TOKEN=           # Vercel Blob
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
NEXT_PUBLIC_ROOT_DOMAIN={{YOUR_DOMAIN}}
```

---

## Final File Structure

Only show what changes relative to the existing repo. Files marked `[EXISTING]` are kept;
`[MODIFY]` means edit in place; `[NEW]` means create from scratch.

```
├── app/
│   ├── [domain]/               [MODIFY] — rename/repurpose to portfolio renderer
│   │   └── page.tsx            [MODIFY] — render portfolio themes, not tenant content
│   ├── (marketing)/            [NEW]
│   │   └── page.tsx            [NEW] — landing page
│   ├── onboarding/             [NEW]
│   │   ├── page.tsx            [NEW] — step 1: slug + theme picker
│   │   ├── upload/page.tsx     [NEW] — step 2: LinkedIn ZIP upload
│   │   └── github/page.tsx     [NEW] — step 3: GitHub OAuth (skippable)
│   ├── admin/                  [MODIFY] — keep shell, replace tenant CRUD with portfolio list
│   └── api/
│       ├── parse/route.ts      [NEW] — ZIP upload + parse + AI enhance + DB save
│       ├── slug/route.ts       [NEW] — slug availability check
│       ├── photo/route.ts      [NEW] — profile photo upload to Vercel Blob
│       ├── enhance/route.ts    [NEW] — internal AI enhancement endpoint
│       └── revalidate/route.ts [NEW] — on-demand ISR revalidation
├── components/
│   ├── ui/                     [EXISTING] — do not touch
│   └── themes/                 [NEW]
│       ├── minimal/index.tsx   [NEW]
│       ├── engineer/index.tsx  [NEW]
│       └── founder/index.tsx   [NEW]
├── lib/
│   ├── redis.ts                [EXISTING] — keep, add subdomain cache helpers
│   ├── db.ts                   [NEW] — Prisma client singleton
│   ├── parser/
│   │   ├── unzip.ts            [NEW]
│   │   ├── csv.ts              [NEW]
│   │   ├── normalize.ts        [NEW]
│   │   └── schema.ts           [NEW] — Zod PortfolioData schema
│   ├── ai/
│   │   ├── enhance.ts          [NEW]
│   │   └── prompts.ts          [NEW]
│   ├── github.ts               [NEW]
│   └── storage.ts              [NEW] — Vercel Blob helpers
├── prisma/
│   └── schema.prisma           [NEW]
├── middleware.ts               [MODIFY] — extend existing logic, add vanity domain support
└── app/globals.css             [MODIFY] — add @theme blocks for design tokens
```

---

## Phase 1 — Swap Storage & Build the Data Pipeline

**Goal:** Replace Redis as the primary data store with Postgres. Build the ZIP → parse → AI enhance → save pipeline. No UI yet.

### 1.1 Install New Dependencies

```bash
# Database
pnpm add prisma @prisma/client @neondatabase/serverless

# Parsing
pnpm add jszip papaparse
pnpm add -D @types/papaparse

# Validation
pnpm add zod

# AI
pnpm add @anthropic-ai/sdk

# Storage
pnpm add @vercel/blob

# GitHub OAuth
pnpm add arctic
```

Do NOT remove `@upstash/redis` — it stays for fast middleware slug→domain lookups.

### 1.2 Prisma Schema

Create `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DATABASE_URL")
}

model Portfolio {
  id           String   @id @default(cuid())
  slug         String   @unique
  theme        String   @default("minimal")
  photoUrl     String?
  vanityDomain String?  @unique
  editTokenHash String? // hashed, never plaintext

  // JSON-first — normalize in Phase 4
  rawData      Json
  parsedData   Json
  enhancedData Json?
  githubData   Json?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Run: `pnpm prisma generate && pnpm prisma db push`

### 1.3 Prisma Client Singleton — `lib/db.ts`

```ts
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["query"] : [] })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```

### 1.4 Zod Schema — `lib/parser/schema.ts`

```ts
import { z } from "zod"

export const ExperienceSchema = z.object({
  title: z.string(),
  company: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  description: z.string().optional(),
  location: z.string().optional(),
})

export const PortfolioDataSchema = z.object({
  name: z.string(),
  headline: z.string().optional(),
  summary: z.string().optional(),
  location: z.string().optional(),
  email: z.string().optional(),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  skills: z.array(z.string()),
  experience: z.array(ExperienceSchema),
  education: z.array(z.object({
    school: z.string(),
    degree: z.string().optional(),
    field: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  })),
  projects: z.array(z.object({
    title: z.string(),
    description: z.string().optional(),
    url: z.string().optional(),
  })),
  certifications: z.array(z.object({
    name: z.string(),
    issuer: z.string().optional(),
    date: z.string().optional(),
  })),
  recommendations: z.array(z.string()),
})

export type PortfolioData = z.infer<typeof PortfolioDataSchema>
```

### 1.5 Parser — `lib/parser/`

**`unzip.ts`** — accepts `ArrayBuffer`, returns `Map<filename, content>`:

```ts
import JSZip from "jszip"

export async function unzipLinkedIn(buffer: ArrayBuffer): Promise<Map<string, string>> {
  const zip = await JSZip.loadAsync(buffer)
  const files = new Map<string, string>()
  for (const [name, file] of Object.entries(zip.files)) {
    if (!file.dir) files.set(name.split("/").pop()!, await file.async("string"))
  }
  return files
}
```

**`csv.ts`** — wraps PapaParse:

```ts
import Papa from "papaparse"

export function parseCSV<T>(csv: string): T[] {
  return Papa.parse<T>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  }).data
}
```

**`normalize.ts`** — maps LinkedIn CSV filenames to `PortfolioData`. Handle these known
filenames defensively (all optional, empty sections are common):
`Profile.csv`, `Positions.csv`, `Education.csv`, `Skills.csv`, `Projects.csv`,
`Certifications.csv`, `Recommendations Received.csv`.

Every field access must use optional chaining. LinkedIn export format varies by region,
account age, and language. Never assume a column exists.

### 1.6 AI Enhancement — `lib/ai/`

**`lib/ai/prompts.ts`** — all prompts live here, never inline:

```ts
export const ENHANCEMENT_SYSTEM_PROMPT = `
You are a professional technical editor helping developers present their real experience more effectively.

Rules you must follow without exception:
- NEVER add, invent, or fabricate any fact, company, technology, date, or achievement.
- NEVER change job titles, company names, or education details.
- Only rephrase, compress, and elevate language that already exists in the input.
- Transform passive language into active, impact-first statements ONLY when the data supports it.
- Do not infer numbers or metrics not explicitly stated.
- Keep all output factually identical to the input.

Input: a JSON object with shape { summary?, experience[], projects[] }
Output: a JSON object with exactly the same shape and keys. Enhanced text values only.
Return ONLY valid JSON. No markdown fences. No preamble. No explanation.
`
```

**`lib/ai/enhance.ts`** — calls `claude-sonnet-4-20250514`, max_tokens 2000.
Wrap in try/catch. On any failure (timeout, parse error, API error), **return the original
`parsedData` unchanged** — never block portfolio creation because of a failed AI call.
Set a 30-second timeout using `AbortSignal.timeout(30_000)`.

### 1.7 API Routes

**`app/api/parse/route.ts`** — `POST`, `multipart/form-data`:
Fields: `file` (ZIP buffer), `slug` (string), `theme` (string).

Pipeline:

1. Validate `slug` against `/^[a-z0-9-]{3,30}$/` — reject immediately if invalid
2. Check slug availability in Postgres (also check Redis cache)
3. Unzip → parse CSVs → normalize → validate with Zod
4. Call AI enhance (with fallback)
5. Write to Postgres: `{ slug, theme, rawData, parsedData, enhancedData }`
6. Write slug to Redis cache: `SET slug:{slug} "1" EX 86400` (24h TTL)
7. Trigger revalidation: `revalidatePath(\`/\${slug}\`)`
8. Return `{ slug, success: true }`

**`app/api/slug/route.ts`** — `GET ?slug=johndoe`:
Check Redis first (O(1)), fall back to Postgres.
Return `{ available: boolean, reason?: string }`.
Validate: lowercase, alphanumeric + hyphens, 3–30 chars.

**`app/api/photo/route.ts`** — `POST`, `multipart/form-data`:
Fields: `file` (image), `slug`.
Upload to Vercel Blob → update `Portfolio.photoUrl` → `revalidatePath`.
Accept only: `image/jpeg`, `image/png`, `image/webp`. Max 5MB.

---

## Phase 2 — Extend Middleware & Portfolio Rendering

**Goal:** `{slug}.{{YOUR_DOMAIN}}` resolves correctly and renders fast, beautiful portfolios.

### 2.1 Extend `middleware.ts`

The existing middleware already handles subdomain detection. **Modify it**, do not rewrite it.
Add vanity domain resolution before the subdomain check:

```ts
// IMPORTANT: Prisma cannot run in Edge middleware.
// Use Redis for ALL middleware lookups — it's already available.

// Add to existing middleware logic:

// 1. Vanity domain check (check Redis cache first)
const vanitySlug = await redis.get<string>(`vanity:${host}`)
if (vanitySlug) {
  url.pathname = `/portfolio/${vanitySlug}${url.pathname}`
  return NextResponse.rewrite(url)
}

// 2. Existing subdomain logic (keep as-is, just update the rewrite target)
// Change rewrite destination from the old tenant route to `/portfolio/${subdomain}`
```

When a vanity domain is saved, write to Redis: `SET vanity:{domain} {slug} EX 86400`.

### 2.2 Portfolio Page — `app/[domain]/page.tsx`

This file already exists as the tenant page. Replace its content entirely:

```ts
import { notFound } from "next/navigation"
import { prisma } from "@/lib/db"
import type { PortfolioData } from "@/lib/parser/schema"
import { ThemeMinimal } from "@/components/themes/minimal"
import { ThemeEngineer } from "@/components/themes/engineer"
import { ThemeFounder } from "@/components/themes/founder"

// ISR: regenerate at most every hour
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>
}) {
  const { domain } = await params
  const portfolio = await prisma.portfolio.findUnique({ where: { slug: domain } })
  if (!portfolio) return {}
  const data = portfolio.enhancedData as PortfolioData
  return {
    title: `${data.name} — Portfolio`,
    description: data.headline ?? undefined,
    openGraph: { images: portfolio.photoUrl ? [portfolio.photoUrl] : [] },
  }
}

const THEMES = {
  minimal: ThemeMinimal,
  engineer: ThemeEngineer,
  founder: ThemeFounder,
} as const

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ domain: string }>
}) {
  const { domain } = await params
  const portfolio = await prisma.portfolio.findUnique({ where: { slug: domain } })
  if (!portfolio) notFound()

  const data = (portfolio.enhancedData ?? portfolio.parsedData) as PortfolioData
  const Theme = THEMES[portfolio.theme as keyof typeof THEMES] ?? ThemeMinimal

  return (
    <Theme
      data={data}
      photoUrl={portfolio.photoUrl ?? null}
      githubData={portfolio.githubData}
    />
  )
}
```

Also create `app/[domain]/error.tsx` and `app/[domain]/not-found.tsx`.

### 2.3 Theme Architecture

All themes receive the same props interface:

```ts
export interface ThemeProps {
  data: PortfolioData
  photoUrl: string | null
  githubData: unknown | null
}
```

Each theme is a React Server Component. All three must be:

- Fully responsive (mobile-first)
- Accessible: semantic HTML, proper heading hierarchy, visible focus rings
- Lighthouse performance ≥ 90, accessibility ≥ 90

**Tailwind v4 note:** Custom design tokens go in `app/globals.css` using `@theme {}`:

```css
@import "tailwindcss";

@theme {
  --font-display: "DM Serif Display", serif;
  --font-mono: "JetBrains Mono", monospace;
  --color-ink: oklch(15% 0.02 250);
  --color-paper: oklch(97% 0.01 80);
}
```

Use `next/font/google` to load fonts, then reference via CSS variables in `@theme`.

---

**Theme: `minimal`**

- Aesthetic: Swiss editorial — generous whitespace, rigorous typographic hierarchy
- Font: `DM Serif Display` (display) + `JetBrains Mono` (code/meta details)
- Color: warm off-white `#F7F4EE` background, near-black `#1A1A18` text, single accent
  (deep forest green `#2D5016` or terracotta `#B85C2C`)
- Layout: single-column centered, `max-w-[680px]`, large vertical rhythm between sections
- Section order: name/headline → summary → experience → skills → education → projects

**Theme: `engineer`**

- Aesthetic: terminal precision — monospace-heavy, data-forward, dark
- Font: `IBM Plex Mono` throughout (headers bold, body regular)
- Color: dark `#0D1117` background, `#E6EDF3` text, syntax-highlight accents
  (`#58A6FF` blue, `#3FB950` green, `#D29922` yellow)
- Layout: two-column on desktop — sticky left nav with section anchors, scrollable right content
- GitHub contribution data prominently featured if available (language breakdown, top repos)
- Render skills as a monospace grid, experience as structured "log entries"

**Theme: `founder`**

- Aesthetic: modern luxury / startup — bold display, confident, brand-forward
- Font: `Syne` (ultra-bold display, 800 weight) + `Instrument Sans` (light body)
- Color: pure black `#000000` background with a single electric accent — choose ONE:
  amber `#F59E0B`, electric blue `#3B82F6`, or lime `#84CC16`. Use it sparingly.
- Layout: full-bleed hero (name + headline at large scale), asymmetric content sections below,
  experience as large card blocks
- Name should render at `clamp(3rem, 8vw, 7rem)` — make it a statement

---

## Phase 3 — Onboarding UI & GitHub OAuth

**Goal:** Complete, production-quality user-facing flow using existing shadcn/ui components.

### 3.1 Three-Step Onboarding

**Step 1 — `app/onboarding/page.tsx`**

Use shadcn `Input`, `Button`, `Card` components.

- Slug input: debounced 400ms availability check (`/api/slug`). Show green checkmark or
  red error inline. Never fire on empty string.
- Theme picker: 3 cards with `RadioGroup` from shadcn. Each card shows a small static
  preview (screenshot or CSS-only mini-render of the theme's aesthetic).
- "Continue" button disabled until valid slug is selected.
- On submit: store `{ slug, theme }` in a cookie (httpOnly, SameSite=Lax, 1h TTL).

**Step 2 — `app/onboarding/upload/page.tsx`**

- Drag-and-drop dropzone (build with native HTML drag events, not a library).
  Accept only `.zip`. Show file name + size after drop.
- On submit: upload with `XMLHttpRequest` (not `fetch`) to show real upload progress.
- Progress UI: use shadcn `Progress` component. Show step labels:
  `"Uploading..."` → `"Parsing LinkedIn data..."` → `"Enhancing with AI..."` → `"Done"`
- On success: redirect to `https://{slug}.{{YOUR_DOMAIN}}`
- On error: show the Zod validation message or a friendly fallback.

**Step 3 — `app/onboarding/github/page.tsx`** (skippable)

- "Connect GitHub" button + "Skip for now" link (prominent, not buried).
- GitHub OAuth via `arctic`. Implement PKCE. Callback in `app/api/auth/github/route.ts`.
- After auth: fetch from GitHub REST API:
  - `GET /user` — login, avatar_url, bio, followers, public_repos
  - `GET /users/{login}/repos?sort=stars&per_page=6` — top repos
  - Aggregate language bytes across repos for language breakdown
- Store result in `Portfolio.githubData`. Write Redis cache entry.
- After GitHub data is saved (or skipped), offer photo upload:
  - `<input type="file">` with client-side canvas resize to max 800×800 before upload
  - POST to `/api/photo`

### 3.2 GitHub OAuth Details — `lib/github.ts`

Use `arctic`'s GitHub provider with PKCE. Store `state` and `codeVerifier` in secure
httpOnly cookies during the OAuth flow. After fetching data, delete both cookies immediately.
**Never persist OAuth access tokens to the database.**

```ts
export interface GitHubData {
  login: string
  avatarUrl: string
  bio: string | null
  followers: number
  publicRepos: number
  topLanguages: Record<string, number>  // lang → total bytes across public repos
  pinnedRepos: Array<{
    name: string
    description: string | null
    stars: number
    url: string
    language: string | null
  }>
}
```

---

## Phase 4 — Vanity Domains, Updates & Schema Normalization

**Goal:** Users can map their own domain. Portfolios are updatable. Schema is hardened.

### 4.1 Vanity Domain Settings Page

Add `app/settings/[slug]/page.tsx` (accessible via a link on the portfolio or via the admin).

- Input for custom domain (e.g. `drew.dev`)
- On save: update `Portfolio.vanityDomain` in Postgres, write Redis: `SET vanity:{domain} {slug}`
- Show DNS instructions: add a `CNAME` record pointing `drew.dev` → `cname.{{YOUR_DOMAIN}}`
- Optionally: call Vercel Domains API to programmatically add the domain to the project

### 4.2 Portfolio Update Flow

- On initial creation, generate a random edit token. Hash it with `crypto.subtle.digest("SHA-256")`
  and store the **hash** in `Portfolio.editTokenHash`. Never store the raw token.
- Send the raw token to the user via email (use **Resend** for transactional email).
  `pnpm add resend`
- Token allows re-uploading a new ZIP → upsert the same slug → call
  `revalidatePath` to bust ISR cache within ~60 seconds.

### 4.3 Schema Normalization (Now Safe — Real Data In Hand)

By Phase 4 you have real export data from real users and know the edge cases.
Now normalize `parsedData` JSON into relational tables:

```prisma
model Experience {
  id          String    @id @default(cuid())
  portfolioId String
  portfolio   Portfolio @relation(fields: [portfolioId], references: [id])
  title       String
  company     String
  startDate   String
  endDate     String?
  description String?
  location    String?
}
// repeat for Education, Project, Certification
```

Write a migration script that reads existing `parsedData` JSON records and inserts into new tables.
**Keep `rawData` and `parsedData` columns** — do not drop them. They are invaluable for debugging.

---

## Quality Gates — Must Pass Before Each Phase Ships

**Phase 1:**

- [ ] ZIP parser handles missing CSV files gracefully — not all LinkedIn accounts have all sections
- [ ] Zod parse errors are caught and surfaced as human-readable API error messages
- [ ] AI enhancement has 30s `AbortSignal` timeout and falls back to `parsedData` on any failure
- [ ] Slug regex enforced on both client (inline) and API (hard reject)
- [ ] Prisma client does not get instantiated multiple times in dev (singleton pattern)

**Phase 2:**

- [ ] `await params` used everywhere — Next.js 15 params are Promises
- [ ] Middleware does NOT import Prisma (Edge runtime incompatibility)
- [ ] ISR pages load in < 1s on repeat visits (verified via Vercel edge cache headers)
- [ ] All three themes pass Lighthouse performance ≥ 90, accessibility ≥ 90
- [ ] `not-found.tsx` renders a clean 404 with a CTA to create a portfolio

**Phase 3:**

- [ ] GitHub OAuth PKCE flow works end-to-end; no token persisted to DB
- [ ] Upload progress reflects real XHR progress events, not fake steps
- [ ] Slug availability check debounces 400ms and never fires on empty input
- [ ] Cookie containing onboarding state expires after 1 hour

**Phase 4:**

- [ ] Edit token stored only as SHA-256 hash; raw token never touches the DB
- [ ] Vanity domain resolution reads from Redis, never hits Postgres in middleware
- [ ] ISR cache revalidates within 60 seconds of a re-upload

---

## Explicit Anti-Patterns — Never Do These

- **Do not use `npm` or `yarn`** — this repo uses `pnpm`
- **Do not add `tailwind.config.js`** — Tailwind v4 is CSS-first; config lives in `globals.css`
- **Do not call Prisma in `middleware.ts`** — Edge runtime limitation; use Redis for all middleware lookups
- **Do not persist OAuth tokens** to the database
- **Do not let AI generate content** without a structured Zod-validated input schema
- **Do not use `useEffect` for data fetching** in Server Components
- **Do not skip `await params`** in Next.js 15 — params is a Promise, not an object
- **Do not use `JSON.stringify` for DB writes** without first validating with Zod
- **Do not skip error boundaries** — every async Server Component needs a sibling `error.tsx`
- **Do not use Inter, Roboto, or system-ui** as the primary typeface in any theme
- **Do not use purple/violet gradients on white** — this is the most generic AI aesthetic possible
- **Do not stub or lorem ipsum** theme previews — use realistic placeholder names and content

---

## Starting Instructions for the Agent

1. Clone `github.com/vercel/platforms` and open it as your working directory.
2. Read `middleware.ts`, `lib/`, and `app/[domain]/page.tsx` before writing a single line.
   Understand the existing routing before extending it.
3. Begin Phase 1. Do not start Phase 2 until you have tested the full
   ZIP → parse → enhance → Postgres pipeline with a real LinkedIn export file.
4. After Phase 1, test the parser against at least 3 different export ZIPs
   (different career lengths, potential missing sections) before moving on.
5. Treat Phase 2 theme development with the same care as a senior product designer would.
   The template is the product.
