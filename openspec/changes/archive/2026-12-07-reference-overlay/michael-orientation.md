# Michael's orientation: reference-overlay

Orientation pass for the `reference-overlay` change (branch `reference-overlay`, off `main` at `6fa834d`). This is a consult: it approves nothing, and every gate still runs.

**Read in full:** `owner-rulings.md` (R1–R16), `plan-context.md`, `research-chidi.md`, `research-eleanor.md`, every file in `handoff/`, and all 23 archived `owner-rulings.md` files under `openspec/changes/archive/`.

**Also read:** Joel's brain note `report-commands-as-overlays.md`. It is the explore's running log, and it records the exact proposals Joel said "yes" to behind R6, R11, R12, R13 and R16.

**Measured in my own scratch files under `/tmp`:** the theme's colour names, the wordmark's colours and the colour-mode path. All scratch files are removed. The project checkout is untouched.

---

## 1. The decisions that bind this change

### Joel's rulings for this change (`owner-rulings.md`, 2026-12-01/03)

| Decision | Source |
|---|---|
| `/jefferson` opens an overlay instead of printing into the transcript. taiknr's report is out of scope. | R1 |
| The frame is drawn in the wordmark's gradient (`#fd3064` → `#f41cb0` → `#a41eff`). | R2 |
| The header is the hand-drawn 72×6 half-block wordmark, used as it is and not redrawn. | R3 |
| Laptop and monitor widths. No phone layout. | R4 |
| Four sections on letters: `v`, `i`, `r`, `m`. Tab and shift-tab cycle sources inside Variables and Instruments in this order: Jefferson, the configuration file's own (Instruments only), then each extension. Rows and Modifiers have no tabs. | R5 |
| One table per tab. The column header appears once. Group heading rows sit inside the table. Columns are Variable, Shows, Number and Meaning, and Meaning drops first on a narrow screen. Jefferson's variables fall into eight groups. | R6. Membership and order are in the brain note's proposal Joel accepted ("That's great"). |
| An extension's tab lists only what it published, under its registered name, opened by one sentence along Joel's lines, with full `$ext.name` names. The `$taiknr` example lines retire. | R7 |
| No inference. Two optional keys (a group heading and a one-line meaning) join the published contract and are documented for any author. | R8 |
| Arrows or `j`/`k` move a highlight that skips heading rows. Enter or `c` copies the row's name as written, with a short confirmation. Escape closes. | R9 |
| Rows maps the footer as configured and says once where it came from. Instruments lists what can be placed, by source. | R10 |
| A form is an indented row under its variable, copyable (`$path\|relative`), with its own value and number. | R11. Brain note. |
| Modifiers section with string, attribute and number modifiers plus the live theme's colour names, each on a live example and copyable as `\|name`. A last Visuals group holds `$bar(...)` and `$timed(...)`. | R12. Brain note: the accepted proposal says `$timed(notice, 8)` is "described", not timed live. |
| Values update while the overlay is open. | R13 |
| The 33 meanings and groups are drafted from existing prose ("Run with what you have"). | R14 |
| No cost per model. | R15 |
| Modes without an overlay were delegated to Janet. | R16 (see trap 1: its premise is false) |

### Archived rulings that still bind, read at full breadth

| Decision | Source |
|---|---|
| With no footer installed, `/jefferson` gives the existing "no statusline footer is installed" message instead. | `2026-11-29-custom-instruments`, 2026-11-30, "`/jefferson` itself shows the variables" |
| Arguments decide nothing: whatever follows, the same thing opens. | Same file; statusline spec "whatever argument follows" (`spec.md:3500`) |
| A Boolean is not a number. Number modifiers ignore a flag's 1 or 0. | `2026-12-01-number-modifiers` R4, R13 |
| The `/jefferson` tables keep two columns, with no number column. **Superseded by R6**, which is newer and explicit. | number-modifiers R14; statusline spec `:4948` (the layout clause only) |
| The Shows column is the variable's own text, never a user's `active`/`inactive` words. This still binds. | statusline spec `:4948`; ADR 0030 |
| Everything an instrument of Jefferson's can do is open to extension authors. Jefferson registers through the same path as providers. | `2026-11-16-extensions-provide-instruments`, "Providers get what Jefferson's instruments get"; 2026-11-15 "Jefferson should follow the same pattern" |
| The contract is types only. Names under `jefferson.` are refused. | Same file, 2026-11-15 and 2026-11-16 |
| The guide states the contract and never prescribes code or words. Markdown prose is not hard-wrapped. | Same file, 2026-11-16 (two rulings) |
| Every user-facing doc this change edits (README, `docs/`) gets a complete editorial pass on Opus 5.5 at high thinking, with what-the-fork, my-voice and clear-prose. | Same file, 2026-11-16 |
| Users read "row", "instrument" and "configuration file". Never "cell", "entry" or "document". | 2026-11-15 reshape; 2026-11-16 "There is no entry"; ADR 0015 |
| Colour names and their slot come from what pi provides, never a theme file. A reserved word keeps its meaning (`\|dim` is the attribute). | `2026-11-25-theme-colors-as-modifiers`; `AGENTS.md` |
| "A user shouldn't have to configure any more than truly necessary." "Don't invent what we don't have to." pi is the source of truth, and nothing shells out. | 2026-11-07; 2026-11-03; 2026-11-05 |
| Joel's `~/.pi/agent/pi-jefferson.json` is never edited by a task. | 2026-11-06 |
| Joel watches it live before the archive, and the merge waits for his go. | 2026-11-08 space-between-rows; workspace `AGENTS.md` |
| `$promptTokens` was named on the promise that "`/jefferson` and check the reference" would explain it. | `2026-12-03-session-report-variables` R4 |

### Standing records

- **ADR 0005 and ADR 0009** set the layout. A file directly under `extensions/jefferson/` is shared logic or process flow. A file inside a `components/` directory is one part's own logic.
- **ADR 0032:** a variable's facts live in its own requirement, never in a central list.
- **Living spec `extension-source-layout`,** "A grouping directory this change adds has a stated rule" (`spec.md:523`). See trap 5.
- **`AGENTS.md`:** erasable TypeScript only; CI runs on both Node 22 and Node 26, so any pinned string must match both ICU builds; pads need a reset; measure columns, never characters.

---

## 2. What the change must not touch or foreclose

- **The footer and the store's invariants.** The overlay only reads the store. It must never call `store.expireAt` or `store.rendered()` (trap 2), and never subscribe or poll.
- **The configuration surface.** No new configuration key, and no change to warnings. Anything the overlay parses (Modifiers' live examples) must report no fault and register no watch.
- **The published contract.**
  - `exports["./instruments"]` keeps its path and its CI pin (`.github/workflows/ci.yml:91-108`).
  - The two keys are additive and optional, and the contract file still strips to nothing (`tests/jefferson.test.ts`, "the contract and field-value strip to nothing").
  - The channels `jefferson:registration` and `jefferson:update` stay as they are.
  - Boolean fields stay working for the spinner change (2026-11-15).
  - The `shownUntil` follow-up for providers stays possible (2026-11-16).
- **The taiknr repository and its `/taiknr session` report** (R1).
- **The `/jefferson` name, and arguments being ignored.**

---

## 3. The traps, measured

1. **R16's premise is false. There is no text report in RPC today.**
   - Outside TUI, Jefferson installs no store: `startup.ts:143` has `if (ctx.mode !== "tui") return;`, and RPC binds with `mode: "rpc"` (`rpc-mode.js:232`, 1.4.0). So `liveSample` stays undefined, and in RPC `/jefferson` already sends only "pi-jefferson — no statusline footer is installed." An existing test says so: "Print and RPC modes have no footer install" (`tests/jefferson.test.ts:122-133`).
   - Keeping `variables-report.ts` "for RPC" would keep code that no mode reaches. Settled in section 5.

2. **`store.rendered()` cancels the footer's pending repaint when the render under way collected nothing** (`session-data-store.ts:380-387`). If the overlay called it, `$timed` hiding in the footer would break. The overlay needs neither `rendered()` nor `expireAt` (see the `$timed` decision in section 5).

3. **Live values need no timer.**
   - Both screen modes composite every overlay on every frame (`tui-main-screen.js:230-233`, `tui-alt-screen.js:1463`; also 1.7.0 `:236`, `:1480`).
   - The footer factory and the overlay factory receive the same TUI (`interactive-mode.js:1964` and `:2319`; 1.7.0 `:2136`, `:2520`).
   - Every store push already calls that TUI's `requestRender` (`footer-setup.ts:30`).
   - Extension commands run immediately, even mid-stream (`agent-session.js:1638`), so the overlay opens during a turn.
   - Chidi's "needs its own timer or event" is wrong. The event already exists. Janet's note reached the same conclusion.

4. **Rows and Instruments need data the configuration read throws away on purpose.**
   - A `Cell` carries no name "because nothing outside the holder asks which instrument a cell holds" (`row.ts:12-23`).
   - A file's own definitions "last the read and never enter the registry" (`configuration.ts:142`, `:228`; custom-instruments D14).
   - The registry has no instrument listing (`registration.ts:36-66`).
   - `MODIFIERS` is private (`format.ts:70`).
   - Each gap has a consumer, but each one revises a recorded decision, and the design must name it.
   - Rows' facts also change after the read as providers register (pending → placed). They must be read live, not taken from the session-start snapshot.

5. **The living layout spec bars any new grouping directory from importing `format.ts` or another home's file** (`extension-source-layout/spec.md:523-541`; it was written for `components/variables/` and synced as a general rule). An overlay directory that imports `format.ts`, the registry or the configuration violates it as written. Either the overlay view takes plain data only, or the change modifies that requirement.

6. **The wordmark's gradient positions are not the frame's.**
   - `wordmark.py` sets `STOP_AT = [0, 0.41, 1]`: the magenta stop sits where the second "e" begins.
   - The lab's frame uses even stops (`dragon-lab.ts.txt` `along`), and the brain note records it: "The frame's gradient in the lab is unchanged (even stops)." That frame is what Joel approved and kept seeing until "Absolutely perfect." Settled in section 5.

7. **The art cannot be imported as JSON, and the colours can be re-derived exactly.**
   - `tsconfig.json` has no `resolveJsonModule`, so the art lands as a `.ts` module (and joins the export pin test).
   - Measured: recomputing every column's colour in JS (`Math.round`, the `STOP_AT` positions, `x/71`) reproduces the JSON exactly, with **0 mismatches across all 222 coloured cells**, and no cell has a background.
   - The JSON's rows are trimmed to lengths 28, 70, 72, 72, 72 and 5. The renderer pads each row to 72.

8. **Raw 24-bit codes bypass pi's colour mode.** Measured:
   - `theme.style("█", { fg: parseColor("#fd3064") })` gives `ESC[38;2;253;48;100m` in truecolor.
   - `foregroundAnsi(parseColor("#fd3064"), "256color")` gives `ESC[38;5;203m`.
   - So drawing the art and frame through `theme.style` with `parseColor`, unlike the lab's hand-written codes, degrades correctly with no new code.

9. **Theme colour names.** Measured on pi 1.4.0's dark and light themes:
   - `Object.keys(theme.colors)` gives 56 names; filtering them through the existing `foregroundCheck` (`format.ts:484-503`) gives 49.
   - One of the 49 collides with a modifier: `dim`. Listing `|dim` as a colour would advertise a colour that never applies, so the colours group shows 48 names.
   - Tests need pi's real `Theme`, which is exported from the package root. `tests/fake-theme.ts` has no `colors`.

10. **The clipboard is real.**
    - `copyToClipboard` (exported from the root in both versions) runs `pbcopy` on macOS and throws on a Linux runner with no `xclip` or `xsel`.
    - It must be injected so tests never touch the real clipboard, and it must be awaited with its thrown message shown.

11. **The overlay is never told its height.**
    - `maxHeight` cuts lines off the bottom, which would drop the key hints. The overlay budgets its own lines from `tui.terminal.rows`.
    - The height must have one home: not a `maxHeight` in the options plus a different budget in the component.

12. **Group headings span several files.** Cost spans `cost.ts` and `rebilling.ts`. Model spans `model.ts` and `thinking.ts`. Workspace spans `session.ts`, `path.ts` and `branch.ts`. Status spans `status.ts` and `notice.ts`.
    - Each heading string needs one home, or it gets written several times.
    - Separately, `tokens.ts` registers the five session counts, then the five turn counts, then `promptTokens`, `cachedPercent` and `uncachedTokens`. "Contiguous runs" would print "Tokens, this session" twice; the gathering rule in section 5 fixes that.

13. **What the text report's retirement touches.**
    - Delete `variables-report.ts` and `tests/variables-report.test.ts`.
    - Update `variables-report.ts`'s entry in the export pin (`tests/jefferson.test.ts:310-392`, a full-coverage check), and add every new `.ts` file to it.
    - Rewrite the command tests (`tests/jefferson.test.ts:39-120`), which drive `notify` today.
    - Spec deltas to two requirements (`statusline/spec.md:3500`, `:4948`).
    - Docs: `README.md:19`, `docs/extension-authors.md:16` and `:218`, `docs/instruments.md:34-76`, and `ARCHITECTURE.md`, which already omits `variables-report.ts`.
    - An ADR for the retirement (`AGENTS.md`: a retired rule is said in an ADR).

14. **`docs/instruments.md:34`'s "Shows" column holds what R6 calls Meaning.** Those are the 33 drafts R14 points at. Once meanings live in code, the docs table is a second copy of them, and the word "Shows" means two different things in the two places.

15. **No version in the header.** `VERSION` is `"0.0.0-alpha"` (`jefferson.ts`), and `startup.ts:123` already forbids printing it.

16. **Number formatting and ICU.** Any pinned string that goes through `Intl` must match both Node 22 and Node 26 (`AGENTS.md`).

17. **pi 1.4.0 against 1.7.0.**
    - Return a plain `string[]` from `render`; it is assignable to 1.7.0's `readonly string[]`.
    - Do not use the `blocked` option of `custom()`; 1.4.0's types lack it.
    - 1.7.0 disposes extension overlays on `/reload` and session switch. If the footer is released while the overlay stays open, samples go all-unknown and repaints stop, so the overlay must handle `sampledAt === undefined`.

18. **Outside the repository.** The lab still loads from `~/.pi/agent/extensions/dragon-lab.ts` (command `/dragon`). There is no conflict. Janet's note says to remove it once this ships.

---

## 4. The questions only Joel can answer

One question.

**How the reference reaches you: in three releases, or all at once.**

I recommend building it as three changes (section 6). The cut follows the precedent of `2026-11-30`, "split it as you see fit". What is Joel's is what a user gets in each release.

- **Option A: each part ships as it finishes.** Variables comes first, then Instruments and Rows, then Modifiers. Each has its own live check. Where it goes wrong:
  1. You update after part 1 and run `/jefferson`.
  2. You want to look up `|compact` and press `m`.
  3. Nothing happens: the Modifiers section is not there yet, and the key hints only offer `v`.
  4. You use `docs/formats.md` until part 3 ships.
- **Option B: all three land together in one release.** The branches stack and ship in one pull request, as you chose on 2026-11-10. Where it goes wrong:
  1. Part 1 is built and approved.
  2. Parts 2 and 3 take several more sessions, and `/jefferson` keeps printing its text block into the transcript the whole time.
  3. A problem in the frame, the keys or the copy only shows up in your single live check at the end, after two more parts were built on top of it.
- **My pick: A.**
  - Part 1 already replaces everything today's report does, because the report is only variables, so no release takes anything away.
  - Each live check stays small.
  - A defect in the overlay's shell surfaces before two more parts depend on it.
- **Sources:** `2026-11-29-custom-instruments` "The split" ("See each split through to completion", where each part released separately), against `2026-11-10-intuitive-source-layout` "One PR with the instruments change".

Nothing else is his. Every other open point is settled below, or belongs to the council and the design.

---

## 5. Settled, and open

### Settled (evidence or a ruling decides each)

1. **Modes.** Outside TUI, `/jefferson` answers exactly as it does today: the no-footer line through `notify`. RPC forwards it, and JSON and print drop it. The text report is deleted.
   - This is the narrow correction to R16, which Joel delegated ("as you see fit"): its stated premise is false (trap 1), and building a store in RPC just to keep the report would be new machinery for a mode he has no opinion on.
   - The conductor should correct the recorded wording of Janet's call in R16.
   - No mode check is needed: the existing store guard already separates the cases.
2. **No footer in TUI:** the same message, and no overlay (2026-11-30 ruling).
3. **Live values.** Each render takes one sample and every row reads it. There is no line cache, no timer, and no call to `expireAt` or `rendered()` (traps 2 and 3).
4. **`$timed` is described, not timed live** (the accepted proposal in the brain note). `$bar(...)` draws small with the live value. Both copy as written; modifier rows copy as `|name`. The conductor should carry that proposal text into R12 so the decision lives in the change.
5. **One home for the three stop colours.** The wordmark places them at 0, 0.41 and 1, because 0.41 describes its letters. The frame spaces them evenly, as Joel approved it in the lab. The left edge takes the first stop, the right edge the last, and the corners are as in the lab. Flag the frame for the live check.
6. **The art.**
   - It is held as six glyph rows in a `.ts` module, coloured from that gradient (0 mismatches) and drawn through `theme.style` with `parseColor`.
   - The sextant art does not ship.
   - There is no narrow-width rule: lines clip like any other (R4, "don't sweat my phone").
   - The header shows no version.
7. **Colours.** The list is `theme.colors` keys filtered by the existing `foregroundCheck`, minus names a modifier shadows: 48 names.
8. **The contract keys.**
   - Names: `group` and `meaning`. Code-level names are ours, and the column is "Meaning".
   - They are optional strings on the part of `ContractVariable` both halves share (`instrument-contract.ts:37-46`), so composed variables take them too.
   - They are copied through `VARIABLE_COPY`; its `satisfies Record<keyof VariableDeclaration, …>` makes the type check force this.
   - They are vetted like every other member, so the first fault refuses the registration (the existing rule, `registration-listener.ts:205-209`).
   - Jefferson's own variables use the same keys. `InternalVariable` derives from the contract type, so it gets them with no extra code.
9. **Jefferson's groups.**
   - The eight headings, in order and with the membership Joel accepted: Model 3, Context 3, Messages 5, Tokens this session 8, Tokens last turn 5, Cost 4, Workspace 3, Status 2. That is 33, which matches the measured set.
   - A heading appears once, at its first member, and gathers all its members in registration order.
   - Each heading string is written once.
10. **Tabs.** A source with nothing in a section has no tab (R7's own rule). The overlay opens on Variables, at Jefferson's tab (R5, "the first screen").
11. **Number column.**
    - It shows the number a modifier or `$bar` reads.
    - It is blank when there is none, and blank for a provider's Boolean (number-modifiers R4, R13).
    - A form row shows its variable's number.
12. **Copy.**
    - Variable rows copy `$name` or `$name|form`, with extensions' names in full.
    - Instrument rows copy the name a row writes: bare for Jefferson's own (2026-11-16 "Bare names are just Jefferson's"), the bare key for the file's own, and `ext.name` for an extension's.
    - The clipboard is injected and awaited, and its error is shown.
13. **Words, configuration and arguments.**
    - User-facing text says "configuration file", "row" and "instrument". R10's "document" is the ruling's word, not the overlay's.
    - The overlay has no configuration key.
    - Any argument opens the same overlay.
14. **R6 supersedes number-modifiers R14,** and the layout clause of statusline spec `:4948`. The rule that Shows is the variable's own text still binds.

### Open for the council and the design (my recommendation on each)

- **Where the overlay lives.** The constraints are trap 5, ADR 0009's frame, `footer-setup.ts` as the model for the host-factory call, and `variables-report.ts` as the precedent for a pure content file directly under `extensions/jefferson/`.
  - Recommendation: a pure content builder directly under `extensions/jefferson/` (registry, readings and `format.ts` in, plain rows out); a view directory that takes only plain data and pi-tui; and startup wires the command.
- **Height and scrolling.** Recommendation: budget from `tui.terminal.rows`, with one home for the height (trap 11). The highlight scrolls into view.
- **Column widths and the Meaning drop.** Clip with `truncateToWidth`, size pads with `visibleWidth`, and emit a reset before every pad.
- **A provider that groups only some of its variables.** Recommendation: ungrouped variables come first, with no heading, then each group in order of first appearance.
- **An empty or whitespace-only `group` or `meaning`.** Recommendation: treat it as absent. Control characters collapse, as Shows does today.
- **How long the copy confirmation lasts.** Recommendation: until the next key, which needs no timer.
- **Where the spec states groups and meanings.** Under ADR 0032, a central membership list would be a second home for 33 names.
  - Recommendation: one requirement states the eight headings in order, and says that each of Jefferson's variables carries one heading and a meaning.
  - Membership and the meaning text live in code, and tests pin them.
- **How the Number column writes a number.** Recommendation: the raw number, with no `Intl`, so it shows what modifiers receive and no pinned string depends on ICU.
- **One home for the meanings: `docs/instruments.md`'s table or the code** (trap 14, minor).
- **Where `wordmark.py` lives once the change archives** (minor).
- **Part 2's own questions:**
  - Which columns the Instruments tables carry. Recommendation: the declaration's facts (name, label, format), with no second binding path.
  - Which formats Rows shows for an instrument with thresholds or `active`/`inactive`. Recommendation: the format in force now, read live.
  - How Rows shows a pending, unknown or refused instrument, and how it says the default row is showing because the file was absent or rejected.
- **Part 3's own questions:**
  - Which example variable each modifier uses. That table must provably cover exactly the keys of `MODIFIERS`.
  - The configured `locale` has to reach the examples.
  - The order the colour names appear in.

---

## 6. Whether to split, and where

**Split it into three changes.**

1. **`reference-overlay`: the overlay and its Variables section.**
   - Covers R1–R9, R11, R13–R16: the frame, the wordmark, section keys (only `v` exists yet), Variables tabs, highlight, copy and live values.
   - Adds the two contract keys and their author docs, Jefferson's 33 groups and meanings, and retires the text report (its specs, ADR and docs).
   - The contract keys ride here because the Variables table is their only reader. Shipped alone, they would be fields nobody reads.
2. **`reference-instruments-and-rows`: `i` and `r` (R10).**
   - It exposes the file's own definitions, the names, formats and live state of placed instruments, where the configuration came from, and a registry listing of instruments by source.
   - It revises two recorded decisions (trap 4) inside the repository's most intricate file (`configuration.ts`, 1,036 lines of holders and watches).
3. **`reference-modifiers`: `m` (R12).**
   - It enumerates `MODIFIERS`, lists the theme's colour names (with the `dim` rule), builds live examples in the configured locale, and adds the Visuals group.
   - It touches `format.ts` and the theme rulings, and nothing parts 1 or 2 touch.

**Reasons:**
- Part 1 alone replaces everything the report does, so nothing regresses at any release.
- Parts 2 and 3 touch disjoint code and carry disjoint traps, so they can run in either order after part 1.
- Each part revises different recorded decisions, and each deserves a readiness review that is not drowned by the shell.
- `custom-instruments` showed what one change of comparable reach costs: five readiness rounds with no clean round, then a split.
- How the three parts release is Joel's question in section 4.

---

## 7. Prototypes

None requested. Every behavioural question this orientation found was settled by reading pi's source in both versions or by a measurement:
- live redraws on the shared TUI;
- commands running mid-stream;
- the colour-mode path;
- the theme's colour names;
- the art's colours, recomputed exactly.

A wrong guess on any of them would cost less than a prototype, and Joel's live check covers what is left.

---

## What this pass relies on later gates to check, and did not cover

- I did not run pi interactively. Overlay behaviour comes from reading pi 1.4.0 and 1.7.0's unbundled code, not from watching it; Joel's live check is where it is observed.
- I did not verify whether tmux or herdr forward OSC 52. That only matters for remote sessions.
- Of taiknr I read only its registration's shape: 19 variables, with no group or meaning keys and no instruments.
- I did not read `docs/formats.md` in full.
- I did not check pi 1.7.0's minified bundle.