# Design Review

Four stages over `design.md`: an initial zoom-out (Stage 1), a comprehension test (Stage 2), a critic
loop that ran ten rounds with Michael as Resolver (Stage 3), and an intermediate zoom-out over the
edits those stages made (Stage 4). Michael resolved every finding he was handed; nothing was
escalated. The loop's convergence is recorded under Stage 3, and Joel's two calls during it under Owner
Decisions Required.

## Stage 1: Initial Zoom Out

Lens `council-zoom-out`, against `zoom-out-standard.md`. The lens recommended a revision before
implementation, and said the direction itself held: one shared variable set, read-local custom
definitions, reuse of the existing parser and binding, and one normalizer, with no parallel rendering
pipeline. Three contracts were inconsistent with the decisions already in force.

| Finding | Severity | What the lens found | Michael's disposition |
|---|---|---|---|
| ZO-1 | major | The general timed-piece repaint sat behind a notice-only gate: D10 held the store's timer only while a placed format could name `$notice`, while D11 scheduled expiry for any showing timed variable. `$timed(model, 5)` therefore never got the repaint that hides it. | `propose_fix` — the notice gate governs only the notice subscriptions and the entry scan; the one pending repaint serves every showing timed piece (D11) and never reads D10's answer. Reconciled in the `session-data-store` delta, including three living requirements the delta had not named. |
| ZO-2 | major | The proposed `foreground?: (theme) => string` callback received no value, so a variable could not choose a colour from its datum. | `propose_fix` — the internal member becomes today's `(value: string, theme: Theme) => ThemeColor \| undefined`; the published one stays `(value: string) => string \| undefined` so pi's type graph never enters a provider's compile, with the adapter named in the placement table. |
| ZO-3 | major | D8 unioned parsed capabilities into every declaration's allowed options, which bypassed provider opt-in and could keep an opted-in key no format supports. | `propose_fix` — D8 became one policy in two steps (capability from one inspector, authorization in `configuration.ts`), with every other copy pointed at it. |

The lens's three assumptions held under review: owner-settled choices were not reopened, the
repository already supplies every mechanism reused, and `components/variables/` is a justified
presentation-model home.

## Stage 2: Comprehension Test

Lens `council-comprehension`, strictly over `design.md` alone. It recommended a revision that makes the
provider contract, the timed-variable lifecycle, rollback and the user-facing syntax actionable without
reading other artifacts.

**What this proposes (naive paraphrase):**

> The design moves variables into shared sets so any instrument can use them, and lets a document define its own instruments. Bars and timed pieces explicitly name the variables they use; providers register their variables once and Jefferson checks and isolates provider faults. It also proposes changes to notice subscriptions, expiry repaints, errors, documentation, and migration from the old syntax.

**How the existing system works, per design.md:**

> Today, each instrument declaration owns its own variable names and formatting behavior, even though the underlying readings already come from one store. Notice subscriptions are tied to the notice instrument, and its visibility is based on a stored expiry derived from a single seconds setting. Provider boundaries depend on the instrument name, bar state and drawing clamp independently, and registrations can persist beyond a document read.

| Finding | Severity | What the lens found | Michael's disposition |
|---|---|---|---|
| C1 | blocking | D4 required `variables` on every registration while D9 allowed a later one without it; `extension` was a plain `string` with the type check only in a comment; `VariableDeclaration` and `OptionName` were never defined, and `fields` was described as unchanged against a different living type. | `propose_fix` — D4's block replaced with shapes Michael compiled under the repository's options, plus the internal derivation, the two compiling examples and the four extension names that fail `tsc`. |
| C2 | major | The delayed-provider trigger listed `$ext.x`, a `\|name` and `$bar(ext.x)` but not `$timed(ext.x, seconds)`, so a timed-only reference's behaviour was unstated. | `propose_fix` — one inspector reports every variable an instrument's formats name; D10, D12 and the boundary's wrap all read that one list. |
| C3 | major | D11 replaced the pending set on every render but named no render boundary, said nothing about how the registrations from every instrument are collected before replacement, and had no wake-up path. | `propose_fix` — collect in the binding through `expireAt`, commit in `footer-setup.ts` through `rendered()` after `footer.render(width)` returns, with the reason `sample()` cannot be the boundary recorded. |
| C4 | major | The rollback section said taiknr's rows stay placeholders after a revert, while the version-skew table said the previous Jefferson accepts taiknr's current shape. | `propose_fix` — Michael measured the revert in a worktree (all four taiknr instruments register) and corrected his own council ruling M24's rollback clause; the proposal now points at the Migration Plan instead of restating the revert set. |
| C5 | major | The `$timed(name, seconds)` grammar had no seconds rule, no spacing rule and no refusal for a malformed call. | `propose_fix` — one comma and one space, one or two digits, no leading zero, 1 to 60, with the refusals added to D13's second table and the spec given a scenario per rejected shape. |
| C6 | major | The hand-off told taiknr to drop `shownUntil`, but no refusal listed it, and D15 ignores unknown keys. | `propose_fix` — settled the other way: `shownUntil` was never a member of the published contract, so it stays an unknown key that is ignored, and the false hand-off bullet and Context sentence were corrected. |
| C7 | minor | Three fault conditions had no actionable sentence, and the channel and dedupe columns described behaviour the fault ledger does not have. | `propose_fix` — channel and dedupe columns corrected to the ledger's real behaviour, a sentence given for each condition, and the kind strings declared final. |
| C8 | minor | The only custom-instrument example omitted rows, and the public rename table was deferred past merge. | `decline` — a complete document with rows belongs to the docs pass (M36; Joel's ruling that documentation never blocks a feature). |

## Stage 3: Critic Review Loop

Two lenses per round, `council-critic` and `council-structural`, both against `feature-spec-standard.md`,
with Michael as Resolver. The loop's stopping rule was two consecutive clean rounds, with a cap of five,
and Joel raised the cap to ten during the loop (recorded under Owner Decisions Required). The ten
resolves record 77 findings.

**Convergence outcome: the cap, not two clean rounds.** Round 9 raised no blocking or major finding —
three minor from the critic and one minor from the structural lens, all applied. Round 10 then raised
two major findings and two minor ones from the critic, with the structural lens reporting a clean round
and raising nothing. The loop therefore ended at the cap of ten without two consecutive clean rounds,
and Joel accepted the design as it stood: *"accept and move on"*. The two round 10 majors were still
fixed, and both are recorded below.

| Round | Findings | What they were about | Outcome |
|---|---|---|---|
| 1 | 23 — 1 blocking, 9 major, 13 minor | Contract edges at the boundary (which variables carry an instant; retired members stripped by the arrival copy before the vet sees them; `clearProvided` versus bare Jefferson keys; a label that would survive a hidden piece; the outer boundary blaming the instrument; an alternative dismissed on a false premise; no path from a recomputed notice gate to the feed) and spec-delta structure (MODIFIED headers matching no living requirement; layout requirements deferred past the gate; `compact-count.ts` outside every file list; `blank.ts` missing; the missing `$bar`-in-a-kind-text scenario; the `foreign-namespace` row; the retired-member list stated in five places). | All `propose_fix`; two pairs of duplicates resolved once. |
| 2 | 9 | Joel's answer that only a timed piece hides; the join for an instrument waiting on several registrations; `$timed` over a provider's variable; one provider-dependent check in one function; variables copied at arrival; a provided instrument's `thresholds` and `fill`; the tests and fixtures the change must touch; no boolean member. | All `propose_fix`. |
| 3 | 7 | Composed rules judged on the document channel despite naming an extension's variable; the notice gate and held instruments; Joel's own settings rewrite tracking the rename table exactly; an unparseable composed kind text with no row; the variables directory's allowed imports; one requirement's import permission stated twice. | All `propose_fix`. |
| 4 | 5 | A second composed variable's unreachable document branch; a kind text's faults and the unknown-name sentence; the rollback's lead sentence contradicting its own conditional; the `$bar` count rule's one home; the leading-zero rule's missing scenario. | All `propose_fix`. |
| 5 | 7 | A provided instrument's `formats` channel; six MODIFIED blocks that had dropped PR #26's base content; a composed variable carrying `forms` or `number`; two edits from round 4 that had not landed; `ARCHITECTURE.md` missing from the records map; the proposal naming a home the design refused; the guide's path. | All `propose_fix`. |
| 6 | 5 | No scenario may retire by being left out (OpenSpec refuses a MODIFIED block that drops a base title — measured with PR #26 archived); a living "reported once per session" requirement against M12's variable scope; three untouched requirements still carrying retired spellings; one home for the hide instant; the silence of a `jefferson.custom.<name>` block key. | `propose_fix`, except that last one, which was contested. |
| 7 | 8 | Base sentences dropped from MODIFIED blocks to fit OpenSpec's 500-character limit, and the gate that would catch it; a composed variable's `select` and values under M12; the lookup answering own keys only; the colour-function scenario whose owner moved; the term "an instrument's file"; copied Source lines. | `propose_fix`, except one declined and one contested. |
| 8 | 5 | A chain after `$timed(...)` refused, which would have removed a capability today's language has; the channel paragraph's false "every row reaches the ledger"; the commit wiring with no test; a duplicated pair of scenarios; a store scenario asserting another capability's outcome. | All `propose_fix`. |
| 9 | 4 — all minor | The label rule reaching formats with no timed piece (`path` at `/` would have lost its label); the showing decision with no route from `format.ts` to the binding; the literal-text notice rewrite's unrecorded behaviour change; the fixture `tsconfig` named ambiguously. | All `propose_fix`. Reported as clean of blocking and major findings. |
| 10 | 4 — 2 major, 2 minor (critic); none (structural) | The statuses compared against the live host `Map`, so `$timed(status, n)` would show once and never again; `noticeNamed` with no placement condition, which would wake the notice path for an instrument no row places; the edge-whitespace trim unordered against the bar's width; the order of registration-time checks left to the implementation. | All `propose_fix`; the structural lens passed the round. |

**Michael revised his own earlier remedies six times** rather than defend them: CR2-1 (round 1's label
rule, against Joel's answer that only the piece hides), CR2-3, CR4-2, CR5-1 (round 3's composed-rule
channel, refined for provided instruments), CR6-1 (round 5's retirement list, against OpenSpec's archive
rule) and CR8-1 (a capability the language would have lost). Each revision is on the settled list below.

## Stage 4: Intermediate Zoom Out

Lens `council-zoom-out`. It confirmed that the Stage 1 findings are resolved without extra layers, a
parallel rendering pipeline, new dependencies or speculative caching, and that the scope exclusions
held: no taiknr migration, no provider timing, no resolver memoization, no report command, no
compatibility aliases, no extra configuration knob.

It raised one minor finding, and no resolve exists for it:

- **ZO4-1 (minor), review clarifications that sank below the contract.** D3 defined a `DistributiveOmit`
  helper, D15 prescribed copier typing expressions and `Object.fromEntries`, and the Tests section
  scripted fixture construction, mutations and callback execution. The lens asked that the published
  type contract, the internal/provider distinction, the exclusive text/composed union, the
  arrival-time snapshot guarantee, the retired-member validation precedence, the render commit boundary
  and the test acceptance outcomes all stay, and that the helper internals, copier expressions and
  fixture recipes move to `tasks.md` or implementation notes, reusing the existing copier and footer
  boundary.

Stage 4 was not triaged: it found no bloat and no altitude drop that changes a contract, and the
implementation-level detail it named is what `tasks.md` carries.

## Michael's Resolutions

Triage across the four stages, as recorded in `dr-s1-resolve.md`, `dr-s2-resolve.md` and
`dr-s3-r1-resolve.md` through `dr-s3-r10-resolve.md`:

- **`propose_fix`, applied to `design.md` and the deltas.** Every finding except the four below. Each
  resolution names its locations, and most were checked before they were written: the contract shapes,
  the `satisfies` copy tables and the internal derivation were compiled with the repository's `tsc` in
  scratch copies; the archive and `validate --strict` outcomes were run in worktrees with PR #26
  archived; the revert claim was measured against the previous commit. Two rules the loop discovered
  about the repository's own tooling are now settled: OpenSpec matches a MODIFIED block by header, and
  refuses one that drops or retitles a base scenario; and a requirement's text is held to 500
  characters, strictly.
- **Contested.** `critic/CR6-5` (`jefferson.custom.<name>` with no bare definition stays silent, because
  Joel ruled on exactly that case in 2026-11-16) and `structural/S7-3` (Source lines copied from a base
  requirement keep the base's own citation).
- **Declined.** `comprehension/C8` (the complete document with rows, and the rename table's public
  placement, belong to the docs pass — M36) and `critic/CR7-4` (the store's visible-time requirement
  stays as written; the refused store-side timer is design mechanism and D11 already records it).
- **Partly rejected inside a `propose_fix`.** `critic/CR-1`'s "`sample()` never stamps" and
  `critic/CR-6`'s "run `rendered()` in a `finally`", both with the concrete failure each would cause
  recorded in the design.
- **`escalate`: none.** No item reached Joel as a design question. The two owner calls the loop did
  produce are recorded under Owner Decisions Required.

## Settled Findings

Closed across rounds, each with what closes it. Michael's council rulings are `michael-council-rulings.md`
M1–M37; Joel's are in `owner-rulings.md`.

- **C4** — after a revert to the commit before this change, taiknr's current registration is accepted
  (measured: all four instruments register), so its rows render again while taiknr keeps its current
  shape. Revises M24's rollback clause only.
- **C5** — `$timed`'s separator is exactly a comma and one space, as Joel's ruled spelling
  `$timed(notice, 8)` writes it; any other spacing rejects.
- **C6** — `shownUntil` was never a member of the published contract, so a provider that writes it
  writes an unknown key Jefferson ignores, and it is not a sixth retired member.
- **C8** — the complete document with rows and the rename table's public placement belong to the docs
  pass after merge (M36).
- **CR-1 (part)** — the store stamps a pulled reading inside `sample()`, by comparing values, and a
  value already held when the store is created counts as a change; "`sample()` never stamps" is rejected.
- **CR-5 (part)** — a `then` getter that throws stays an escape to the outer boundary, as M30's test
  premise requires; only the fault's scope and sentence move, to the extension.
- **CR-6 (part)** — `rendered()` runs after `footer.render(width)` returns and never in a `finally`; the
  store-side timer alternative is refused on four recorded counts.
- **CR-12** — D8's narrowing of M6 is Michael's revision from his Stage 1 resolution of ZO-3.
- **CR-13** — a format naming a bare `$notice` with no timed piece shows the notice until a newer one
  replaces it; Joel's 2026-11-30 timed-visual answer decides this and supersedes M3's sentence.
- **CR2-1** — a variable named only inside `$timed(...)` never blanks the instrument: while it is unknown
  the piece alone renders nothing. `$bar(x)`'s variable and any variable also named outside the piece
  still blank under ADR 0020 and M2.
- **CR2-3** — the format language refuses `$timed` over a name in an extension's namespace at the read,
  until a provider's variable carries a change to count from (the 2026-11-16 follow-up, S10).
- **CR3-1, refined by CR5-1** — for an instrument whose formats name any extension's variable, every rule
  that turns on whether a name is composed belongs to D12's one provider-dependent check, refusing that
  instrument alone in either order; only a shipped or custom instrument naming no extension's variable
  keeps the document channel, and a provided instrument is always refused alone (M11 case 6, M5, J1(b)).
- **CR3-2** — the read's notice gate covers only the placed instruments the read binds; a held or
  not-yet-registered instrument opens the notice path only when it binds, through `noticeNamed`.
- **CR4-1** — Jefferson ships one composed variable, so a second is always an extension's and
  `second-composed` has no document branch.
- **CR6-1** — no scenario retires by being left out: every MODIFIED block keeps every base scenario
  title, because OpenSpec reports an omitted one as an error once the base exists and archive throws.
- **CR7-1** — a MODIFIED block keeps each base sentence, respelled; the only exceptions are a sentence a
  ruling retires and a sentence whose one home is another requirement the block points at.
- **CR8-1** — a chain after `$timed(...)` reads as one written directly after the variable the piece
  names; `$bar(...)` keeps its refusal (M17).
- **CR8-3 (part)** — the session harness cannot drive a timed piece's instant, so the commit-wiring test
  drives the footer with the store's injected clock; "never in a `finally`" is checked in code.
- **CR9-1** — the label drops only when every non-whitespace piece of a format's content is a timed piece
  that hid this render, so a known empty variable and a zero-width bar keep their label.
- **Accepted, not refused** — the behaviour changes Joel's answers decide but no user is warned about are
  recorded in the Migration Plan's "Accepted, not fixed", which is their one home: a bare `$notice`
  keeping a superseded M3 sentence, literal text written outside a timed piece staying on screen, and the
  `instruments`-block entry for an instrument that never registers.

## Owner Decisions Required

None. Michael escalated no item: every finding he was handed was resolved with `propose_fix`, `contest`
or `decline`, and no open contradiction needed Joel's ruling before `tasks.md`.

Two calls Joel made during Stage 3 are recorded here so the loop's end is not mistaken for convergence
by rule:

- **He raised the round cap from five to ten**, which is why the loop ran to a tenth round after the
  fifth.
- **After round 10 he accepted the design**: *"accept and move on"*, with round 9 clean of blocking and
  major findings and round 10's two majors fixed. No condition was attached, and `tasks.md` is written
  against the design as it stands.
