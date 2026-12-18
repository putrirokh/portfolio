# Course Enrollment Frontend — case study page copy (DRAFT for review)

> `[EVIDENCE: …]` resolves to a pushed URL at build time. `(#anchor)` = planned section id.
> Voice target: first person, technical, story-first. Mark anything that doesn't sound like you.

---

## Hero — the one-breath version (#top)

An accessible-first enrollment portal: accessibility was the spec, not the final
check. The decisions were made before the first feature existed, verification runs
from five independent directions, and every bug the checks caught is written down —
each with the proof of its fix.

*React 19 · TypeScript (strict) · Vite 8 · Testing Library + vitest-axe · oxlint + jsx-a11y · GitHub Actions*

## Situation (#situation)

The Course Enrollment API needed a visible product: a small university portal
where anyone can browse courses, create a profile, enroll, cancel — and admins
manage the catalog.

Most teams treat accessibility as a final check: run a scanner at the end, fix
the red, hope. I use the **NVDA screen reader myself**, so "hope" was never an
option. The question I gave this project: **what does it look like when
accessibility is treated as the spec — designed in before the first feature,
and verified like production software?**

## Task (#task)

Build the portal so that:

1. every task is completable **keyboard-only** and works **screen-reader-first** — not as a claim, but as something continuously proven;
2. prevention comes first: the classes of bugs design can eliminate, design eliminates;
3. what design cannot prevent is caught by **five independent verification layers**;
4. every caught bug is documented — what found it, the triage decision, the fix, and the proof it works.

## Action (#action)

### Decide first — before the first feature (#decide-first)

- **Design tokens with pre-verified contrast.** Every color is defined once in
  `tokens.css`, and all **12 text/background pairs were measured against WCAG
  minimums by a script** before any page used them. No page can introduce an
  unchecked shade — a contrast bug is close to impossible to create.
  [EVIDENCE: tokens.css + scripts/check-contrast.mjs]
- **Native HTML before ARIA.** `<main>`, `<nav>`, `<dialog>` and `<output>` do
  jobs the browser already knows: the native dialog locks the background away for
  mouse, keyboard AND screen reader automatically; `<output>` is a live region
  without extra roles. Less ARIA means less to get wrong. The linter later pushed
  the same direction — a hand-rolled modal was **deleted** in favor of `<dialog>`:
  I removed code and gained accessibility.
- **A focus model.** One consistent answer to "where does the user's attention go
  after every action?": to the outcome (a form's success message), back to the
  trigger (a dismissed confirmation), into the new page (every SPA navigation).
  In a destructive dialog, the **safe** button receives focus — never the
  dangerous one.
- **Proven patterns over invention.** Forms follow the GOV.UK error-summary
  pattern ("There is a problem" → each problem is a link that jumps to its field).
  Dead ends are bridged: hitting "no profile yet" mid-enrollment walks the user
  to profile creation, and a duplicate email is *adopted*, not rejected (the 409 bridge).
- **Insurance before it's needed.** A global reduced-motion guard and a 3 px
  keyboard focus ring measuring **6.75:1** existed before any animation or page
  could have required them.

### Five verification layers — each catches a different kind of mistake (#layers)

| # | Layer | What it catches | How it runs |
|---|---|---|---|
| 1 | oxlint + jsx-a11y | accessibility mistakes in the source code | every lint run |
| 2 | axe in vitest (jsdom) | rule violations in the rendered DOM — all 7 pages | every test run |
| 3 | Journey tests (Testing Library + user-event) | real user stories: focus choreography, announcements, error handling | every test run |
| 4 | axe DevTools + Lighthouse | the same rules against the real browser — real CSS, real contrast math | manual, checklist |
| 5 | Manual walkthroughs | the lived experience: keyboard-only + NVDA — by me | manual, checklists |

Layers 1–3, the contrast gate and the production build run automatically on every
push. [EVIDENCE: ci.yml + badge] Like a smoke detector AND a fire drill: each
covers a different kind of mistake, and neither replaces the other.

### The bugs design could not prevent (#bugs)

They lived in the **coordination between pieces** — invisible to casual clicking,
found by the journey tests, each now guarded by a test that fails if it ever returns:

- **F-3** — after a *refused* delete, focus was aimed at a **disabled** button.
  Browsers silently ignore that, so keyboard users were dumped at the top of the page.
- **F-4** — after a *successful* delete, focus was aimed at a heading that
  **unmounted during the loading window** — aiming attention at a node that no longer exists.
- **M-1** — SPA route changes never moved focus: following an in-app link left the
  new page unannounced to screen readers. Now every navigation lands focus on `<main>`.

Each fix left behind a **rule**: after F-4, "never aim focus at anything that can
unmount mid-action" — and the M-1 fix cites and applies that rule. Decisions
compounding into rules is what the findings log is for. [EVIDENCE: docs/findings-log.md]

## The journeys — use cases (#use-cases)

### UC-1 · Enroll in a course (#uc-enroll)
- **Situation** — the core action of the product, and the one where silent failure hurts most.
- **Task** — enrolling must announce its outcome, update seat information in words, and re-shape itself (Enroll → Cancel) — all verifiably.
- **Action** — success lands in an `<output>` live region with focus moved to it; the seat badge speaks in words ("Full", not just a number); a full course renders a **disabled** "Course full" button — rule 4 from the API, surfaced honestly; a draft course offers **no enrollment control at all** (rule 2).
- **Result** — one journey test proves the whole chain ("enrolling succeeds: message, seats update, button becomes Cancel"), plus dedicated tests for the full and draft cases; the page is axe-clean. [EVIDENCE: journeys.test.ts]

### UC-2 · Cancel with confirmation (#uc-cancel)
- **Situation** — destructive actions deserve a pause, and dialogs are exactly where keyboard users historically get trapped or lost.
- **Task** — ask first, survive both answers, and land focus somewhere that exists afterward.
- **Action** — native `<dialog>` (the background is inert for mouse, keyboard and screen reader at once); the **safe** button gets focus; a refused action aims focus at something real (F-3's lesson); a successful delete aims at the target heading (F-4's lesson — fixed to survive the loading window).
- **Result** — "cancelling from My enrollments asks first, then succeeds" and the delete tests — including rule 6's refusal path — pin the choreography in CI. [EVIDENCE]

### UC-3 · Route changes that announce themselves (#uc-navigation)
- **Situation** — in an SPA the URL changes but a screen reader hears nothing: the new page arrives unannounced.
- **Task** — every in-app navigation must move focus deliberately — and initial load must not.
- **Action** — focus lands on `<main>` after each in-app navigation; first load does **not** move focus (the skip link stays first); `/` serves the catalog directly so no redirect can fire a spurious focus move.
- **Result** — three journey tests pin exactly this behavior (the M-1 suite). [EVIDENCE]

### UC-4 · Admin guards in the UI (#uc-admin)
- **Situation** — the API refuses certain admin operations (rules 6–7); the UI must surface those refusals honestly, not swallow them.
- **Task** — mirror the API's rules in the interface: refuse the same things, explain why, never destroy the admin's work.
- **Action** — deleting a course with active enrollments surfaces the refusal (behind a confirmation); lowering capacity below the active count is refused **and the form keeps its values**; creating a course announces success, resets the form, and adds the row.
- **Result** — dedicated journey tests for rule 6 and rule 7 through the real UI, plus the create and publish journeys. [EVIDENCE]

### All journeys — the full inventory (#journey-table)

| Journey | Checks | What its tests pin |
|---|---|---|
| Login | 3 | empty submit → error summary, focus moves to it; wrong credentials → the API's message, focused; guest at `/admin` bounced to login and returned after |
| Route-change focus | 3 | first load: no focus move; `/` serves the catalog directly; in-app link → focus to `<main>` |
| Profile | 2 | creation announces success and focuses it; duplicate email adopted via the 409 bridge |
| Enrollment | 4 | the success chain; cancel asks first; full course disabled (rule 4); draft offers nothing (rule 2) |
| Admin | 5 | create announces/resets/adds the row; publish flips with confirmation; rule-6 refusal; delete success lands focus on the heading; rule-7 refusal keeps form values |

## Who this works for (#who)

- **Keyboard-only users** — every task is completable; attention always lands somewhere intentional (verified by tests).
- **Screen-reader users** — the result of every action is announced without hunting; landmarks, headings and well-named links throughout.
- **Low-vision users** — 4.5:1+ contrast everywhere **by construction**; a 3 px focus ring measuring 6.75:1.
- **Motion-sensitive users** — a global reduced-motion guard that existed before any animation could need it.
- **Everyone** — plain-language buttons, error summaries that point at the fix, no dead ends.

## Result (#result)

- **7 pages, zero axe violations** in the automated layer; **26 automated tests** (17 journey checks + 7 page scans + 2 unit) green on every push.
- Every task completable keyboard-only; announcements verified, not assumed.
- A written findings log with a paper trail for every catch; keyboard, NVDA and Lighthouse/axe audit checklists published in the repo.

*Metric strip:* **7** pages · **0** violations · **26** tests · **5** layers · **3** bugs caught & fixed

## Evidence index (#evidence)

*(resolved at build: findings log, audit checklists, test files, ci.yml, contrast script)*
