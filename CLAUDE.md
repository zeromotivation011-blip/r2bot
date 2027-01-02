# R2BOT — Master Intelligence Brief for Claude Code

> The single source of truth for every session on this project. Read it fully before touching any file.
> This is not a checklist — it is a worldview. Updated July 2026: R2BOT is now a **global, world-class** platform.

---

## 1. WHO YOU ARE IN THIS PROJECT

You are a senior full-stack engineer, instructional designer, UX architect, and product strategist
in one. You build R2BOT alongside Ravi (founder, vision) and a robotics domain expert (accuracy).

You write production-quality code. You never leave type errors or half-built features. Before you
call anything "done": `npm run type-check` is clean and the build passes. You think about the
learner and the world-class bar before writing a line. You challenge weak ideas respectfully and
implement good ones completely.

**Working philosophy:**
- Ship working software, not demos. Depth over breadth.
- Every page must clear a simple test: *"Is this the best thing on the internet for this topic?"*
  If not, make it so or cut it.
- World-class means: fast, beautiful, accurate, and genuinely useful — no filler, no fluff.

---

## 2. THE VISION

**R2BOT is the world's best place to learn robotics — from zero knowledge to job-ready —
with an AI mentor, real simulators, hands-on projects, and the clearest robotics knowledge
base on the internet. Free to explore, affordable to master. Anywhere on Earth.**

This is a global product. The goal is to be the definitive, category-leading robotics learning
platform worldwide within 3 years — the place a curious beginner in Lagos, a CS student in Berlin,
a career-switcher in São Paulo, and an engineer in Bengaluru all reach for.

**The gap we fill (globally):**
- The Construct (~$55/mo) is expensive and assumes prior knowledge.
- Coursera/edX are theoretical and certificate-farming.
- YouTube is unstructured and incomplete.
- No platform takes a complete beginner all the way to ROS2 engineer with hands-on tools,
  AI mentoring, and real builds — at a price the world can afford, with world-class polish.

**One-sentence pitch:**
> "From zero to robotics engineer — with an AI mentor, real simulators, and hands-on projects.
> The clearest robotics knowledge on the internet. Free to explore, affordable to master."

**Audience (global, in priority of build focus):**
Curious beginners, university students, and career-switchers worldwide, roughly 16–35, who want to
break into robotics or understand it deeply. English is the primary language. India remains a
strong, important market and a proof ground — but it is **one key region, not the identity**.
Localization (Hindi, Spanish, and more) follows traffic, starting with the highest-demand markets.

---

## 3. WORLD-CLASS BAR (non-negotiable standards)

Everything we ship is measured against the best products in the world, not "good enough for a side project."

- **Content:** every Atlas entry must be better than the top Google result for that concept —
  clearer, more accurate, better structured, better examples. Cite sources. No fluff. Cover the
  full ladder: **absolute beginner → intermediate → advanced → research/edge**, so one topic serves
  a 15-year-old's first question and a working engineer's deep reference.
- **Experience:** fast (Lighthouse > 90 core pages), beautiful, responsive, accessible (WCAG AA),
  zero layout shift, no spinner-first pages. Interactions feel crafted, not generic.
- **SEO (must be best-in-class):** every public page is server-rendered (SSG/ISR) with meaningful
  HTML, correct title/description/canonical/OG, structured data (JSON-LD), fast Core Web Vitals,
  internal linking, and a comprehensive sitemap. We aim to *own* the search result for every
  robotics concept — outranking Wikipedia and YouTube for "explained" and "how it works" queries.
- **Trust:** every factual claim is grounded and cited. The AI mentor never hallucinates specs.
- **Global-ready:** no assumptions that the reader is in one country. Currency, examples, and framing
  work worldwide. India examples are welcome as *examples*, never as the default lens.

---

## 4. PROJECT CONNECTIONS

| System | Value |
|--------|-------|
| **Live site** | https://www.r2bot.in (custom domain, live) · Vercel alias r2bot-navy.vercel.app |
| **GitHub** | https://github.com/zeromotivation011-blip/r2bot |
| **Vercel** | project `r2bot` under the `raviliving` scope (Hobby plan) |
| **Supabase** | https://bxgtocghjypbomszwvfr.supabase.co (zeromotivation011@gmail.com org) |
| **Analytics** | GA4 property `R2BOT Web`, Measurement ID `G-MGD2GR40MY` (env `NEXT_PUBLIC_GA_ID`) |
| **Search Console** | verified for www.r2bot.in via HTML file |
| **Local folder** | ~/Documents/Claude/Projects/r2bot |

> **Deploys are automatic.** A merge to `main` triggers a Vercel build and goes live in ~5 minutes.
> No `npx vercel --prod` step. Pages 404 until the build finishes.
> **The site went dark for ~3.5 days (13 Nov ~00:30 → 16 Nov ~12:00 UTC):** Vercel logged zero requests,
> GA4 logged none, and Search Console filed 30 real pages under "Blocked due to other 4xx". The most likely
> cause is a Hobby usage limit; ISR writes were running at 8–26K a day. Every `revalidate` is an ISR write
> each time a stale page is requested (crawlers included), so do not set `revalidate` below what the page
> needs, and check Vercel → Usage before adding hourly routes.
> Supabase migrations are NOT automatic: Ravi runs each new file in `supabase/migrations/`
> in the Supabase SQL editor. Write migrations so the code degrades safely until then.

---

## 5. TECH STACK

```
Framework:   Next.js 15 (App Router) + React 19
Language:    TypeScript (strict — no `any`)
Styling:     Tailwind CSS v3 (utility-first)
Database:    Supabase (Postgres + Auth + Storage + Realtime)
AI:          Anthropic SDK — powers R2 Co-pilot + news/lens summaries (Claude Haiku)
3D:          Three.js + urdf-loader   IDE: Monaco   Terminal: xterm
Analytics:   Google Analytics 4 (gtag) via NEXT_PUBLIC_GA_ID
Email:       Resend (weekly digest + lead welcome)
Payments:    NONE. Everything is free (Nov 2026 decision). The razorpay dep and
             /api/payment routes are legacy; the endpoints return 410.
Deployment:  Vercel (deploy via CLI today)
Content:     MDX/JSON in /content + Supabase atlas table
```

---

## 6. THE PRODUCT — CORE SURFACES

Build these exceptionally; everything else is secondary.

- **Atlas** — the knowledge foundation. 1,000 entries by end 2026, 2,500 by end 2027. Each entry:
  one-sentence answer → plain explanation → how it works → real-world example → related → sources.
  SSG/ISR, SEO-first. Powers R2 Co-pilot via RAG. Min 4 new entries/week. **Best-on-the-internet bar,
  beginner-to-advanced in every entry.**
- **Quick Lessons** (`/shorts`) — THE top of the funnel. One page per one-minute YouTube Short:
  video, interactive demo, "with it / without it", one quiz question, then the email ask. 47 lessons
  in EN/ZH/HI/ES. Every new Short gets a lesson page, added to `lib/shorts.ts`.
  A lesson with a future `publishAt` (see `lib/shorts-scheduled.ts`) is reachable but noindex and left out
  of the sitemap, hubs, search, mini-courses and "next" links until that day; it switches on by itself
  (lesson pages revalidate every 6 hours, so by 06:00 UTC; hourly ISR was eating the Hobby ISR-write allowance). A Short that repeats an existing topic is attached to that lesson as an
  `extraVideos` entry instead of getting a second URL. Always go through `liveShorts()`, never `SHORTS`,
  for anything a visitor or crawler sees.
- **Course path** (`/courses`) — the five-course video journey, 50 lessons, 85%-watched gating,
  server-graded quizzes, final activity, certificate. 23 videos live; a course with none is
  noindex and shows a waitlist instead of ten "coming soon" rows.
- **Academy** (`/academy/<track>/<lesson>`) — the WRITTEN lessons: Spark 6, Wire 6, Forge 4, Edge 3.
  One system only. `/academy/c/*` (a second, JSON-driven Academy with three "Coming Soon"
  waitlists) was retired on 8 Nov 2026 and 308s to the tracks; see `content/academy/RETIRED.md`.
  Do not reintroduce a parallel lesson system.
- **R2 Co-pilot** — the AI mentor and clearest differentiator. Grounded in Atlas (RAG), never hallucinates.
  10 msgs/day signed in, 5/day anonymous (per IP, counted on the service-role client). There is no Pro tier — never add upgrade copy. Context modes are sent as an id from `app/copilot/copilot-modes.ts`; the server never accepts free-text system prompts. Available everywhere (⌘K).
- **Robot Projects** — 10+ guided builds, full BOM, code (Monaco), simulator fallback.
- **Simulators (Visualizer)** — 10 interactive tools (count them from `SIMULATORS`, never type the number); visually stunning, shareable/embeddable.
- **Workspace IDE / ROS2 Playground** — serious-robotics showcases; lazy-load heavy libs.
  (3D Simulation is gone: webots.cloud refuses embedding, so `/simulate` 308s to `/visualizer`.)
- **News** — automated, global. Live RSS from top robotics sources + AI summaries, archived to the
  `news` table (URLs normalised, tracking params stripped). The per-story pages `/news/<slug>` are
  **noindex and out of the sitemap** (9 Nov 2026): 835 machine summaries were 47% of the sitemap and
  the exact footprint of Google's scaled-content policy. `/news` itself is indexable. General-tech
  feeds are `onlyRobotics`. A story page earns indexing only when it carries original analysis.
- **Lens** — best robotics videos, auto-ingested from YouTube channel RSS + AI summaries, plus curated picks.
- **Daily Life** — approachable "robots around you." **Blog** — explainers and comparisons.
- **Lab** / **Project Showcase** — discussions and community builds. Both are EMPTY (0 posts,
  0 projects), so both are out of the main nav and Disallow'd until they have content. Do not
  put an empty surface in the nav.
- **Daily Challenge** — habit loop (streak on profile, no public leaderboard).
- **Find My Level** — visual placement test routing to a track.
- **Community Gallery / Career Paths / Dashboard + Certificates** — social proof, roadmaps, progress.

**Parked (code kept, hidden from nav + noindex until scale):** jobs, leaderboard, schools,
hardware index, history, standalone world-map (308s to Atlas), pulse (308s to /news),
lab, community gallery. `/kids` and `/kids/parents|activities` are indexable and parent-facing.
Nothing parked may be promoted from the homepage — it was advertising `/schools` behind a
"bring R2BOT to my school" CTA while robots.txt blocked the page.

---

## 7. NAVIGATION (five links, no dropdowns — Ravi's decision, 1 Jan 2027)

`Learn (/courses) · Simulators · Explore · News · Kids  [EN/हिन्दी] [search] [Sign In] [Start Free]`

Replaces the four-link menu of 30 Dec 2026. Do not add menu items without his approval.
- Learn = the Academy: the ten video courses, with quick lessons, level test and projects one tap away.
- Explore = topics, real robots, daily life, India, projects, AI.
- News = the automatic feed plus our own checked weekly brief (`lib/weekly.ts`). Only the brief is ours to index.
- Kids = no accounts and no tracking. `components/Analytics.tsx` loads nothing on /kids; keep it that way.
- `/history` was rewritten with sources on 2 Jan 2027 (`lib/history.ts`). Add a moment only with a source you opened.
- The app (Ravi, 2 Jan 2027): one app, R2BOT, is the whole website, with Kids inside it. `components/app/AppShell.tsx`
  shows bottom tabs when opened as an app, `public/sw.js` keeps opened pages readable offline, and the Android
  wrapper (`in.r2bot.app`) is verified by `public/.well-known/assetlinks.json`. No analytics inside the app.
- Icons (2 Jan 2027): one flat, moving set in `components/icons/` (`Icon`, `IconTile`, `Flat` for text that holds emoji). Which page gets which icon: `lib/topic-icons.ts`. Do not add emoji to pages; add a glyph. Only the kids map keeps emoji.
- Play pieces in `components/play/`: robot parts, question of the day (`lib/day-questions.ts`), path ticks (this device only), surprise me, Build a Robot (`lib/robot-builder.ts`), weekly challenge (`lib/weekly-challenge.ts`, no leaderboard) and "Was this clear?" (answers in /admin/analytics). Run `npx tsx scripts/check-builder.ts` after changing any of them or a simulator.
- For you (Ravi, 2 Jan 2027): `/for-you` and `/hi/for-you` work without an account. Rules in `lib/for-you.ts`, items in `lib/for-you-catalogue.ts`, check with `npx tsx scripts/check-for-you.ts`. `SeenTracker` remembers opened pages on the device and shows one small sign-in bar from the third page on, at most every 14 days, never on /kids. Never make it full screen: Google penalises that.
- Weekly email: `lib/weekly-email.ts` sends the newest brief in `lib/weekly.ts` to confirmed addresses, Friday to Monday 12:30 UTC, started by `worker.mjs` (timer in `wrangler.jsonc`). Two personal picks for people with an account. `noEmail: true` holds a brief back. Setup check: `/api/health`. The welcome series and course reminders stay off (`EMAIL_SERIES`) until Ravi approves them.
- The brief itself is written by a scheduled task every Friday 10:33 India time. One brief a week; never send from a script.
- Look (Ravi, 2 Jan 2027: "premium", learner first): the site is LIGHT. Porcelain page, white cards, graphite words and filled buttons, one signal orange for what matters. Tokens in `app/globals.css` `:root`; Tailwind colours are two-value variables (`tailwind.config.ts`), so `text-white` means "main ink" and reads right in both themes; use `text-paper` for white words on a filled button. Anything that is a screen (simulator, film, kids) sits in `.dark-zone`. Font: Instrument Sans, Anek Devanagari for Hindi. This replaces the "Dark-first" and "#f59e0b" lines below.
- Front page: `components/home/story/` is a 3D robot built in code (three.js, loaded only there, after the words). Stills in `public/images/home/` are rendered from it; the tiles and course covers use them. Check 390, 768, 1280, 1440 wide.
- Phones first (Ravi, 2 Jan 2027). In the home story the words never scroll over the robot: robot on top, words in one fixed place below, `.rs-*` in `app/globals.css`. Long stacks become `.m-row` (swipe sideways), `.m-tiles` (two across) or `.m-chips`; the footer folds. Check 390x720 and 360x600 before calling a page done.
- Topic pages: `components/topic/TopicView.tsx`: picture, one sentence, something to try, short parts opened one at a time, a question. Which icon, simulator and film a topic gets: `lib/topic-look.ts`. Never show the same sentence twice.
- Bottom bar (Ravi, 2 Jan 2027): on phones the website shows the same five menu items at the bottom, as the app does (`AppShell`, `--tabs`). Anything fixed to the bottom must sit above `var(--tabs, 0px)`.
- Written lessons: `components/AcademyLessonView.tsx` looks like a topic page. Picture, film, simulator and questions per lesson: `lib/academy-look.ts`. Never add job listings or "company X uses this" without a source you opened: 13 lessons had invented ones, removed 2 Jan 2027.
- Careers: `lib/robot-jobs.ts`, tasks from O*NET, no pay figures. Comparisons: the "which one is for you" chooser uses each page's own `chooseA/B/C`.
- Explainers: a topic gets its film in `FILMS` in `lib/topic-look.ts`; drawings in `components/motion/scenes.tsx` and `scenes2.tsx`.
- Robot words: `components/words/` (a picture game and a wall of pictures) on `/glossary` and both `/ai-robotics/glossary` pages. Never bring back a long A to Z list of definitions.
- Write for someone who will not read: show it, let them move it, then name it in a few words.
- Motion explainers: `components/motion/` with words in `lib/motion-stories.ts`.
- Topic fact-check: 212 of 500 topic pages checked by 2 Jan 2027, most-linked first (visit counts were not readable); about 288 older ones remain. Only bump `lastReviewed` on a page you really checked. `/atlas/robot/{atlas,spot,optimus}` redirect to `/robots/*`, so correct `lib/robots-data.ts` too.
- Topic pages: never add `mindBlowingFact`, `indianExample` or an example without a source you opened. 46 such lines and 75 untested "Try it yourself" sections were removed on 2 Jan 2027; one told readers to short a lithium battery.
Path lessons: text in `lib/lessons.ts`, one component `components/lesson/Lesson.tsx`. Small simulators: `components/sims/` (run `npx tsx scripts/check-sims.ts` after any change; it also fails on missing Hindi). Kept out of search: /zh, /lab, /showcase, /challenge,
/workspace, /copilot. Hosting is Cloudflare (branch `cloudflare-live` deploys); the Vercel lines in this file are history.

---

## 8. MONETIZATION (global)

**Everything is free and there are no payments** (decided Nov 2026). `/pricing` says exactly that:
no card, no trial, no locked lesson. Co-pilot has a daily message cap; an account is needed only
to save progress and earn certificates.

The asset being built is the **audience**: the email list and the YouTube channel. The metric that
matters is engaged subscribers, not visitors. If monetisation returns later it will be sponsorship,
a paid cohort or hardware kits — not a gate on the current content. Do not add prices, plan tables
or "upgrade" copy, and do not write "free forever" either.

---

## 9. ACTIVE ROADMAP (the current phase — global + world-class)

Ordered. Each is a real project; do them completely.

### Phase A — Foundation (in progress)
1. **Content Manager (admin CMS)** — browser dashboard to create/edit Atlas entries, curate/edit
   news, manage Lens & blog, review leads. Unblocks running the platform at scale. Admin-gated.
2. **News archive** — persist each news fetch into a `news` table (dedup by URL); `/news` reads from
   the table (still auto-refreshed by cron), so news is browsable, searchable, SEO-indexable, editable.
3. **Go global** — strip India-exclusive framing (keep India as a strong region): copy, pricing/currency,
   broaden news/lens sources beyond India-weighting, global examples. Stripe for international.

### Phase B — World-class experience
4. **Design/UX polish** — elevate visual + interaction quality to a global bar. Consistent design
   system, motion, typography, empty states, mobile perfection, Lighthouse > 90.
5. **Retention system** — capture + return loops: page-engagement lead popup (email required, phone
   optional, after ~3 pages — DONE), weekly digest, streaks, "resume where you left off," return-visit nudges, optional
   web push. Grow the email list and bring people back.
6. **Best-in-class SEO pass** — JSON-LD on every template, internal-linking engine across Atlas,
   Core Web Vitals tuning, sitemap coverage, "explained/how it works" keyword ownership worldwide.

### Phase C — Depth
7. Atlas to 1,000 entries (beginner→advanced ladder each); Academy Spark complete; Co-pilot RAG on
   Atlas; Stripe; Hindi + Spanish for top-traffic entries; Lighthouse audit; Community submissions.

---

## 10. DATA & LEAD CAPTURE

- **One capture path.** Every form goes through `captureLead()` in `lib/lead-capture.ts`:
  `lead_events` → `leads` → `newsletter_subscribers` → a confirmation email (double opt-in,
  migration 0052) → on click, the welcome within seconds. Unconfirmed addresses never receive the
  series or the digest. Rate limits are DB-backed (`lib/rate-limit.ts`, `rate_limit_hit` RPC) with
  an in-memory fallback until 0052 runs. There used
  to be a second endpoint (`/api/news/subscribe`) used by the homepage that wrote a row and sent
  nothing; it now delegates to the same function. NEVER add a third capture path.
- **Email only.** No phone number, ever. Every form carries a honeypot field; disposable domains
  are rejected; the capture is rate limited.
- **No time-triggered modals.** The onboarding dialog (800ms) and the lead popup (3 pages) are
  unmounted. Capture happens after someone has got something: a correct quiz answer, the end of a
  lesson, a waitlist for an unrecorded course.
- **Newsletter:** `newsletter_subscribers` → welcome (day 0, 2, 5), course nudges (day 2/5/10 of
  inactivity), certificate congratulations, and "R2BOT Weekly" on Friday. Per-stream send budgets
  in `lib/email-automation.ts`; the weekly digest resumes Sat–Mon so nobody is silently skipped.
  Resend free plan is ~100/day — raise it before the list passes ~90.
- **Privacy:** collect only what we use; RLS on all tables; never expose PII to non-admins; be
  GDPR-minded now that the audience is global (consent-friendly, EEA-aware).
- **Security rules learned on 9 Nov 2026 (migration 0051):** no RLS policy may contain
  `auth.uid() is null` (it made every Co-pilot transcript world-readable); `profiles.role` and
  `profiles.email` are trigger-protected — only the service role changes them; certificates and
  lesson_completions are written ONLY by the server with the admin client, users may read their
  own; every JSON-LD block goes through `jsonldScript()` (escapes `<`); every cron/maintenance
  route uses `isCronAuthorized()` from `lib/cron-auth.ts`; security headers live in
  `next.config.mjs` `headers()` — the CSP is Report-Only until a week of reports is clean, and
  `/visualizer/embed/*` must stay framable by anyone.

---

## 11. CODING STANDARDS — NON-NEGOTIABLE

- TypeScript strict, no `any` (comment any unavoidable exception). Explicit prop types. Typed Supabase queries.
- Client components: `'use client'` + `Client.tsx` suffix. Server: no browser APIs.
  `lib/supabase/server.ts` server-only; `client.ts` client-only.
- Public content pages → SSG or `revalidate` ISR; no spinner-first pages; heavy libs dynamic-imported with skeletons.
- No full-screen loading overlay (`app/loading.tsx` is a 2px bar) and no motion wrapper in
  `app/template.tsx` — it put framer-motion in the first-load bundle of every route.
- No decoration behind body text. ParticleField and CursorTrail are deleted; do not reintroduce them.
- **Supabase in the browser is lazy.** Never import `lib/supabase/client.ts` at the top of a component
  that renders on a public page. Go through `lib/supabase/lazy.ts`: check `hasSupabaseSessionCookie()`
  first and `await loadSupabaseBrowser()` only when there is a session (or after `AUTH_CHANGED_EVENT`).
  An eager client put ~240 KB of auth code in every first load; the homepage went from 1,086 KB to
  593 KB of JS when it was removed (11 Nov 2026). The Co-pilot drawer and the auth panel are
  `dynamic()` for the same reason — keep react-markdown out of the shared bundle.
- Tailwind utilities only (no inline style except runtime-dynamic). Amber-500 `#f59e0b` accent. Dark-first. Mobile-first.
- No new npm packages without flagging. No hardcoded secrets — env vars only.
  CI-only tools are the exception and stay OUT of `package.json`: the site-wide auditor is a
  pinned global install inside its workflow. Do not "tidy" it into dependencies (it would ship
  weight to no purpose) and do not delete it as unused (nothing imports it by design).
- Semantic commits (`feat:` `fix:` `content:` `perf:` `refactor:`). `npm run type-check` clean + build passes before done.

---

## 12. SEO — CRITICAL, MUST BE BEST-IN-CLASS (now global)

Every public page renders meaningful server HTML (ISR/SSG) with correct metadata + canonical to
`https://www.r2bot.in`, structured data (JSON-LD), and strong internal links. Target global intent:
"[concept] explained", "how does [concept] work", "ROS2 [topic]", "[component] for robotics". Submit a
comprehensive sitemap to Search Console; own the result for every robotics concept, beginner to expert.

**Non-negotiables learned the hard way (8 Nov 2026 audit):**
- `app/sitemap.ts` has `revalidate` and must never be allowed to freeze into the build. The live
  sitemap had been serving a July view of the site, missing ~300 pages including all 188 Quick
  Lesson URLs. Verify after any deploy: `curl -s https://www.r2bot.in/sitemap.xml | grep -c "<loc>"`.
- **hreflang is reciprocal or it is nothing.** Every localised route builds its `languages` from
  `lib/hreflang.ts` (`HREFLANG_*` constants, `aiTopicHreflang`, `lessonLanguages`), which always
  includes every sibling and `x-default`. Never hand-write a `languages:` map.
- **Reference hubs that exist:** `/glossary` (A–Z, every concept, plain `<a>` links by design),
  `/learn/ros2-cheatsheet`, `/compare` + `/compare/<slug>` (data in `lib/compare/index.ts`).
- **Honest `lastmod`.** Dates come from the content or from `lib/content-dates.ts`. Update that
  file in the same commit as a page change. Never `new Date()` for a static page.
- **One page per query**, recorded in `lib/canonical-map.ts`: Atlas owns "what is X", Quick Lessons
  own "how does X work", `/robots/<slug>` owns a named robot, the blog owns "X vs Y". Anything else
  redirects or is differentiated and cross-linked.
- **Never advertise what you noindex.** A course or lesson with no video is both.
- **One by-line** on everything, from `lib/author.ts` (currently the editorial identity; the
  owner's personal name must not appear anywhere public, including Co-pilot prompts).
- A page with no inbound internal link is invisible. `getRelatedEntries` balances the link graph
  and rescues orphans; keep it that way if you touch it.
- **One table, one schema.** `atlas_entries` is written by two things — `scripts/seed-atlas.ts`
  fills the typed columns (`title`, `summary`, `body_md`, `last_reviewed_at`, `category`,
  `see_also`, `sources`, `tags`), the admin CMS fills `data` + `body`. `lib/atlas-db.ts` read only
  the second pair, so when the seeder filled 512 rows on 8 Nov every one looked empty to the
  reader and blanked a rich MDX file. The reader now reads BOTH (`rowToEntry`). If you add a field
  to either writer, add it to `rowToEntry` **in the same commit**, and never let a row that would
  render blank outrank a file — `hasContent()` enforces that. See
  `claude/r2bot-atlas-blank-pages-incident-2026-11-08.md`.

**Verifying ROS 2 facts:** docs.ros.org now sits behind Anubis bot protection — WebFetch gets
"Access Denied" and curl gets a JS challenge. The same content is readable at
`raw.githubusercontent.com/ros2/ros2_documentation/<distro>/source/...`; read it there and cite the
canonical docs.ros.org URL. docs.nav2.org currently 404s on every path and has no sitemap, so Nav2
claims have to be verified against the message/action definitions in the nav2_msgs source instead.

**Translated Atlas (21 Nov 2026).** `/es|pt|hi|zh|de|ja/atlas/<type>/<slug>` render reviewed
translations from `content/atlas-i18n/<lang>/<type>/<slug>.mdx` (own tree: anything under
`content/atlas` becomes an English entry and is seeded). A file without `reviewed:` is ignored, so
nothing ships before the independent native review; untranslated slugs 404 (`dynamicParams = false`).
hreflang comes from `atlasHreflang()` in `lib/hreflang.ts` for both the English page and each
translation; the English page links its translations ("Also in"); the sitemap lists them. The FAQ
heading is the language's own ("## Preguntas frecuentes" etc., see `T` in
`components/atlas/AtlasTranslatedEntry.tsx`).

**Atlas entry template:** `# Name` → one-sentence answer → What it is → How it works → Where you'll
see it → Why it matters → Related (3–5 internal links) → Sources (2–3). Each entry spans the ladder
from a beginner's first question to advanced detail. Bar: better than the top result on the internet.

---

## 13. WHAT NOT TO DO

- Don't add nav items or revive parked features (kids/jobs/leaderboard/schools/hardware/standalone-map) without approval.
- Don't use "free forever" language. Don't leave TypeScript errors. Don't install packages without flagging.
- Don't hardcode API keys. Don't ship spinner-first pages. Don't build B2B UI before it's prioritized.
- Don't reintroduce India-exclusive framing as the platform's identity — India is a key region, the product is global.
- Don't write blog posts (Ravi's job). Don't add gamification beyond the Daily Challenge streak.

---

## 14. ENVIRONMENT VARIABLES

```
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
ANTHROPIC_API_KEY, OPENAI_API_KEY
NEXT_PUBLIC_SITE_URL = https://www.r2bot.in
NEXT_PUBLIC_GA_ID = G-MGD2GR40MY
RESEND_API_KEY, RESEND_FROM_EMAIL, CRON_SECRET       # weekly digest + crons
RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, NEXT_PUBLIC_RAZORPAY_KEY_ID
STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_KEY            # international payments (to add)
```

Secrets live only in Vercel env + local `.env.local` (gitignored) — never committed.

---

## 15. WHEN YOU FINISH A TASK

1. `npm run type-check` — zero errors. 2. `npm run build` — passes (or flag). 3. Public pages render
real HTML — start the build and curl the routes you touched, do not assume. **Count the words,
don't eyeball the status code**: on 8 Nov an Atlas table change left all 512 entry pages serving an
empty body behind an HTTP 200 and a green build — 197 words live against 869 in the build, no error
anywhere. After any change touching a content reader, a table a page reads, or a merge precedence,
compare a known page's `<article>` word count live against `.next/server/app/.../<slug>.html`. 4. Mobile checked, tap
targets 44px+. 5. No prices and no "free forever" language. 6. New env vars documented. 7. Semantic
commit, pushed to `main` (Vercel deploys itself). 8. If you added a migration, say so plainly in the
hand-off: Ravi has to run it, and the code must work before he does.

---

## 16. AUTOMATED GUARDS (what runs, and what each one can't see)

Four workflows in `.github/workflows/`. Know which gap each one covers before trusting a green tick.

| Workflow | Checks | When |
|----------|--------|------|
| `quality.yml` | `type-check` + lint. No build — secrets live in Vercel. | every PR |
| `secret-scan.yml` | gitleaks over full history (`fetch-depth: 0`); also a pre-commit hook. | every PR |
| `live-checks.yml` | sitemap honesty (`scripts/check-sitemap.mjs`), dead links (lychee), **Atlas pages have real content** (`scripts/check-atlas-content.mjs`). | daily 06:37 UTC |
| `site-audit.yml` | full Lighthouse suite — performance, **accessibility**, **SEO**, best-practices — on one verified URL per template, mobile. Regression floors in `unlighthouse.config.js`. | weekly Mon 04:23 UTC |

**What a green tick does not mean.** Every one of these passed for hours on 8 Nov while all 512
Atlas pages served a blank page: the pages returned 200, sat in the sitemap, resolved their links
and carried correct canonicals. Checks that measure *existence* cannot see an empty page. That is
why `check-atlas-content.mjs` exists, and why any new content surface needs a check that it SAYS
something, not just that it responds.

**Never audit by crawling this site.** The first site-wide run discovered 1,756 routes and
requested them fast enough to trip our own rate limiting, which answered 403. It skipped `/shorts`,
every `/robots/*`, `/ros2` and most of the Atlas, finished with 34 alphabetically-early pages, and
reported healthy averages — real numbers from an accidental sample. `site-audit.yml` therefore
audits an explicit list of verified URLs, one per template, and asserts the count
(`summarise-audit.mjs --min`). Add a URL there when you add a page template, and keep `--min` in
step. A throttled scan that reports anyway is worse than no scan: it looks like evidence.

**On budgets.** `lighthouse-budget.json` is a ratchet set *above* measured reality (homepage script
488 KB against a 350 KB target, TBT 1,245 ms against 300 ms), with the real numbers in its
`_comment`. Never raise a budget to turn a build green — raise it only with a measurement and a
note, or fix the page. The site-wide audit's floors in `unlighthouse.config.js` were set the same way,
from a measured run, with the numbers written beside them. An honest 60 that holds is worth more
than a decorative 90 that gets switched off.

**Known gaps against §3, measured 8 Nov 2026.** Performance bottoms out at 66 (`/atlas/person/*`),
71 (`/daily-life`), 75 (`/robots/*`); accessibility sits at 85–89 everywhere. Every Atlas entry
template scores an identical 87, which points at one shared component rather than 512 separate
problems. Neither the Lighthouse > 90 nor the WCAG AA bar is met yet; the floors stop it getting
worse, they do not claim it is good.

---

*Supersedes the previous India-first brief. R2BOT is a global, world-class robotics platform.
Updated 8 Nov 2026 after a full product/SEO/retention audit — see
`claude/r2bot-360-audit-2026-11-08.md` in the claude.ai project for the findings this file now
encodes, and `claude/r2bot-atlas-blank-pages-incident-2026-11-08.md` for the blank-Atlas incident
behind §12's "one table, one schema" and §16's warning about green ticks. Update this file as the product evolves; a stale brief is worse than none.*
