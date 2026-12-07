# TFQX website

Monorepo. `frontend/` is Next.js 16, React 19, Tailwind 4, TypeScript. `backend/` is FastAPI with async pymongo and MongoDB. The frontend proxies `/api/*` and `/files/*` to the backend through `API_URL` (see frontend/next.config.ts). The admin dashboard at `/host` (JWT login) manages projects, enquiries, openings and applications. Project, opening and enquiry content lives in the database, not in code.

## Commands
- Frontend: `cd frontend && npm install`, then `npm run dev`, `npm run lint`, `npm run build`. Set `API_URL=http://localhost:8000`.
- Backend: `cd backend && docker compose up --build` (API on :8000, docs at /docs). Needs backend/.env. Never commit .env files.
- `npm run lint` passes with no errors. Keep it that way.

## Redesign brief
Source of truth: docs/website-content.md (the approved content document).
- Audience: startups and companies first. Students are secondary (Join Us, Openings).
- Positioning: TFQX is a student-led Strategy & Analytics Lab. We help startups answer real business questions through strategy, data and market intelligence, delivered by student teams, with structured analysis and evidence-backed recommendations.
- Tagline: "One Question. Three Teams. One Project. One Final Answer."
- Menu: Services, How We Work, Work, Capital Forum, About, Join Us, Openings, plus a "Start a project" button.
- Always write the name as "TFQX".
- Student applications stay on the Google Form (lib/apply.ts, later a per-opening apply_url). Leave the unused built-in applications backend alone.

## Decisions (5 December 2026)
1. Openings stay in MongoDB, managed in the /host dashboard (no data file).
2. Area names are the team names everywhere: "Strategy", "Data & Analytics", "Market & Business Intelligence". Work filters also include "Finance". The existing project categories "Analytics" and "Market Intelligence" are renamed in Step 4 with a dry-run migration script.
3. Theme: dark by default for first-time visitors whatever their system setting; the toggle works and the saved choice is remembered; no flash of the wrong theme on load. Since 7 December 2026 the look is a pink/magenta gradient background (no background video).
4. Team titles: keep what is in the code ("Founding Member" etc.) until the team confirms.
5. /apply/[id] moves to /openings/[id] in Step 5, with a permanent redirect.
6. No email service: no email sign-up, no auto-reply. The empty Openings state shows a short message plus a LinkedIn link and a general contact link.
7. The contact form keeps the enquiry `type` values (company / student / other) for backward compatibility and defaults to company (Step 7).
8. No domain yet: NEXT_PUBLIC_SITE_URL (fallback http://localhost:3000) drives metadataBase and the sitemap.

## Rules
- Work on the branch the session starts on. Never push to main. One commit per step.
- Never invent content: case studies, numbers, testimonials, client names, emails, phone numbers, team titles. Where content is missing, leave a `TODO(content): ...` comment and either hide the block or show a neutral empty state. No lorem ipsum, no fake data.
- Keep the current look: a static pink/magenta diagonal gradient behind the whole site (the client's LinkedIn banner), dark by default with a pale pink and lilac light option. Text sits on translucent panels (`--panel`, `--header`) or directly on the gradient. Use the theme variables in globals.css and the existing components and classes; never hard-code colours. Text on the gradient must pass WCAG AA against its brightest point (the band is drawn at #a821ad for that reason).
- Backend changes must work with existing MongoDB documents. Any data migration is a one-off script in backend/scripts/ that defaults to dry-run and never runs automatically.
- Accessibility: one readable h1, respect prefers-reduced-motion, content visible without JS (reveal and drift classes), labelled form fields, keep the honeypot field named `website`.
- Do not change auth, JWT or rate-limit logic without asking.
- Before finishing a step run `npm run build` and lint (no new errors). For backend changes, run the API and call the changed endpoints.
