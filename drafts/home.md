# Homepage copy (DRAFT — revised to the general positioning)

> **Revision note:** the portfolio is a general abilities showcase, not a
> two-project microsite. The hero, nav and section structure are
> project-agnostic so new projects slot in as cards + `projects/<slug>/`
> pages without touching the frame. Contact block has GitHub + LinkedIn;
> email to be added when provided.

---

## Hero

# Putri Rokhmayati

**Tester and developer.** I build software where quality is designed in and
proven: automated tests that check behavior at two levels, accessibility
verified from five independent directions, and honest measurements instead of
vibes.

Every project here is presented as an **evidence-first case study** — the
situation, the decisions, and the receipts: each claim links to something you
can read today, in the code, the tests, or the CI logs.

*Button: Browse the projects ↓ (#projects)*

**Nav (homepage only):** About · Projects · Contact — section anchors, so it
never grows with the project count. Case-study pages have no nav bar, just
a minimal header (brand → home, "← All projects", theme toggle).

## Abilities (matrix, #abilities)

| Ability | Proven by | Evidence |
|---|---|---|
| **Automation testing** | 171 automated checks across the first two projects (145 API + 26 frontend), a k6 performance suite with measurement-derived gates, all green in CI on every push | API: "Every rule tested twice" · FE: "Five verification layers" |
| **Accessibility testing** | Five independent layers ending in manual keyboard + NVDA walkthroughs — by me, an actual screen-reader user; a findings log with proof for every fix | FE: "Five verification layers" · FE: "The bugs design could not prevent" |
| **API development** | 8 business rules each enforced in exactly one place; auth without auth libraries; truthful pagination; measured performance findings | API: "Architecture as the safety net" · API: "What measuring taught me" |
| **Accessible product development** | Contrast-verified design tokens before the first page existed; native HTML before ARIA; a written focus model; GOV.UK error patterns | FE: "Decide first" · FE: "Who this works for" |
| **Software development** | Layered architecture, strict TypeScript, zero-dependency choices where it mattered, CI/CD on two Node versions, honest documentation | API: "Results" · FE: "Results" |

*(When a new project lands: add a row — or fold its evidence into an existing
ability row — and link to the new case study's anchors.)*

## Projects (card list, #projects)

Each card: title (links to case study), one-paragraph summary, stack line,
buttons [Read the case study] [GitHub]. Adding project #3 = pasting a card.

### Course Enrollment API
A REST API where the business rules are the product: enrollment rules, seat
freeing, destructive-operation guards, leak-free auth, truthful pagination —
145 automated checks and a k6 suite whose findings wrote the v3 roadmap.
*Node.js · Express · TypeScript · SQLite · k6*

### Course Enrollment Frontend
An accessible-first React portal where accessibility was the spec, not the
final check: decisions made before the first feature existed, five
verification layers, and three real bugs the checks caught — each documented
with the proof of its fix.
*React · TypeScript · Vite · Testing Library · axe*

## About me (#about — first section)

Adapted from the LinkedIn About summary (condensed for the page, voice kept;
full story linked to LinkedIn):

1. 5+ years in software development and QA — SaaS platforms, ERP systems,
   digital applications; strong foundation in software testing, API automation,
   backend QA.
2. "Engineer with visual impairment" — two perspectives (builds systems, relies
   on them); technology as accessible, reliable, meaningful solutions.
3. Toolkit: JavaScript, TypeScript, Go, PHP · Cypress, Jest, Mocha, Selenium,
   k6 — API automation frameworks, test coverage, performance suites; screen
   reader sharpened attention to detail.
4. Speaking at regional and international conferences (accessibility, education,
   technology), mentoring, community discussions → "The full story is on LinkedIn."

## Contact (#contact — closing section, LinkedIn CTA style)

"I am open to opportunities where I can bring together my technical experience,
problem-solving mindset, and perspective on inclusive technology. I believe the
best technology is not only well-built but also creates meaningful possibilities
for the people who use it. If you share an interest in technology, innovation, or
creating better digital experiences — **I'd love to connect**."

- [putri.rokhmayati@gmail.com](mailto:putri.rokhmayati@gmail.com)
- [Putri Rokhmayati on GitHub](https://github.com/putrirokh)
- [Putri Rokhmayati on LinkedIn](https://www.linkedin.com/in/putrirokhmayati)

## Footer

© 2026 Putri Rokhmayati · Built by hand with HTML, CSS and a little vanilla JS
