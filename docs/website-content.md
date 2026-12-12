Draft for review, 2 December 2026

This document lists the pages of the new TFQX website and what goes on each one. The site is aimed mainly at startups and companies, with TFQX presented as a Strategy & Analytics Lab. Capital Forum gets its own page and is featured on the homepage. The last section lists what we need from the TFQX team to finish the content.

# 1. Positioning

TFQX is an organisation that helps startups answer real business questions through strategy, data and market intelligence. Label: "Strategy & Analytics Lab". Its work is delivered by our teams, with structured analysis and evidence-backed recommendations. (Updated 9 December 2026: TFQX is no longer described as student-led, student-run or an informal group.)

The line at the top of the homepage is the one already used on LinkedIn: "One Question. Three Teams. One Project. One Final Answer." The sentence above goes directly under it. The name is written "TFQX" everywhere.

# 2. Pages

| Page | Address | What it is for |
|---|---|---|
| Home | / | Explains what TFQX does and sends startups to start a project |
| Services | /services | The three services for startups |
| How We Work | /how-we-work | The process, project terms and common questions |
| Work | /work | Projects and case studies (replaces /projects) |
| Capital Forum | /capital-forum | The finance and investment research initiative and its reports |
| About | /about | Story, mission and team |
| Join Us | /join | Why and how to take part, for students |
| Openings | /openings | Current project openings and roles, with a link to apply |
| Events | /events | Workshops, talks, competitions and orientation sessions (listed once there is a published event) |
| Start a Project | /contact | A short form for startups |
| Privacy, Terms, Disclaimer | /privacy, /terms, /disclaimer | Short legal pages |

The menu reads: Home, Services, Work, Capital Forum, Events (once there are events), About, Openings, then a "Join" link and a "Start a project" button. How We Work and Join Us are linked from the footer and from Home. The footer has the logo and one line about TFQX, LinkedIn, Instagram and a WhatsApp community (when there is one), three link columns (Our work; Join; Partner, with the email address once there is one), the copyright and the research disclaimer. A slim bar at the bottom of the screen ("Have a business question?", Start a project, Join) can be closed for the visit. (Updated 9 December 2026.)

# 3. What goes on each page

## Home

- Top section: a pill saying "Applications open" (or "Applications open soon") linking to Openings, the tagline, the positioning sentence and two buttons (Start a project, See our work). **Photos beside it, in a slideshow with captions, are hidden until supplied (lib/hero-images.ts).**
- Logo strips "Where our people have worked" and "Worked with". **Hidden until logos and permission to show them are supplied (lib/logos.ts).**
- Numbers: a short row of figures such as students, colleges, reports published and projects. Only numbers we can back up. Shown directly under the two hero buttons, after a thin divider: up to three large figures with a small label each, then one line saying exactly what they cover and as of when. **Hidden until at least two verified figures and that line are supplied (item 6).**
- What we do: three cards for Strategy, Data & Analytics, and Market & Business Intelligence, one line each, linking to Services.
- One Question. Three Teams.: a short explanation of how a project runs with the three teams.
- See the work before you start a project: cards with the number of reports published, projects delivered and open positions, counted from the live site and shown only above zero, with Start a project and View capability deck buttons. **The deck button is hidden until a link is supplied.**
- Latest research: the three newest Capital Forum reports (cover, area, title, short summary, date) and "Browse the archive". Capital Forum uses a blue accent. Replaces the earlier single "latest report" block.
- Featured work: the first startup case study (until then, projects marked "featured").
- Upcoming events: the next two upcoming published events, with a link to all events. **Hidden when there are none.**
- Two ways to get involved (replaces the short "how we work" block): a numbered row for startups with the four steps (understand your needs, define the scope, agree the deliverables, begin the project) and a Start a project button, and a numbered row for students with the Join Us route (apply, selection, placed in a team, work on a project) and an Apply to join button. **A one- or two-line description under each step is hidden until supplied (items 7, 28 and 29).**
- Who it is for: the kind of startups we help on one side, and a note for students who want to join on the other.
- Team: photos, names and roles.
- Common questions: cost, who works on the project, confidentiality, timeline, what you receive.
- Closing section: a full-width band with "Have a business question? Let's work on it.", one line of text, and two buttons: Start a project and Join the team (to Join Us). The same band closes the About page.

## Services

- A short introduction to what we do for startups.
- Strategy: market entry, expansion, customer acquisition and business model review. We deliver a strategy deck and recommendations.
- Market & Business Intelligence: industry trends, competitors, target markets and customer behaviour. We deliver a market report and competitor map.
- Data & Analytics: performance and financial analysis, dashboards and decision support, using tools such as Excel, SQL and Power BI.
- For each service: example questions we answer, what you receive and a typical timeline.
- A note that most projects use all three teams.
- What we do not do: no investment, legal or tax advice, and no guaranteed outcomes.
- A Start a project button.

## How We Work

- The four steps, each with what happens, what we need from you and what you get, shown as a numbered row for startups with a Start a project button. **What happens, what we need and what you get are hidden until supplied (item 7).**
- The Three Teams: who is on a project team and how the work is checked before it is delivered.
- Project terms: duration, team size, deliverables, cost, confidentiality, who owns the output and how often we update you.
- Examples of deliverables: a strategy deck, an analytical report, a dashboard and a decision framework.
- Common questions.

## Work

- A list of projects that can be filtered by category (Strategy, Finance, Data & Analytics, Market & Business Intelligence) and by type (startup project or TFQX research).
- Each project card shows an image, title, category and a one-line outcome.
- Each project has its own page with the question, our approach, what we delivered, the findings and a quote from the client if we have one.
- There should be a few projects live at launch so the page is not empty.

## Capital Forum

Updated 9 December 2026 from the client's Capital Forum deck. The page text lives in `frontend/src/lib/capital-forum.ts`, word for word from the deck. The deck is a plan, so the page keeps its future tense ("will publish", "proposed", "intend to explore") and never says anything has been published, held or won. Collaborators are "college societies and student organisations".

- Look: the deck's navy with violet-blue circles, DM Sans for text and Bodoni Moda for headings (standing in for the deck's Roxborough CF, which needs a web licence). The same in day and night mode; the site header and footer stay pink.
- Hero: "An initiative by The Future Question Xplained", Capital Forum, the tagline "Perspectives that inform. Insights that shape the future.", the TFQX logo and an "Initiative in progress" chip, then links to each section.
- About Capital Forum (five paragraphs and a pull line), with an "At a glance" box: status, monthly edition (planned), annual magazine, research vertical.
- The Unseen Capital: "Beyond the headlines. Into the analysis.", and six proposed research questions.
- The Capital Forum Monthly: the five planned sections and the annual magazine.
- Collaborate ("Be part of Capital Forum"): contributions from students, collaborations with college societies and student organisations, the five-part collaboration framework, and a "Get in touch" button.
- Reports: the archive with search, area filters with counts, a Newest/Oldest sort and a count line, with the latest report shown larger; the choices are kept in the address (?q=, ?category=, ?sort=) and work without JavaScript. Until the first edition exists it shows "The first edition has not been published yet. Reports will appear here once they are." Each report has its own page: a link back to all reports, title, date, area, summary, contributors, description, the PDF (opens in a new tab), the disclaimer in a box and up to three related reports.
- Important information: the research disclaimer with a link to the Disclaimer page.
- Contact ("The conversation starts here"): the email address, Instagram and LinkedIn.
- **"Our work so far" is hidden until past events, competitions or editions are supplied (item 33).**
- How we research: sources are labelled, third-party estimates and TFQX analysis are marked, and corrections are published. **Hidden until the wording is approved (items 12 and 13).**

## About

- Who we are: the positioning sentence and the story of why TFQX started.
- Vision and mission.
- How we approach work: real problems, structured analysis, actionable outcomes.
- Team: photo, name, role, a line of background and a LinkedIn link for each person.
- Mentors, if they are confirmed.
- The student network: which colleges students come from, with logos only if we have permission.

## Join Us

- Why join: real cases, practical skills, working with other students and work for a portfolio.
- How it works: apply, selection, placed in a team, work on a project, shown as a numbered row for students with an Apply to join button. **A line on each step, such as how selection works, is hidden until supplied (items 28 and 29).**
- A button to the Openings page to see what is open right now.
- Who can apply and common questions.

## Openings

- A short introduction saying who can apply.
- Two groups of listings: project openings and role openings.
- Each listing shows the title, what it involves, the skills needed, the time commitment, the team size (for projects), the deadline and an Apply button that opens the Google Form.
- A status on each listing (Open, Closing soon). Listings that pass their deadline are hidden.
- If nothing is open, a short message saying so, with a link to the LinkedIn page and a general contact link.
- A few common questions: who can apply, how selection works, how much time it takes.
- New listings are added in the /host dashboard, so the page layout does not need to change.
- Each listing is a card. Its own page has: a link back to all open positions, the team, the title and summary, a row of facts (Open to, Commitment, Term, and team size and deadline when set), "About the role", "What you would do" and "What we look for" side by side (each up to eight short points, hidden when empty), then the Apply box, or "Applications closed" with a contact line. (Added 9 December 2026.)

## Events

Added 9 December 2026. Events are entered in the /host dashboard (Events tab), in India time, and saved as drafts until published.

- An eyebrow, the heading and one line on what the page lists, with times in India time (IST).
- Tabs: All, Upcoming and Past, each with a count (links, so they work without JavaScript and can be shared).
- Each event as a card: its kind (workshop, talk, competition, orientation or other), title, description, organiser, when (India time, marked IST), where (a venue, online, or both), and either "Register" (upcoming, with a registration link) or "Event finished".
- With no published events: a short message and a LinkedIn link; the page is not indexed by search engines, and the Events menu link, footer link, sitemap entry and the Home strip stay hidden.
- Registrations happen on the linked page (for example a Google Form); the website does not collect them.

## Start a Project

- A short form: name, work email, company, stage, website or LinkedIn, the business question, the area (Strategy, Finance, Data & Analytics, Market & Business Intelligence, or not sure), timeline and budget (optional).
- Before the form (for startups): a "Get to know TFQX first" panel pointing to Services and How We Work, with a "View capability deck" button **once a deck link is supplied**, then the "Worked with" logos **once supplied (lib/logos.ts)**.
- Under the form, how soon we reply. **Hidden until the team commits to a reply time (item 17; REPLY_TIME in lib/site.ts).**
- What happens next: when we reply, the next step and a line on confidentiality.
- Direct contact: one email, LinkedIn and Instagram.
- A pointer for students to the Join Us page.
- A confirmation message.

## Privacy, Terms and Disclaimer

Three short pages: what the forms collect and where it is stored, the terms for using the site and reports, and the research disclaimer.

# 4. General points

- The site works well on phones. Remove the "V1.0" label from the header.
- Look (updated 9 December 2026, replacing the full-page magenta gradient): a near-black background by default and a white light option (the choice is remembered), with soft pink glows behind the content. Blocks, cards, panels, form fields, chips, the header, the footer and the openings band are pink-tinted frosted "glass". Headings use a serif display face (Playfair Display) with small uppercase labels above them; body text stays sans. As you scroll, blocks slide in from alternate sides and slide back out when they leave the screen (no motion for visitors who ask for reduced motion; everything is visible without JavaScript).
- Use one email address on every page and link LinkedIn and Instagram. The Instagram bio link currently points to a different LinkedIn page and should be fixed.
- Each page gets its own title and description for search, and the site moves to its own domain.
- Form messages go to an inbox that someone checks, with spam protection.
- The typing animation on the homepage heading should be readable by screen readers, and page content should show even if scripts do not load.

# 5. Decisions (5 December 2026)

- Openings stay in the database and are managed in the /host dashboard.
- Four areas, in this order everywhere (updated 12 December 2026): Strategy, Finance, Data & Analytics, Market & Business Intelligence. They are used for project categories, opening teams, the enquiry form and the Work filters. Always use the full name "Market & Business Intelligence"; "Market Intelligence" is retired (old data and links using it, or "Analytics", are still read as the new names). The three teams and services stay Strategy, Data & Analytics, and Market & Business Intelligence until the team confirms whether Finance is a fourth (item 1).
- Dark theme by default, light as an option. Updated 9 December 2026: black/white base with pink glass and soft pink glows (replacing the pink/magenta gradient of 7 December, which itself replaced the background video).
- Wording (9 December 2026): TFQX is described as "an organisation" with the label "Strategy & Analytics Lab", never as student-led, student-run or an informal group; work is "delivered by our teams". The footer, Terms and Disclaimer lines calling TFQX an organisation await the team's confirmation of the legal wording (item 4).
- Team titles stay as they are on the current website until the team confirms them (item 14).
- There is no email service yet, so there is no email sign-up and no automatic reply email.
- No domain yet: the site address comes from the NEXT_PUBLIC_SITE_URL setting.

# 6. What we need from the TFQX team

Please fill in an owner for each item. We will leave a section out rather than write content we cannot support.

### Needed before launch

| # | What we need | Used on | Owner |
|---|---|---|---|
| 1 | Confirm the three teams are Strategy, Data & Analytics, and Market & Business Intelligence, and whether Finance (now the fourth area) is also a fourth team and service; if so, its service text (what it covers, what you receive) | Home, How We Work, Services | |
| 2 | Approve the positioning sentence and tagline | All pages | |
| 3 | Logo files, brand colours and fonts | Design | |
| 4 | How TFQX describes itself publicly (for example student collective or registered entity), so the terms and claims are accurate | About, legal pages | |
| 5 | One case study or pilot for a startup: the question, approach, outputs, result, permission to publish, and the client name or an anonymised description | Home, Work, Services | |
| 6 | Verified numbers with proof: community size, colleges, projects completed, reports published | Home, About | |
| 7 | Engagement details: free or paid, duration, team size, deliverables, how often we update | How We Work, Services | |
| 8 | Confidentiality and ownership: whether an NDA is offered and who owns the output | How We Work | |
| 9 | List of things we do not do, and disclaimer wording | Services, legal pages | |
| 10 | For each service: example questions, deliverables, typical timeline and a sample output | Services | |
| 11 | Capital Forum reports as PDFs, each with title, author, date, short summary and cover image | Capital Forum, Home | |
| 12 | Capital Forum description and scope (reports only, or sessions and events too), and who to credit | Capital Forum | |
| 13 | Research method, sourcing and corrections wording, and the research disclaimer | Capital Forum, legal pages | |
| 14 | Final core team list and titles (the website shows four people; the deck says Co-Founder where the website says Founding Member) | About, Home | |
| 15 | Photo, short bio and LinkedIn link for each team member | About | |
| 16 | One official email address and whether to publish a phone number. **Answered by the Capital Forum deck: thfuturequestionx@gmail.com, now on the site; the team is confirming it (check the spelling: "thfuture", not "thefuture").** | Contact, footer, Capital Forum | |
| 17 | How quickly we reply, and who checks the form inbox | Contact | |
| 18 | Confirm the social media links | Header, footer | |
| 19 | Domain name and DNS access, or a decision to buy one | Launch | |
| 20 | Access to the Vercel project and the code repository | Build | |
| 36 | A legal review of the Finance and investment-research wording against India's research-analyst rules (SEBI), alongside items 4, 8, 9, 13 and 31 | Capital Forum, Services, legal pages | |

### Good to have

| # | What we need | Used on | Owner |
|---|---|---|---|
| 21 | Two or more further projects with charts or screenshots (TFQX's own research counts) | Work | |
| 22 | One or two testimonials, with permission to publish | Home, Work | |
| 23 | Permission to show college logos, or agree to a plain list of colleges | About | |
| 24 | Mentor names, photos and permission to publish | About | |
| 25 | A short text on why TFQX started | About | |
| 26 | Each current opening: title, whether it is a project or a role, description, skills needed, time commitment, deadline and its Google Form link. **Associates and Directorates: form links and time commitment supplied (backend/scripts/seed_openings.py); their descriptions are still needed.** | Openings | |
| 27 | Whether to use one Google Form per opening or one form with a "which opening" question | Openings | |
| 28 | Who checks the form responses, and who can apply (years, colleges) | Openings, Join Us | |
| 29 | How selection works, in a couple of lines | Openings, Join Us | |
| 30 | The questions founders and students ask most often | Common questions | |
| 31 | Where form messages should go, and any analytics preference | Forms | |
| 32 | Who approves content changes after launch | Upkeep | |
| 33 | Past Capital Forum events, competitions or editions, if any (for a future "Our work so far" section) | Capital Forum | |
| 34 | The date of the first Capital Forum edition | Capital Forum | |
| 35 | A web licence for Roxborough CF, if the exact deck font is wanted (Bodoni Moda stands in until then) | Capital Forum | |
