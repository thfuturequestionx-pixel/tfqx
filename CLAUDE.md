# TFQX website

Monorepo. `frontend/` is Next.js 16, React 19, Tailwind 4, TypeScript. `backend/` is FastAPI with async pymongo and MongoDB. The frontend proxies `/api/*` and `/files/*` to the backend through `API_URL` (see frontend/next.config.ts). The admin dashboard at `/host` (JWT login) manages projects, enquiries, openings, applications, events and the team. Project, opening, event, team and enquiry content lives in the database, not in code (the team has a built-in fallback list).

## Commands
- Frontend: `cd frontend && npm install`, then `npm run dev`, `npm run lint`, `npm run build`. Set `API_URL=http://localhost:8000`.
- Backend: `cd backend && docker compose up --build` (API on :8000, docs at /docs). Needs backend/.env. Never commit .env files.
- `npm run lint` passes with no errors. Keep it that way.

## Redesign brief
Source of truth: docs/website-content.md (the approved content document).
- Audience: startups and companies first. Students are secondary (Join Us, Openings).
- Positioning: label "Strategy & Analytics Lab". Sentence (12 December 2026): "TFQX is a Strategy & Analytics Lab working across Strategy, Finance, Data & Analytics, and Market & Business Intelligence." (SITE_DESCRIPTION in lib/site.ts) Default title "TFQX | Strategy & Analytics Lab". Never describe TFQX as "student-led", "student-run" or an "informal group"; work is "delivered by our teams". Students are still the audience for Join Us and Openings.
- Home heading (12 December 2026, replacing "One Question. Three Teams. One Project. One Final Answer."): "One Question. Four Verticals. One Integrated Approach." Page text for the hero, Services, About and Join is in docs/website-content.md, word for word.
- Menu (since 9 December 2026, layout modelled on ifsaramjas.com, structure only): logo left; centre links Home, Services, Work, Capital Forum, Events (only once a published event exists: `hasPublishedEvents` in lib/events.ts, cached for 60 seconds so static pages stay static), About, Openings; right a "Join" text link and the "Start a project" button. How We Work and Join Us are in the footer and linked from Home.
- Footer: logo, one-line description, LinkedIn, Instagram, WhatsApp (only when WHATSAPP_URL is set); columns "Our work", "Join", "Partner"; copyright, legal links, disclaimer.
- Sticky bottom bar (components/StickyBar.tsx): "Start a project" and "Join", closable for the browser session, hidden on /contact, /host and the 404 page.
- Home order: hero (status pill, photo carousel from lib/hero-images.ts), logo strips (lib/logos.ts), the four services (2x2), two ways to get involved, "See the work before you start a project" (live counts, CAPABILITY_DECK_URL), latest research, featured work, team, upcoming events, closing band. Every data-driven section hides itself when empty.
- Events (since 9 December 2026): `events` collection (backend/app/routers/events.py; draft or published; times stored in UTC, entered and shown in India time, IST) managed in the /host Events tab; public page /events with All/Upcoming/Past tabs via ?when= (no per-event page; cards have #event-<id> anchors). An empty /events is noindex.
- Contact (/contact, startup view): "Get to know TFQX first" panel (deck button once CAPABILITY_DECK_URL is set), "Worked with" logos (lib/logos.ts), the form unchanged, and a reply-time line once REPLY_TIME in lib/site.ts is set.
- Search forms with filter chips (/openings, Capital Forum archive) start with a plain Search button, so Enter in the search box doesn't "press" the first chip; hidden inputs after the chips carry the other choices without JavaScript.
- Team (since 18 December 2026 managed in the /host Team tab): `team` collection (backend/app/routers/team.py; sections leadership, directorate, associate; `vacant` = a "We're hiring" card linking to /openings; published or draft; `order` within a section). GET /api/team is read server-side with a 60-second cache by `getTeamData()` in lib/team.ts and rendered by components/TeamSection.tsx (About) and the Home strip (leadership people only). If the API fails or nothing is published, `FALLBACK_TEAM` in lib/team.ts is shown; once anything is published, the database wins completely. Photos uploaded through POST /api/team/photo are processed server-side (app/images.py: EXIF rotation applied, then square crop biased to the top of portraits, at most 800px, WebP under 150KB, no metadata) and served from /files/ (next/image works through the /files proxy). Site photos under public/team/ get a new file name whenever they change. Seed: backend/scripts/seed_team.py.
- Uploads (since 18 December 2026): every image through POST /api/uploads (project covers, project link images, event images) is cleaned by `clean_image` in app/images.py (upright, longest side at most 1600px, no crop, WebP under ~250KB, no metadata, transparency kept); PDFs are stored unchanged. Images stored before then were not touched and may still carry metadata.
- Capital Forum in light mode: the header, footer and sticky bar take their dark look on a navy-tinted glass (globals.css, `html.light body:has(.cf-theme)`); dark mode and other pages are unchanged.
- Always write the name as "TFQX".
- Student applications stay on the Google Form (lib/apply.ts, later a per-opening apply_url). Leave the unused built-in applications backend alone.

## Decisions (5 December 2026)
1. Openings stay in MongoDB, managed in the /host dashboard (no data file).
2. Four areas, in this order everywhere (12 December 2026, replacing the earlier three-area rule): "Strategy", "Finance", "Data & Analytics", "Market & Business Intelligence" (`AREAS` in lib/api.ts; backend `CategoryName` / `EnquiryArea`). They cover project categories, opening teams (`group`), the enquiry `area`, the Work filter and the host forms. Always the full name "Market & Business Intelligence"; "Market Intelligence" is retired. Since 12 December 2026 the four areas are also the four teams / verticals and services (`TEAMS` = `AREAS`; `SERVICES` in lib/services.tsx has the card titles "Strategy & Business Consulting" and "Finance & Investment Research", used on the cards only). The existing project categories "Analytics" and "Market Intelligence" are renamed in Step 4 with a dry-run migration script.
3. Theme: dark by default for first-time visitors whatever their system setting; the toggle works and the saved choice is remembered; no flash of the wrong theme on load. Since 9 December 2026 the design system is a black/white base with pink glass (it replaced the full-page magenta gradient of 7 December).
4. Team titles: confirmed 12 December 2026 (lib/team.ts). Don't add people or titles the team hasn't supplied.
5. /apply/[id] moves to /openings/[id] in Step 5, with a permanent redirect.
6. No email service: no email sign-up, no auto-reply. The empty Openings state shows a short message plus a LinkedIn link and a general contact link.
7. The contact form keeps the enquiry `type` values (company / student / other) for backward compatibility and defaults to company (Step 7).
8. No domain yet: NEXT_PUBLIC_SITE_URL (fallback http://localhost:3000) drives metadataBase and the sitemap.

## Rules
- Work on the branch the session starts on. Never push to main. One commit per step.
- Never invent content: case studies, numbers, testimonials, client names, emails, phone numbers, team titles. Where content is missing, leave a `TODO(content): ...` comment and either hide the block or show a neutral empty state. No lorem ipsum, no fake data.
- Keep the current look (design system, globals.css):
  - Base: near-black #050505 (dark, the default) or white (light), with one fixed, static layer of soft pink glows (`--glows`) behind the content. No images, no animation.
  - Pink scale `--pink-50` to `--pink-900` (deep #a821ad = 700, link #ffd6f7 = 200, pale #f5c2ee = 300 and #fde7f6 = 100).
  - Capital Forum research uses the blue accent `--research` / `--research-soft` (both themes, from the deck scale `--cf-50` to `--cf-900` plus `--cf-violet`); everything else stays pink.
  - Capital Forum pages (/capital-forum and /capital-forum/[id]) have their own theme from the client's deck (9 December 2026): `app/capital-forum/layout.tsx` wraps them in `.cf-theme` (navy, the same in day and night mode, glass at white 8%, blue-to-violet buttons, `--cf-backdrop` circles replacing the pink glows) and loads DM Sans (`--font-cf-body`, italic as `--font-cf-italic`) and Bodoni Moda 700 (`--font-cf-display`) for those routes only. Bodoni Moda stands in for the deck's Roxborough CF Bold, a paid font that needs a web licence: to switch, point `--font-cf-display` at it in that layout. Page text is in `lib/capital-forum.ts`, word for word from the deck; keep its future tense and never claim anything was published, held or won. The site header, footer and sticky bar stay pink there (solid fill).
  - Glass: `.glass` for blocks, cards and panels (`GLASS_PANEL` and `SectionHeading` in components/SectionHeading.tsx); `.glass-strong` for the header, footer, sticky bar, openings band, apply box and closing band; `.glass-field` for form fields and chips (no second blur). Each has a fallback fill without backdrop-filter.
  - Type: Playfair Display (serif, 400-600) for h1/h2 via `--font-display`; Inter for body and UI; `.eyebrow` for small uppercase labels above headings.
  - Motion: add `reveal` to blocks (cards, panels, step rows, grouped lists; not to single text lines). `components/RevealObserver.tsx` (one IntersectionObserver, in the layout) slides them in from alternate sides and back out when they leave the view. Hidden states only apply after JS adds `.reveal-on`; none under prefers-reduced-motion; a block containing focus is never hidden. Never mark the header, footer or anything sticky.
  - Use the theme variables and these classes; never hard-code colours. Text must pass WCAG AA over the glows in both themes.
- Backend changes must work with existing MongoDB documents. Any data migration is a one-off script in backend/scripts/ that defaults to dry-run and never runs automatically.
- Accessibility: one readable h1, respect prefers-reduced-motion, content visible without JS (reveal and drift classes), labelled form fields, keep the honeypot field named `website`.
- Do not change auth, JWT or rate-limit logic without asking.
- Before finishing a step run `npm run build` and lint (no new errors). For backend changes, run the API and call the changed endpoints.
