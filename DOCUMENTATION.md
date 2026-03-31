# WAC Job Portal - Project Documentation

## A. Tech Stack Explanation

### Why Next.js (App Router)?

Next.js was chosen as the foundation for several key reasons:

- **File-based routing**: The App Router provides an intuitive folder-based routing system. Each folder in `app/` automatically becomes a route, eliminating manual route configuration. Dynamic routes like `/jobs/[id]` and `/blog/[id]` are handled natively.
- **Server & Client Components**: The architecture cleanly separates server-rendered layouts (SEO-friendly metadata, static shells) from client-side interactive components (`'use client'` for forms, filters, localStorage access).
- **Built-in optimizations**: Automatic code splitting, font optimization (Inter via `next/font/google`), and image optimization come out of the box.
- **Production-ready**: Next.js provides a battle-tested framework used by companies like Vercel, Netflix, and TikTok. The build output is optimized with static prerendering where possible and dynamic rendering where needed.
- **TypeScript support**: First-class TypeScript integration ensures type safety across the entire codebase.

### Why Tailwind CSS?

- **Utility-first approach**: Enables rapid UI development without context-switching between HTML and CSS files. Every style is co-located with the markup.
- **Design consistency**: Tailwind's constraint-based system (spacing scale, color palette, breakpoints) enforces visual consistency across all pages without manual design tokens.
- **Zero unused CSS**: Tailwind's purge system eliminates unused styles in production, resulting in minimal CSS bundle sizes.
- **Responsive design**: Built-in responsive prefixes (`sm:`, `md:`, `lg:`) make mobile-first responsive design straightforward.
- **Modern features**: Tailwind v4 supports CSS-native features like `@theme` for custom design tokens, `bg-linear-to-*` gradients, and container queries.

### Why Supabase?

The project migrated from localStorage to Supabase for real backend persistence:

- **Real database**: PostgreSQL with proper foreign keys, unique constraints, and UUID primary keys
- **Multi-device**: Data persists across browsers and devices — not tied to a single browser's localStorage
- **Zero server code**: Supabase provides database + auto-generated REST API — no custom backend needed
- **Same API pattern**: `lib/storage.ts` maintains the same function names (`getJobs`, `addJob`, etc.) — just changed from sync to async
- **Default data seeding**: 12 job listings + default admin seeded via SQL on table creation

### Why GSAP + Lenis?

- **GSAP ScrollTrigger**: Viewport-based animation triggers with configurable start/end positions, one-shot modes, GPU-accelerated transforms
- **Lenis**: Lightweight smooth scroll (`lerp: 0.1`) driven by GSAP ticker — provides buttery smooth wheel/trackpad scrolling without breaking sticky headers
- **Clean React integration**: `gsap.context()` for cleanup, singleton Lenis with route-change reset

---

## B. Feature Breakdown

### User Side

#### Job Listing (`/jobs`)

- Displays all jobs in a responsive 3-column grid (1 column on mobile, 2 on tablet, 3 on desktop)
- Each card shows: title, company, location, date, job type badge, salary, and a bookmark button
- Cards feature hover animations (lift + shadow enhancement) with GSAP scroll-triggered entrance

#### Search & Filters

- **Real-time search**: Filters by job title, company name, or description as you type
- **Job Type filter**: Full-time, Part-time, Contract, Remote, Internship
- **Location filter**: Dynamically populated from available job locations
- **Category filter**: Engineering, Design, Data, Marketing, Management
- **Sorting**: Latest, Oldest, A-Z, Z-A
- **Clear all**: One-click filter reset
- Collapsible filter panel to save screen space

#### Job Details (`/jobs/[id]`)

- Dynamic route rendering full job information
- Company icon, title, metadata badges (location, date, category, salary, type)
- Full job description
- Save/bookmark toggle with toast feedback
- Tracks job in "Recently Viewed" via localStorage
- GSAP scroll reveal on content sections

#### Apply System

- Modal form triggered from job detail page
- **Backdrop**: `bg-black/60` with `backdrop-blur-sm` for frosted glass effect
- **Scroll lock**: Body overflow hidden while modal is open, cleaned up on unmount
- **Keyboard support**: Escape key closes modal, click-outside dismisses
- **Close button**: Explicit X button in top-right corner
- **Accessible**: `role="dialog"`, `aria-modal`, `aria-labelledby`, linked labels via `htmlFor`
- Fields: Full Name, Email, Resume Link (URL), Cover Letter
- Toast notification on successful submission

#### Saved Jobs (`/saved`)

- Bookmark any job from cards or detail pages
- Dedicated page showing all saved jobs
- Toggle bookmark on/off with toast feedback
- Persisted in localStorage across sessions

#### Recently Viewed (`/saved` - Recent tab)

- Automatically tracks last 10 viewed job detail pages
- Displayed in a tabbed interface alongside saved jobs
- Most recent appears first
- No duplicate entries (re-viewing moves to top)

#### Blog Preview (Homepage)

- 3 featured blog articles displayed between Latest Jobs and CTA sections
- Cards with category badge, title, description, author, date
- Hover effects matching job cards (lift + shadow)
- "View All Articles" CTA links to full blog page
- GSAP scroll reveal animation

---

### Admin Side

#### Authentication (`/admin/login`)

- Username + password login form
- Default credentials: `admin` / `1234`
- Password visibility toggle
- Session stored in localStorage
- All `/admin/*` routes protected via layout-level auth guard
- Unauthorized access redirects to login page
- Logout clears session and redirects

#### Job CRUD (`/admin/jobs`)

- **List view**: Table with job title, company, location, type, date, and action buttons
- **Add job** (`/admin/jobs/new`): Full form with title, company, location, salary, type, category, description
- **Edit job** (`/admin/jobs/[id]/edit`): Pre-populated form with existing data
- **Delete job**: Confirmation dialog before deletion
- All operations persist to localStorage immediately

#### Admin Management (`/admin/admins`)

- View all admin accounts in card layout
- Add new admin (username + password)
- Duplicate username prevention
- Delete admin with confirmation
- Cannot delete the last remaining admin (safety check)

---

### Systems

#### Application Tracking System (`/admin/applications`)

- Centralized view of all job applications
- Table with applicant name, email, applied job, and date
- **Filter by job**: Dropdown to view applications for a specific position
- **Detail modal**: Click to view full application including resume link and cover letter
- Applications linked to jobs via `jobId`

#### Blog System (`/blog`, `/blog/[id]`)

- Blog listing page with 6 career-focused articles
- Category filter tabs (Career Tips, Industry Trends)
- Blog cards with title, description, author, date, and read time
- Blog detail page with full markdown-style content rendering
- Bold text parsing and section headers
- GSAP staggered scroll reveal on blog grid
- Articles cover: interview prep, remote work, portfolio building, tech skills, salary negotiation, AI in hiring

---

## C. Architecture Explanation

### Folder Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout (Navbar, Footer, Toaster, SmoothScroll)
│   ├── page.tsx                  # Homepage
│   ├── globals.css               # Global styles, animations, Tailwind config
│   ├── jobs/
│   │   ├── page.tsx              # Job listing with search/filters
│   │   └── [id]/page.tsx         # Job detail + apply modal
│   ├── saved/page.tsx            # Saved & recently viewed jobs
│   ├── blog/
│   │   ├── page.tsx              # Blog listing
│   │   └── [id]/page.tsx         # Blog detail
│   └── admin/
│       ├── layout.tsx            # Admin sidebar + auth guard
│       ├── login/page.tsx        # Admin login
│       ├── dashboard/page.tsx    # Admin dashboard
│       ├── jobs/
│       │   ├── page.tsx          # Job management table
│       │   ├── new/page.tsx      # Add new job
│       │   └── [id]/edit/page.tsx # Edit job
│       ├── applications/page.tsx # Application tracking
│       └── admins/page.tsx       # Admin management
├── components/                   # Reusable UI components
│   ├── Navbar.tsx                # Sticky navigation with mobile menu
│   ├── Footer.tsx                # Footer with newsletter subscription + scroll reveal
│   ├── Hero.tsx                  # Hero banner with search + animated counters
│   ├── JobCard.tsx               # Job card with bookmark + enhanced hover
│   ├── Skeleton.tsx              # Loading skeleton components
│   ├── EmptyState.tsx            # Empty state placeholder
│   └── SmoothScroll.tsx          # Lenis smooth scroll singleton + route scroll reset
├── lib/                          # Business logic & data access
│   ├── supabase.ts               # Supabase client singleton
│   ├── storage.ts                # All async CRUD operations (Supabase queries)
│   └── useGsap.ts               # useScrollReveal + useCountUp hooks (GSAP/ScrollTrigger)
└── data/                         # Static/seed data
    ├── jobs.ts                   # Job type definitions + 12 default listings
    └── blogs.ts                  # Blog type definitions + 6 articles
```

### Component Structure

The project follows a clear separation:

1. **Page components** (`app/` directory): Handle routing, data fetching from localStorage, and page-level state. Each page is a `'use client'` component that loads data in `useEffect`.

2. **Shared components** (`components/` directory): Reusable, presentational components that receive data via props. `JobCard`, `Skeleton`, and `EmptyState` are used across multiple pages.

3. **Layout components**: Two distinct layouts:
   - **Root layout** (`app/layout.tsx`): Wraps the public site with Navbar, Footer, toast notifications, and the `SmoothScroll` provider.
   - **Admin layout** (`app/admin/layout.tsx`): Provides sidebar navigation, auth guard, and top bar. Hides on the login page.

4. **Animation layer** (`lib/useGsap.ts`): Custom hooks that wrap GSAP + ScrollTrigger into reusable patterns. Each hook uses `requestAnimationFrame` to defer setup until after layout paint, and `gsap.context()` for automatic cleanup.

### Scroll & Animation Architecture

```
┌──────────────────────────────────────────┐
│         GSAP Ticker (single loop)        │
│  ┌─────────────┐    ┌─────────────────┐  │
│  │   Lenis     │───►│ ScrollTrigger   │  │
│  │  lerp: 0.1  │    │  .update()      │  │
│  └─────────────┘    └─────────────────┘  │
└──────────────────────────────────────────┘
         │
    ┌────┴──────────────────────────────┐
    │  SmoothScroll.tsx (singleton)      │
    │  - Lenis init (once)               │
    │  - GSAP ticker drives Lenis.raf()  │
    │  - Route change → stop + scrollTo(0)│
    │  - ScrollTrigger.refresh()          │
    └───────────────────────────────────┘
```

- **Lenis**: Smooth wheel/trackpad interpolation (`lerp: 0.1`) — no wrapper div, no transform, sticky headers work natively
- **GSAP ticker**: Drives Lenis via stored callback ref for exact removal
- **Route reset**: `lenis.stop()` → instant `scrollTo(0)` → `lenis.start()` → `ScrollTrigger.refresh()`
- **Modal lock**: `body.overflow = 'hidden'` (native scroll is the scroller, so this works directly)

### Data Flow

```
┌─────────────────────────────────────────────────────┐
│                    localStorage                      │
│  ┌──────────┐ ┌──────────────┐ ┌─────────────────┐  │
│  │ wac_jobs │ │ wac_applications │ │ wac_admins    │  │
│  └────┬─────┘ └──────┬───────┘ └───────┬─────────┘  │
│       │              │                 │             │
│  ┌────┴──┐    ┌──────┴──┐     ┌───────┴─────┐      │
│  │ saved │    │ session │     │ newsletter  │      │
│  │ recent│    └─────────┘     └─────────────┘      │
│  └───────┘                                          │
└──────────────────────┬──────────────────────────────┘
                       │
              ┌────────┴────────┐
              │  lib/storage.ts │  ← Single data access layer
              └────────┬────────┘
                       │
         ┌─────────────┼──────────────┐
         │             │              │
    ┌────┴────┐  ┌─────┴─────┐  ┌────┴──────┐
    │ User    │  │ Admin     │  │ Blog      │
    │ Pages   │  │ Pages     │  │ Pages     │
    └─────────┘  └───────────┘  └───────────┘
```

- **`lib/storage.ts`** is the single data access layer. All async Supabase queries go through this module. Every page reads/writes through it.
- **Jobs flow**: Default jobs are seeded on first access. Admin can add/edit/delete. Users browse, search, filter, save, and apply.
- **Applications flow**: Users submit via the apply modal. Applications are stored with a `jobId` reference. Admin views and filters them.
- **Admin flow**: Default admin (`admin/1234`) is seeded on first access. Admins can manage other admins. Session is stored/cleared on login/logout.

---

## D. Key Highlights

### What Makes This Production-Level

- **Type-safe throughout**: Full TypeScript with explicit interfaces for `Job`, `Application`, `Admin`, `Blog`, and `NewsletterSubscription`
- **Robust data layer**: `lib/storage.ts` handles JSON parse errors, missing data, empty arrays, and SSR safety (`typeof window` checks) with automatic fallback to default data
- **Auth protection**: Admin layout performs session validation on every route change and redirects unauthorized users
- **Clean separation of concerns**: Data access (lib), static data (data), UI components (components), and pages (app) are fully separated
- **Real folder structure**: Follows Next.js conventions that scale from prototype to production

### UX Improvements

- **Supabase backend**: Real PostgreSQL persistence — data survives across devices and browser clears
- **Lenis smooth scroll**: Buttery smooth wheel/trackpad scrolling via Lenis (lerp: 0.1) driven by GSAP ticker
- **Scroll-to-top on navigation**: Every route change resets scroll position to (0,0) immediately, then refreshes ScrollTrigger
- **GSAP ScrollTrigger animations**: Sections fade up on scroll with configurable trigger positions (`top 90-95%`)
- **Animated hero counters**: Count-up from 0 when hero enters viewport (0.8s duration, `power2.out` easing), re-triggers on SPA revisit
- **Loading skeletons**: Anatomically-correct placeholders that match the exact shape of loaded content
- **Empty states**: Friendly illustrations and messaging when no results/data exist
- **Toast notifications**: Non-intrusive feedback for save, apply, delete, and subscribe actions
- **Apply modal UX**: Backdrop blur, body overflow lock, Escape key close, click-outside dismiss, accessible ARIA attributes
- **Responsive at every breakpoint**: 1-column mobile, 2-column tablet, 3-column desktop grids
- **Collapsible filters**: Filter panel toggles to avoid overwhelming the UI on mobile
- **Mobile navigation**: Hamburger menu with smooth overlay animation

### Accessibility

- **No blue border issue**: Global `*:focus:not(:focus-visible)` resets browser outlines on mouse clicks only. Keyboard Tab navigation still shows the browser's default `:focus-visible` indicator. Every interactive element uses Tailwind `focus-visible:ring-2 focus-visible:ring-primary` for a custom ring — visible only on keyboard navigation, invisible on mouse clicks.
- **Semantic HTML**: `<nav>`, `<article>`, `<footer>`, `<main>`, `<time>` with `dateTime`, `<form>` with `role="search"`
- **ARIA attributes**: `aria-label`, `aria-hidden`, `aria-expanded`, `aria-current`, `aria-modal`, `aria-labelledby`, `role="dialog"`, `role="tablist"`, `role="tab"`, `aria-selected`
- **Keyboard navigation**: Tab through all interactive elements, Escape to close modals
- **Reduced motion**: `prefers-reduced-motion` media query disables all animations and transitions

### Performance Considerations

- **Single scroll loop**: Lenis driven by GSAP ticker, ScrollTrigger updated on Lenis scroll events
- **Singleton Lenis**: Module-level guard prevents duplicate instances during StrictMode
- **Deferred ScrollTrigger setup**: `useScrollReveal` uses double-`requestAnimationFrame` to defer GSAP setup until after layout is fully painted, preventing miscalculated trigger positions
- **ScrollTrigger refresh on route change**: `ScrollTrigger.refresh()` is called after navigation so trigger positions are recalculated for the new page layout
- **No unnecessary re-renders**: `useMemo` for filtered/sorted job lists, `useCallback` for filter clear functions
- **Static prerendering**: 10 of 14 routes are statically generated at build time (marked `○` in build output)
- **Minimal JS bundle**: Only `'use client'` where interactivity is needed; layouts and metadata remain server-side
- **Optimized font loading**: Inter loaded via `next/font/google` with font-display swap to prevent FOIT
- **Lenis at ~3KB**: Lightweight smooth scroll with negligible bundle impact
- **Tailwind CSS purging**: Only used utility classes ship to production
- **No external API calls**: Zero network latency for data operations
- **`gsap.ticker.lagSmoothing(0)`**: Prevents GSAP from pausing its ticker when the tab is backgrounded, ensuring smooth resumption

---

## E. Bug Fixes & Stabilization Log

### Round 1 — Initial Bugs

#### Skeleton Loader Stuck (Fixed)

Pages used `setTimeout` to delay localStorage reads. Combined with React StrictMode clearing timers on unmount, loading state could get stuck. **Fix**: Removed all `setTimeout` — localStorage is synchronous, loads instantly in `useEffect`.

### Round 2 — GSAP + Scroll Bugs

#### Smooth Scroll Freeze (Fixed — then migrated)

**Lenis iteration 1**: Manual rAF chain leaked frame IDs.
**Lenis iteration 2**: Anonymous ticker callback couldn't be removed (different reference).
**Lenis iteration 3**: Stored callback in ref, fixed cleanup — still had direction-change delay at page boundaries.

**Final solution**: Replaced Lenis entirely with GSAP ScrollSmoother. `ScrollSmoother.create()` + `.kill()` — no manual ticker, no callback references, no double-updates. Direction reversal is instant.

#### Route Change Scroll Position (Fixed — 2 iterations)

**Iteration 1 problem**: `scrollTo(0, { immediate: true })` fired synchronously while React was still rendering the new page — the DOM wasn't painted yet.

**Final fix**: Both the scroll reset AND `ScrollTrigger.refresh()` happen inside a single `requestAnimationFrame` callback, guaranteeing the new page DOM is painted before scroll resets and triggers recalculate.

#### Hero Banner Stuck on Re-visit (Fixed)

**Root cause**: `useScrollReveal` had `[]` dependency array (run once). On SPA navigation back to the homepage, the component remounts but hooks don't re-run because deps haven't changed. The `requestAnimationFrame` + `__gsapCtx` pattern had a race condition: if cleanup fired before the rAF executed, the context was never stored, so `ctx.revert()` was never called — leaving stale ScrollTriggers that conflicted with new ones.

**Fix**: Added `pathname` from `usePathname()` to the dependency array of both `useScrollReveal` and `useCountUp`. On every navigation the effect re-runs: cleanup reverts the old GSAP context, then a fresh one is created. Context is stored in a proper `useRef` instead of a DOM property. Counter's `hasAnimated` is no longer needed — the context revert handles everything.

#### ScrollTrigger Timing — Categories Appearing Late (Fixed — 2 iterations)

**Iteration 1 problem**: Elements were set to `opacity: 0` by `gsap.fromTo()` but inside a `requestAnimationFrame` — creating a 16ms flash where elements were visible at full opacity, then jumped to invisible, then animated in.

**Final fix**: `gsap.set(targets, { y, opacity: 0 })` runs **synchronously** (no rAF) to immediately hide elements. Then a **double** `requestAnimationFrame` (paint frame + layout frame) ensures the browser has fully rendered the page before ScrollTrigger calculates positions. This eliminates both the flash and the late trigger.

#### Blog Stagger Animation Lag (Fixed)

**Root cause**: Same `requestAnimationFrame` flash issue as categories. The initial opacity/transform state was applied async, causing a visible pop.

**Fix**: Same double-rAF pattern with synchronous `gsap.set()` initialization. Stagger reduced to 0.08s for snappier feel.

### Round 3 — Focus & Modal Bugs

#### Hero Counter Speed (Fixed — final)

Duration progression: `2.2s` → `1.0s` → `0.8s`. At 0.8s with `power2.out` easing, 80% of the count completes in the first 400ms — fast enough to feel instant, with a satisfying deceleration at the end.

#### Apply Modal Scroll Lock (Fixed)

**Previous approach**: `body.overflow = 'hidden'` only blocks native scroll. Smooth scroll libraries intercept events at a higher level.

**Lenis fix**: `getLenis()?.stop()/start()` + body overflow.
**Final fix (after migration)**: `getSmoother()?.paused(true/false)` + body overflow. ScrollSmoother's `paused()` method fully freezes content interpolation.

#### Navigation Blue Focus Border (Fixed — 2 iterations)

**Iteration 1 problem**: `*:focus { outline: none }` + `*:focus-visible { outline: none }` killed ALL outlines. Combined with `focus:ring-2` (not `focus-visible:ring-2`), the ring showed on mouse clicks too — not just keyboard.

**Final fix**: CSS uses `*:focus:not(:focus-visible) { outline: none }` — only removes outline on mouse clicks, preserves it for keyboard Tab. All 13 component files updated: `focus:ring-2` → `focus-visible:ring-2`, `focus:outline-none` → `focus-visible:outline-none`, etc. Result: mouse clicks show no ring, Tab key shows the custom primary ring.

#### Job Card Hover Enhancement (Verified)

Cards use `hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/8` with `transition-all duration-300`. Icon scales on hover (`group-hover:scale-105`). Type badges have `ring-1 ring-inset` for depth. Separator border at `border-t border-gray-50`. All transitions are compositor-friendly (transform + opacity only).

### Round 4 — Animation Cleanup

Stripped laggy/forced animations to keep only premium ones:

- **Removed**: Browse by Category stagger, Blog page stagger, Footer pop-in, Job detail slide-up
- **Kept**: Hero fade-up + counters, Latest Jobs section reveal, Blog preview section reveal, CTA section reveal
- All removed sections now render statically with CSS-only hover effects

### Round 5 — Final QA & Polish

#### Scroll Stuck (Final fix)

Migrated from Lenis to GSAP ScrollSmoother. `ScrollSmoother.create()` with singleton guard and `ownsInstance` ref. Cleanup via `.kill()` — no manual ticker or callback management needed.

#### Save/Unsave State (Fixed)

`JobCard` now accepts `onSaveChange` callback. Saved Jobs page re-reads `getSavedJobs()` from localStorage when callback fires, re-derives filtered list, cards disappear/appear instantly.

#### Admin Login Logo (Fixed)

Header logo wrapped in `<Link href="/">` with `hover:opacity-80` transition and `aria-label`.

#### Accessibility Audit (Fixed)

- Blog detail: Added `aria-hidden` to all decorative icons, focus rings on back button and 404 button, `aria-label` on back button, `aria-hidden` on image placeholder
- Admin login: Added `htmlFor`/`id` pairs on username and password inputs
- Jobs filter: Added `htmlFor`/`id` pairs on all 4 filter selects
- Admin applications modal: Added `role="dialog"`, `aria-modal`, `aria-labelledby`, backdrop blur, click-outside dismiss, focus ring on close button, `aria-hidden` on icon
- Admin applications: Changed display-only `<label>` to `<p>` in InfoRow (not linked to inputs)

---

## F. How to Run

### 1. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `supabase-schema.sql` (included in project root) — creates all tables + seeds 12 jobs + default admin
3. Copy your **Project URL** and **anon public key** from Settings → API

### 2. Environment Variables

Create `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your-anon-key
```

### 3. Run

```bash
cd wac-job-portal
npm install
npm run dev
# Open http://localhost:3000
```

Default admin credentials: `admin` / `1234`

---

## G. Backend Integration

### Database Schema

| Table | Key Columns | Notes |
|---|---|---|
| `jobs` | id (uuid PK), title, company, location, type, category, salary, description, created_at | 12 rows seeded |
| `applications` | id, job_id (FK → jobs), name, email, resume, cover_letter, created_at | Cascade delete with job |
| `admins` | id, username (unique), password, created_at | Default: admin/1234 |
| `saved_jobs` | id, job_id (FK → jobs), session_id, unique(job_id, session_id) | Per-browser tracking |
| `newsletter` | id, email (unique), created_at | Duplicate prevention |

### Data Flow

1. **Frontend** calls async functions in `lib/storage.ts`
2. **storage.ts** calls `supabase.from('table').select/insert/update/delete`
3. **Supabase** executes PostgreSQL query, returns JSON
4. **storage.ts** maps `snake_case` rows to `camelCase` TypeScript types
5. **Page component** receives typed data, updates React state

### What Stays in localStorage

- **Admin session** — `{id, username}` object (lightweight, checked on each route)
- **Recently viewed** — array of job IDs (ephemeral, per-device)
- **Session ID** — UUID for saved_jobs tracking (auto-generated per browser)

---

## H. Limitations

- **No password hashing**: Admin passwords stored as plain text in Supabase (demo project)
- **No Supabase Auth**: Uses custom admins table instead of Supabase Auth (simpler for demo)
- **No image uploads**: Resume links are URLs, not file uploads
- **No real-time**: Data changes don't auto-sync across tabs (would need Supabase Realtime subscriptions)
- **Mock statistics**: Hero counters are hardcoded, not derived from actual data
- **No email delivery**: Newsletter subscriptions stored but never sent
- **Session-based saves**: Saved jobs tied to browser UUID — clearing localStorage loses the link
