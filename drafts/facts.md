# Fact table (Phase 1.1) — every claim the site may make, with its source

**Rule for the build:** if a fact isn't in this table with a pushed source, it doesn't go on the site.

## Course Enrollment API

| Fact | Value | Pushed source |
|---|---|---|
| Stack | Node.js + Express 5 + TypeScript (strict), SQLite via `node:sqlite`, no DB/auth libraries | README → `github.com/putrirokh/course-enrollment-api#tech-stack` |
| Business rules | 8, each enforced in exactly one place | README table → `#business-rules` |
| Endpoints | 15 (+ `/health`) across auth, courses, students, enrollments | README → `#api-reference` |
| Automated checks | **145** — 91 integration (real HTTP) + 54 unit | counted from `test/` tree, verified green by CI |
| Test rig | integration tests hit the real app via Axios on a random free port; in-memory DB reset per test | README → `#testing-approach` |
| HTML reports | Mochawesome via `npm run test:report` | README |
| CI | typecheck + full suite on Node 22 **and** Node 24, every push | `.github/workflows/ci.yml` + README badge |
| Performance suite | Grafana k6: smoke + 6 load scenarios; thresholds derived from measured baselines | `perf/README.md`, `perf/RESULTS.md` |
| Perf findings | 4: login ≈150× a GET's scrypt work; reads 3.5× slower in a mixed workload (one synchronous writer); unindexed rule checks turn table growth into latency (reproduced across two protocols); deep OFFSET page 2.4× slower at half throughput | `perf/FINDINGS.md` |
| Auth design | salted scrypt (`node:crypto`), session tokens, admin/student roles; identical message for unknown email vs wrong password | README + `test/integration/auth.test.ts` |
| Pagination design | `limit` 1..100 / `offset` ≥ 0; envelope `{ data, pagination: { total, limit, offset } }`; out-of-range offset = valid empty page (200); malformed = 400 | README + `test/unit/pagination.test.ts` (18 checks) |

## Course Enrollment Frontend

| Fact | Value | Pushed source |
|---|---|---|
| Stack | React 19, TypeScript (strict), Vite 8, react-router-dom 7 | README |
| Pages | 7: catalog, course detail, login, profile, my enrollments, admin courses, 404 | `src/pages/` |
| Automated tests | **26** — 17 journey checks + 7 page-level axe scans + 2 unit | `src/test/journeys.test.tsx`, `pages.a11y.test.tsx`, `SeatBadge.test.tsx` |
| User journeys | 5: login, route-change focus, profile, enrollment, admin | `journeys.test.tsx` describe blocks |
| Contrast | 12 token pairs measured against WCAG minimums by `scripts/check-contrast.mjs` — before any page used them | README + `scripts/check-contrast.mjs` |
| Focus & motion | 3 px focus ring at 6.75:1; global reduced-motion guard built before any animation | README |
| Native-first | `<main>`, `<nav>`, `<dialog>`, `<output>` before ARIA; hand-rolled modal deleted for the native dialog | README + findings log |
| Error pattern | GOV.UK error summary ("There is a problem" → links jump to fields) | README |
| Findings | F-3 (focus aimed at disabled button), F-4 (focus aimed at unmounting heading), M-1 (SPA nav never moved focus) + lint rewrites; every entry: found → triage → fix → proof | `docs/findings-log.md` |
| Audit checklists | keyboard-only, NVDA screen reader, Lighthouse + axe DevTools | `docs/audit/` |
| CI | oxlint + jsx-a11y, vitest (page axe + journeys), contrast gate, production build — every push | `.github/workflows/ci.yml` |

**Combined headline number for the site:** **171 automated checks across the two projects** (145 API + 26 frontend).

## Local-only — never linked or published

- `course-enrollment-frontend/docs/interview-notes.md` (voice source only)
- `courses-api/data/`, `*.sqlite3` files (runtime data)
- this repo's `drafts/` folder (until approved)
