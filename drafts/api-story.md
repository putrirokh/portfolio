# Course Enrollment API — case study page copy (DRAFT for review)

> How to read: `[EVIDENCE: …]` = I resolve this to a real pushed URL when building the page.
> `(#anchor)` = planned section id, so the homepage skills matrix can deep-link here.
> Voice target: first person, technical, story-first. Mark anything that doesn't sound like you.

---

## Hero — the one-breath version (#top)

A REST API where the business rules are the product: eight rules, each enforced in
exactly one place, each proven twice — as logic, and as the HTTP contract a real
client sees. Then measured under load, with the measurements writing the roadmap.

*Node.js · Express 5 · TypeScript (strict) · SQLite via `node:sqlite` · Mocha + Chai · Grafana k6 · GitHub Actions*

## Situation (#situation)

Course enrollment looks like a simple CRUD app — until you take the rules seriously.
A student can only enroll in a **published** course. A course cannot exceed its
**seats**. A cancelled enrollment must free a seat **without erasing the history**.
A course with active enrollments refuses deletion; its capacity refuses to drop
below the students already inside.

None of those rules is hard alone. What quietly kills real systems is **where the
rules live**: smeared across controllers, templates and client code, each enforced
a little differently — easy to bypass, impossible to test as a whole.

And I wanted more than a working backend. I wanted one a frontend can trust:
predictable JSON errors, authentication that doesn't leak whether an email exists,
lists that tell clients the truth about their size — and honest numbers about how
it behaves under load.

## Task (#task)

Build the API so that:

1. each of the 8 business rules is enforced in **exactly one place** — findable, and hard to bypass;
2. every rule is proven **twice**: as logic (unit tests) and as the HTTP contract a real client sees (integration tests);
3. persistence, authentication and pagination are real — without leaning on libraries for the hard parts;
4. performance is **measured**, and the roadmap follows the measurements.

## Action (#action)

### The architecture is the safety net

Four layers, one direction: **routes** translate HTTP into function calls and back,
**services** decide what is allowed (the rules live here), the **store** does the
data work, **utils** parse shared request input. A rule like "no second active
enrollment" exists in exactly one file — `enrollmentService` — so reviewers and
tests only have one place to look, and a shortcut around it would be conspicuous.

I also took the zero-dependency road where it mattered: SQLite through Node's
built-in `node:sqlite` — no ORM, no driver to install — and password hashing with
salted **scrypt** from `node:crypto`. No auth library meant I had to understand
every decision I was making, and each one is visible in the code. [EVIDENCE: src/ tree]

### Every rule is tested twice

Integration tests talk to the **real Express app over HTTP** — Axios against a
random free port, an in-memory database reset before every test — so a test *is*
the client's experience: right JSON, right status code, even "400, not 500, for
malformed JSON". Unit tests exercise the services and parsers directly: fast,
no server, precise inputs.

**145 checks** in total — 91 integration, 54 unit. A rule is only "done" when both
levels agree: the logic is correct *and* a real client gets the right answer.
[EVIDENCE: test/ tree + CI badge]

### What measuring taught me

The k6 suite keeps a threshold register where every pass/fail gate derives from
**measured baselines, not guesses**. Running it surfaced four findings, each now a
numbered story with numbers attached [EVIDENCE: perf/FINDINGS.md]:

- **A login costs ~150 GETs of scrypt work** — the honest price of hashing per
  login; it is why rate limiting sits on the v3 list.
- **One synchronous SQLite connection means one writer** — reads ran 3.5× slower
  inside a mixed workload than alone.
- **Unindexed rule checks turn table growth into latency** — reproduced across two protocols.
- **OFFSET pagination decays** — a deep page ran 2.4× slower at half the throughput.

Every finding became a concrete v3 roadmap item (cursor pagination, rate limiting)
instead of a vague "optimize later".

## The rules in action — use cases (#use-cases)

### UC-1 · Enrolling follows the rules (#uc-enroll)
- **Situation** — "Enroll me" is the whole point of the product, and the exact moment where drafts, seat limits and double-clicks collide.
- **Task** — refuse every invalid path with the right status code and a human-readable message, from exactly one place.
- **Action** — `enrollmentService` checks the three rules in order: the course must be **published** (rule 2), the student must have **no second active enrollment** (rule 3), the course must have **a free seat** (rule 4). Refusals are 409s that say why; unknown ids are 404; malformed bodies are 400.
- **Result** — each refusal proven at both levels: the unit suite proves the logic, the integration suite proves the HTTP answer ("rejects enrollment in a draft course (rule 2)", "rejects enrollment at full capacity (rule 4)"). [EVIDENCE: test/integration/enrollments.test.ts]

### UC-2 · Cancelling frees the seat (#uc-cancel)
- **Situation** — students change their minds. Their seat must return to the pool — but their history must remain, because "what happened here?" deserves an answer.
- **Task** — a one-way lifecycle, `active → cancelled`, where cancellation frees capacity without deleting anything.
- **Action** — `countActiveEnrollments()` counts only **active** rows, so a cancelled enrollment no longer occupies a seat; re-enrolling creates a fresh active enrollment while the old record stays as history; cancelling twice is a 409.
- **Result** — proven both ways: unit ("frees the seat: after cancelling, another student can enroll") and integration ("cancel, then re-enroll succeeds (rule 5)"). [EVIDENCE]

### UC-3 · Destructive operations have guards (#uc-guards)
- **Situation** — admin powers can silently break the data: deleting a course with students inside, or shrinking a class below its own enrollment.
- **Task** — make both impossible — loudly.
- **Action** — deleting a course with **active** enrollments is a 409 (rule 6); deleting one with only cancelled history succeeds. Lowering capacity below the active count is refused (rule 7) — and the unit tests pin a subtlety I'm proud of: when the rule blocks an update, **none of the update is applied**, and the error message names the active count.
- **Result** — both rules carry unit and integration tests, including the exact boundary ("allows lowering capacity to exactly the active count"). [EVIDENCE]

### UC-4 · Auth that doesn't leak (#uc-auth)
- **Situation** — course management must be admin-only, and login must not become an oracle revealing which emails exist.
- **Task** — real sessions and hashing, no auth library, every decision visible.
- **Action** — salted scrypt (the unit test proves two identical passwords store differently); Bearer session tokens enforced by `requireAuth` / `requireAdmin`; unknown email and wrong password return the **exact same message** (tested verbatim at both levels); reads stay public, writes demand the admin role — 401 unauthenticated, 403 authenticated-but-student, seven dedicated tests.
- **Result** — the auth surface is fully mapped, down to "rejects a garbage token with 401" and "resolves a valid token to the user, **without the hash**". [EVIDENCE: test/integration/auth.test.ts]

### UC-5 · Pagination that tells the truth (#uc-pagination)
- **Situation** — a "page 2 of 3" that lies destroys client trust, and pagination edge cases are famously boring until they aren't.
- **Task** — every list endpoint pages the same way, with a `total` that counts everything matching the filters.
- **Action** — one parser validates `limit` (integer 1..100) and `offset` (≥ 0) — 18 unit tests cover the edges alone, from repeated params to decimals to absurd offsets. Every list returns `{ data, pagination: { total, limit, offset } }`; an **out-of-range offset is a valid empty page (200)**, not an error; malformed values are 400.
- **Result** — parser and store paging unit-tested; every endpoint's envelope verified over HTTP. [EVIDENCE: test/unit/pagination.test.ts]

## Result (#result)

- **8 business rules, each in exactly one place, each proven at two levels** — 145 automated checks (91 integration + 54 unit).
- **CI on every push:** typecheck + full suite on Node 22 and Node 24. [EVIDENCE: badge]
- **Publishable evidence:** Mochawesome HTML reports; a k6 results log where every run keeps its numbers. [EVIDENCE: perf/RESULTS.md]
- **A measurement-driven roadmap:** cursor pagination and rate limiting earned their v3 places through data.

*Metric strip:* **8** rules · **2** test levels · **145** checks · **4** perf findings · **2** Node versions

## Evidence index (#evidence)

*(resolved at build: README sections, test files, ci.yml, perf docs, CI runs)*
