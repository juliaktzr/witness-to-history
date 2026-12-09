# Project Brief: Witness to History (working title)

CS 3892 / MTED 3050, Designing Computing for Learning, Vanderbilt, Fall 2026.
Team: 2 CS students (Julia, Naya) build the tool. 4 Peabody Education students own research, content, learning design, and evaluation.

## The idea
Students travel back to a moment in American history, talk with the people who lived it, and face the same hard decisions those people faced, with the same limited information.

## Learner
High-achieving 8th graders and high school students studying American history. Write at a high school reading level, keep screens short, and design for a school Chromebook.

## Learning goal
Students understand that historical figures made decisions under real constraints and incomplete information, and that different choices could have led to different outcomes.

## Core loop (one play session, about 10 to 15 minutes)
1. **Choose an era** from a menu.
2. **Briefing:** a few short, visual screens set the scene (year, place, what is at stake).
3. **Talk to figures:** a hub shows 2 to 3 historical figures. The student opens branching conversations by picking dialogue options. Figures explain their perspective, pressures, and what they do and do not know.
4. **Decision:** the student faces one real decision from the era and picks an option.
5. **Outcome:** the game shows what follows from their choice.
6. **Historical reveal:** what actually happened and why.
7. **Reflection:** 1 to 2 short prompts connecting their choice to the real constraints.

## Priorities
**Must have (Phase 1 pitch, Oct 7)**
- Era select
- Period briefing
- Interactive dialogue with at least one figure
- One decision point with outcomes
- Opens reliably from a link in a browser

**Should have (Phase 2, by late Nov)**
- Full scenario with 2 to 3 figures, historical reveal, reflection
- Read aloud for all text (browser Web Speech API, free)
- Primary source viewer (sources already tagged in content)

**Nice to have**
- Second era
- Map showing where the student is

**Out of scope for now**
- Character customization
- Accounts, logins, saving progress to a server

## Hard constraints
- **Zero cost.** Every tool, library, host, asset, and data source must be free.
- **Browser only.** No install, no login. Must work on a school Chromebook and on a phone.
- **Core content is written by the Education students** and loaded from data files. AI-generated responses at runtime are allowed (for example, figures reacting to a student's own ideas). The game states in "About this game" that its characters are made up; replies are not separately tagged (team decision, Dec 9). If authored content is missing, show an obvious placeholder.
- **Accessible and readable:** large text, high contrast, keyboard navigable, every image has alt text.
- **Small and working beats large and broken.** Keep a deployable version working at all times.

## Tech stack
- Vite + React + TypeScript
- Content lives in `content/scenarios/<scenario-id>.json`, following `CONTENT_SCHEMA.md`
- Validate content against the schema on load and show clear errors (the content authors are not programmers)
- Hosted free on **Vercel** (not GitHub Pages). Vite builds the static site; files in `/api` become Vercel serverless functions. There is one: `api/react.ts` (see "AI replies" below). No database, no login: student work stays in the browser's localStorage
- Town Meeting Letters content lives in `content/letters/<scenario-id>.json` (kept out of the scenario JSON so `npm run convert` never overwrites it). A scenario without that file plays without the Write step
- Public domain images only (Library of Congress, National Archives, Wikimedia Commons public domain)

## AI replies
- `POST /api/react` (`api/react.ts`) reads a student's finished letter or public notice and returns one short, in-character reply from the person they wrote to (two with one revision). It is not a chat.
- It receives only the writing, the quoted evidence lines, and the scenario/assignment IDs. Never the student's name, sign-off, profile, or notes. Persona details come from the content files on the server. Nothing is logged or stored.
- Environment variables (Vercel → Project → Settings → Environment Variables; never commit them):
  - `GEMINI_API_KEY`: Google AI Studio key (free tier)
  - `GEMINI_MODEL`: the Gemini model name to call
  - `AI_ENABLED`: must be `true` for any Gemini call
- **Off switch:** set `AI_ENABLED` to `false` (or remove it) and redeploy. Env var changes only apply to new deployments. With it off, students always get the pre-written reply for their assignment.
- Students never see an error. The browser shows the pre-written reply whenever the AI is off, fails, is blocked, or takes longer than 14 seconds (the server stops waiting on Google at 12). The Carnegie assignment (Homestead #6) never calls the AI.
- **Journal tips:** the Journal button's pop-out tips ("Keep a journal!", "Saving to your journal") are turned off (Dec 9); the recap cards point students to the journal instead.
- **Step recaps:** after the Briefing and after the People chapter (first time only; Write, Vote and Outcome no longer offer one) a card asks "Add a recap to your journal?". It appends two or three top-point bullets to the journal's "My notes" page, which the student can edit or delete. Briefing, People and Outcome use `POST /api/react` with `{ kind: "recap" }`: the browser sends only content IDs (the dialogue nodes heard, the outcome), and the server summarizes the content files. Write and Decision recaps are built in the browser with no AI. Every recap has a pre-built version for when the AI is off, slow (9 s) or fails. Recaps have their own soft limit of 40 per hour per IP.

## Demo mode (hidden)
- Open the site with `?demo` (for example `https://witness-to-history.vercel.app/?demo`) to turn it on for that browser tab; `?demo=off` turns it off. Nothing links to it.
- It only adds dashed "Fill in" buttons next to the writing fields (letter greeting, body, sign-off; notice headline, slogan, reasons; the revision; the History reflection answer), plus "Fill in everything" at the top of the Write form. Everything else plays normally. Text lives in `src/demo/fillText.ts`, one set per assignment.

## Working rules for AI coding sessions
- Work in small, testable steps. Propose a plan before large changes.
- Build the thinnest end to end slice first, then deepen.
- Do not add features outside the current sprint task.
- Keep the engine content-agnostic: adding a new scenario should require only a new JSON file.
- Summarize what changed after each task so the team can log AI use for the course worksheets.
