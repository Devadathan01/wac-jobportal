# Claude AI Development Strategy – WAC Job Portal (Next.js)

## Overview

Technologies used:

* Next.js (App Router)
* Tailwind CSS v4
* **Supabase** (PostgreSQL backend — replaced localStorage)
* GSAP + ScrollTrigger (selective animations)
* Lenis (smooth scroll)

---

## Supabase Integration (Backend Migration)

### Why Supabase?

The project migrated from localStorage to Supabase to achieve:

* **Real persistence**: Data survives across devices and browser clears
* **Multi-user support**: Saved jobs tracked per session, applications stored server-side
* **Scalability**: PostgreSQL database with real foreign keys, constraints, and indexes
* **No custom backend**: Supabase provides database + REST API + auth — zero server code needed

### What Changed

| Before (localStorage) | After (Supabase) |
|---|---|
| `JSON.parse(localStorage.getItem(...))` | `supabase.from('jobs').select('*')` |
| Sync function calls | Async/await throughout |
| Data lost on clear | Persistent PostgreSQL database |
| No multi-device | Session-based saved jobs |

### Database Schema

5 tables: `jobs`, `applications`, `admins`, `saved_jobs`, `newsletter`

* `jobs` — id (uuid), title, company, location, type, category, salary, description, created_at
* `applications` — id, job_id (FK → jobs), name, email, resume, cover_letter, created_at
* `admins` — id, username (unique), password, created_at
* `saved_jobs` — id, job_id (FK → jobs), session_id, created_at, unique(job_id, session_id)
* `newsletter` — id, email (unique), created_at

Default admin `admin/1234` seeded via SQL.

### Implementation

* `lib/supabase.ts` — Supabase client singleton using env vars
* `lib/storage.ts` — All functions now async, calling Supabase instead of localStorage
* Every page `useEffect` updated from sync calls to `async/await` or `.then()`
* Admin session still in localStorage (lightweight — just `{id, username}`)
* Recently viewed still in localStorage (ephemeral, per-device)
* Saved jobs use a `session_id` (UUID stored in localStorage) to identify the browser

---

## Core Features

* Job listing, search, filters, saved jobs, applications, recently viewed
* Admin auth, job CRUD, admin management, applicant tracking
* Blog listing + detail, newsletter subscription
* GSAP ScrollTrigger animations (hero, jobs section, blog section, CTA)
* Lenis smooth scroll with route-change reset

---

## Role of AI (Claude)

System architect, UI/UX designer, development assistant, animation engineer, accessibility auditor, QA tester, backend migration engineer, code reviewer.
