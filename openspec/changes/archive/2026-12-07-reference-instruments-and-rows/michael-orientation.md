# Michael's orientation: reference-instruments-and-rows

This orientation pass covers part 2 of the three stacked changes. The branch is `reference-instruments-and-rows`, cut from `reference-overlay` at `3a0cc31`. This is a consult: it approves nothing, and every gate still runs. I edited nothing. This is the complete artifact for `openspec/changes/reference-instruments-and-rows/michael-orientation.md`.

**Read in full:**
- This change's `owner-rulings.md`, `plan-context.md` and `research-eleanor.md`.
- Part 1's `owner-rulings.md`, `proposal.md`, `design.md` (all 1,062 lines), its four spec deltas, `research-chidi.md` with its 1.8.0 addendum, `michael-orientation.md`, `michael-council-rulings.md`, and `.pi/marbleization/reference-overlay/validate-adjudication.md`.
- All 23 archived `owner-rulings.md` files.
- ADR 0026, ADR 0030's lines on `/jefferson`, `ARCHITECTURE.md`, and the brain note `report-commands-as-overlays.md`, which holds the exact proposals Joel accepted.

**Read in code:** `startup.ts`, `configuration.ts`, `registration.ts`, `registration-listener.ts`, `instrument-binding.ts`, `row.ts`, `shipped.ts`, `reference-content.ts`, `reference-lines.ts` and `reference-view.ts`. I also read Joel's `~/.pi/agent/pi-jefferson.json` without changing it.

**Measured** in a clone under `mktemp -d`, since removed. The project checkout is untouched.
- Baseline on Node 26.13.1: `pnpm typecheck` is clean, and `pnpm test` passes 1119 of 1119.
- I wrote two probe scripts, cited under the traps below.

---

## 1. The decisions that bind this change

### Joel's rulings for this change

These are this change's `owner-rulings.md` R1–R6. Each quotes part 1's rulings.

| Decision | Source |
|---|---|
| Rows is "a bit of a guide for 'why you see that there and where it's coming from'". It lists each row in order, each row's instruments, and each instrument's format. The source is stated once at the top, with the reason if the file was rejected. For each instrument it says whether Jefferson ships it, the file defines it, or an extension provides it. | R1 (part 1 R10) |
| "Stated once" rests on a fact, not a preference: Jefferson reads exactly one file. `readConfiguration` picks a trusted project's file, otherwise the agent's, otherwise the default row (`configuration.ts:978-1033`). | R1, Janet's correction, checked in code |
| There is an instruments reference. Part 1's decided text: "lists the instruments that can be placed, by source". | R2; part 1 R10 |
| Sections are `i` and `r`. Tab in Instruments cycles: Jefferson's shipped instruments, the file's own, then each extension that provides instruments. Rows has no tabs. "The header shows the sections with their letters, like a menu bar." | R3 (part 1 R5) |
| An extension's Instruments tab exists only for an extension that registered instruments this session, under its registered name. | R4 (part 1 R7) |
| Laptop and monitor widths. One table per tab with heading rows, "as it fits instruments". Arrows and `j`/`k` move; enter or `c` copies the name as written. Values are live. The frame and the wordmark as approved. | R5 |
| This branch adds `i` and `r` only. The archive order is 1, 2, 3 on branch 1, after Joel's single live check. One release. | R6 (part 1 R17) |

### The accepted proposal behind R13

From the brain note, 2026-12-03. Janet proposed that "the Shows and Number columns **(and the Rows tab's rendered rows)** update while the overlay is open". Joel answered: *"Live. It's easy, isn't it?"*

This is the only recorded description of what Rows shows as a value.

### Part 1's rulings that bind here too

- R2: the gradient frame.
- R3: the approved art, used as it is.
- R8: Jefferson infers nothing.
- R9: the keys.
- R13: values are live.
- R16: outside pi's terminal mode, `/jefferson` behaves as before.

### What I approved, which binds this work

- **Part 1's design, D1–D15.** In particular:
  - D2: columns are sized from fixed facts, and a text column clips with `…`.
  - D3: the height budget.
  - D8: the content builder and view seam, and that only the visible tab is read.
  - D10, its first rule: the tab and the highlight are held by name.
  - D10, the hints literal.
  - D10, its last rule: every table line is drawn in the default foreground except the parts it names.
  - D11–D12: frames, with nothing subscribed.
- **My part 1 council rulings.** In particular:
  - Ruling 17, the stacking mechanics: requirement text states the present shape, and a MODIFIED block carries part 1's final text with every scenario.
  - The builder sits directly under `extensions/jefferson/`, and the view takes plain data.
  - Containment follows the variable.
  - No line cache.
- **My part 1 validate approval.** It declined the tab-strip clip, and it confirmed there is no scroll cue (D3). Both carry into the `i` section's tabs unless this design decides otherwise.

### Archived rulings, read at the full breadth of Joel's words

- Users read "row", "instrument" and "configuration file", and never "cell", "entry" or "document" (2026-11-15; 2026-11-16 "There is no entry"; ADR 0015; `AGENTS.md`, Words).
- Warnings place an instrument as `row N, instrument M`, counted from 1, and use the sentence "is not a known instrument". Joel answered "yes" to both (2026-11-15).
- "Bare names are just Jefferson's." A provided instrument is placed by its full name, and Jefferson composes `<extension>.<name>` (2026-11-16). Everything under `jefferson.` is Jefferson's (2026-11-16).
- J1(b): a provided instrument whose settings do not fit its registration is refused alone, renders `blank`, and warns (2026-11-15). An `instruments`-block entry for an instrument that never registers is silent. A row naming one warns after startup (2026-11-16).
- A configuration file defines instruments, and a definition lives in the read and never enters the registry (custom-instruments, 2026-11-30; ADR 0026).
- `blank` stays the placeholder and the fallback. `spacer` fills and draws nothing (number-modifiers R15).
- `active` and `inactive` are whole formats, and the latest flag value picks between them (state-based-instruments R1, R3). ADR 0030: `/jefferson`'s Shows column keeps the provider's words "beside a row that shows the user's".
- Names are declared once, "not hardcoded and strewn about" (2026-11-05). "Don't invent what we don't have to" (2026-11-03). pi is the source of truth (2026-11-05).
- Joel's `~/.pi/agent/pi-jefferson.json` is never edited by a task (2026-11-06). His live observation comes before the archive, and the merge waits for his go (2026-11-08).
- User docs get a complete editorial pass on Opus 5.5 with what-the-fork, my-voice and clear-prose. Markdown is not hard-wrapped. The author guide states the contract and prescribes no code (2026-11-16).

### Standing records

These record decisions; their provenance was checked above.
- ADR 0009: process flow sits directly under `extensions/jefferson/`, and `components/` never imports configuration.
- ADR 0026.
- Part 1's MODIFIED "A grouping directory this change adds has a stated rule".
- `AGENTS.md`: erasable TypeScript only; Node 22 and Node 26; a pad needs a reset; measure columns.

### Not decisions

These are assumptions or recommendations, and I tested them rather than defending them.
- **Eleanor: "a dotted key is used as written" for a definition.** This is false. Only a bare key that is no shipped instrument's name defines one, and the loop skips dotted keys (`configuration.ts:630-633`). A dotted spelling resolves only when a row writes `jefferson.custom.<name>`.
- **My part 1 orientation's notes for part 2** (Instruments columns; the format in force) are recommendations, not rulings. I re-test them in §5.

---

## 2. What the change must not touch or foreclose

- **The footer and the store's timing.** No render change. The overlay never expires or commits the footer's readings: part 1's "The overlay leaves the store's readings alone". Trap 1 shows how Rows would break that.
- **The configuration surface.** No new key. How a file is read, accepted and rejected stays the same, and so does every warning's text. Joel's file stays untouched.
- **ADR 0026.** Definitions never enter the registry.
- **The published contract.** `exports["./instruments"]`, the two channels and the registered names stay as they are, and no declaration gains a key.
- **The Variables section as part 1 built it.** It changes only where the section mechanism and the menu bar require, and each such change is written in a MODIFIED block.
- **Part 3, `m` for Modifiers.** It is a fourth section with no tabs and its own columns, and its builder must read `MODIFIERS` from the source root, since a file under `components/` may not import `format.ts`. So the section mechanism part 2 builds must take a fourth section by adding one entry in one place. The menu bar must hold four sections: measured, 50 columns.
- **Modes outside pi's terminal.** Unchanged (R16).
- **The startup warning's rule** for what is still unknown or pending (`startup.ts:84-92`). Rows must say the same thing the warning says.

---

## 3. The traps, measured

1. **Drawing a placed instrument from the overlay reaches the store's expiry.**
   - Measured: I placed a file instrument with format `$timed(model, 5) $model` and rendered its holder once, outside any footer. The read's `expireAt` was called once, with instant 6000.
   - The binding forwards every expiry (`instrument-binding.ts:576`), and startup wires `expireAt` to `store.expireAt`.
   - So a Rows value drawn through the placed holder makes part 1's "MUST NOT expire or commit the footer's readings" false.

2. **The read discards what Rows and the file's tab need.**
   - Measured: a returned `Configuration` carries only `rows, rowGap, namesNotice, path, unknownNames, pendingNamespaces, warning`, and a cell carries only `holder, align`.
   - Definitions live only in the read's private state (`configuration.ts:228`).
   - With no file present, `path` is still the agent path, the warning is `undefined`, and the default row has 10 instruments. So the result does not say "no file".
   - A rejection's reason exists only inside the warning string (`configuration.ts:1008`, `:1031`).
   - Why a cell carries no name: custom-instruments' design D10 removed it because nothing asked (`row.ts:12-17`). That was a design call, not a ruling, and this change brings the consumer that now asks.

3. **An instrument's state changes after the read.**
   - A held or unknown provided name is filled when its extension registers.
   - A refusal found when a late registration arrives is reported to the fault ledger and leaves the holder on `blank` (`configuration.ts:902-905`). Nothing else records it.
   - Startup's warning decides "still unknown" and "still pending" at completion (`startup.ts:84-92`).
   - Rows' state must be read live, and it must follow the same rule as that warning, kept in one place.

4. **Duplicate names freeze the highlight in Rows.**
   - Measured on part 1's view: I gave it lines named `gitInfo, spacer, spacer, context` and pressed `j` four times.
   - The highlight went from `gitInfo` to `spacer` and stayed there. Two lines carried the `→ ` marker, and `context` was never reached.
   - The cause: D10 holds the highlight by its copy text, through `indexOf` and `entry.name === highlight` in `reference-view.ts`.
   - Joel's own file places `spacer` twice in row 3, and placing one instrument in two rows is ordinary.

5. **The key hints do not fit with the section letters.**
   - The hints row is 68 columns today.
   - Adding `· i instruments · r rows` makes it 93, but the inner width at the minimum render of 76 is 72.
   - Without the section letters the hints are 54 columns.
   - A menu bar reading `v variables · i instruments · r rows` is 36 columns, and 50 with `m`.
   - The hints literal is pinned at `tests/reference-view.test.ts:342` and `:749`.

6. **A menu-bar row moves D3.**
   - The fixed rows go from 6 to 7.
   - The art threshold moves from 20 to 21 usable rows, which is 22 to 23 terminal rows. At 24 rows the art still shows, with 9 body rows instead of 10.
   - Pinned by E6 (`tests/jefferson.test.ts:230-231`: `[22, 20, true]`, `[21, 19, false]`) and V25 (`tests/reference-view.test.ts:623-656`).
   - Part 1's "The keys and the highlighted line stay in view" and "The wordmark shows only when the rows can hold it" both list the fixed rows.

7. **User formats are long.** Measured in Joel's file:

   | Instrument | Format length (characters) |
   |---|---|
   | `tokenUsageInTurn` | 202 |
   | `monetaryUsage` | 154 |
   | `taiknrUsageInTurn` | 136 |
   | `context` | 84 |

   At an inner width of 72, a Format column clips almost every format a user wrote.

8. **Rejection reasons are long.**
   - Measured reasons run 75 to 110 columns. For example: `row 1, instrument 1: has an unrecognised key "width"; an instrument in a row takes only "instrument" and "align"`.
   - Joel's agent path is 45 columns.

9. **The seam is shaped for Variables.**
   - The line type (Variable, Shows, Number, Meaning), the view's four columns and their width plan, and the hints literal are all part 1's approved code.
   - Generalizing them on this branch is legal, because it is one release.
   - But every test expectation that changes must be stated by the design, or it is an edited expectation at the implementation gate.
   - The tab's `label` field still has no production reader (part 1 minor N1).

10. **A part 1 requirement literally forbids part of Rows.**
    - Part 1's statusline ADDED "The Shows column is the variable's own text" says "No table MAY add a column for the two states".
    - Read literally, that covers Rows, which shows an instrument's format in force. That may be its `active` text.
    - ADR 0030:37 scopes the intent to variables: the table keeps the provider's words "beside a row that shows the user's".

11. **The file's tab needs a source name no extension can take.**
    - Extension names must match `^[A-Za-z0-9_]+$` (`registration-listener.ts:70-72`), and `jefferson` is refused (`:233-237`).
    - So any name containing a dot, or the word `jefferson`, cannot collide. `jefferson.custom` mirrors the definitions' own prefix.

12. **The registry cannot list instruments by source.**
    - Declarations are keyed by full name, with no listing (`registration.ts`).
    - An extension's instruments are the names before the first dot, since an extension name has no dot.
    - A later registration appends instruments, and `clearProvided` drops them.
    - Both known providers register `instruments: []` (taiknr `jefferson-instruments-declaration.ts:121`; `openrouter-console.ts:842`). So no real session today has an extension Instruments tab, and only tests prove one.

13. **With no live sample, Rows must draw nothing.**
    - Part 1 reads no variable when the store is released (D8).
    - Rows must likewise render no instrument then. A provided instrument reads fields that only shutdown clears.

14. **Three different causes give the same default row.**
    - The default row is ten `blank`s (`configuration.ts:688`; measured, 10 instruments).
    - Causes: no file; an unreadable or rejected file; an accepted file with no `rows` (`:839`).
    - The source statement must tell them apart. Today only the warning tells two of them apart.

15. **Entries past the tenth are dropped silently.** They are validated but not drawn, and nothing warns (`configuration.ts:769`; statusline "A row above the ceiling").

16. **"Row" means a footer row inside Rows.** So drawn text there never calls a table line a row. The lines you select are instruments.

17. **The command's description becomes false.** `startup.ts:131` says "Show every variable, and what each one shows now, over the transcript". That is a code string to change.

18. **One binding serves every placement.** Every placement of a name shares one bound instrument (`ARCHITECTURE.md:45`), so facts about one placement cannot be stored on the binding.

19. **Nothing exposes the format in force.**
    - A parsed format keeps no source text (`format.ts:36-41`).
    - Neither the bound instrument nor the provider wrapper exposes which state is in force (`instrument-binding.ts:36`, `:380-397`).
    - So showing "the format in force" needs the written strings kept, and a way to read the state.

---

## 4. The questions only Joel can answer

**None.** Nothing needs Joel before the council, so the conductor does not stop.

Each item below could look like his to decide. Each is already settled by a recorded decision or by evidence. They are written here in terms of what a user sees.

- **Does Rows show what each instrument is drawing right now?** Yes.
  - R13's accepted proposal names "the Rows tab's rendered rows" as something that updates live.
  - R1's purpose is "why you see *that* there".
  - The overlay covers the footer (D3: it fills the usable rows), so the user cannot glance down at what they are asking about.
  - The mechanism is open (§5, open point 4).
- **Does each instrument get a one-line meaning, as variables do?** No.
  - Variables got one because Joel approved a new contract key, and the table was its reader (R8).
  - Nothing asks for one for instruments.
  - The default label and format already describe each shipped instrument; `docs/instruments.md`'s table uses those same three facts.
  - "Don't invent what we don't have to."
- **Does the Instruments section draw a live preview?** No. No ruling or accepted proposal names a value for instruments.
- **Does Rows mention a project file that was ignored because the project is not trusted?** No. R1 fixes what the statement holds. Adding this would be new scope, so it would be Joel's, and I recommend leaving it out.
- **Do the section letters move to a bar at the top, costing one body row?** Yes. R3 places them in the header "like a menu bar". At 24 terminal rows the art still shows. The look goes on the live-check list.
- **Does a long format clip in Rows?** Yes. R4 (laptop and monitor widths) and D2 (a text column clips) settle it. The file it came from is named at the top.
- **What words does Rows use for an instrument that draws blank?** The startup warnings' words, which Joel approved on 2026-11-15.

**The ticket against the plan.** Part 2's R1–R6 agree with part 1's R5, R7, R10 and R17, and with each other. R1's "stated once at the top" describes the running system, so no document has moved past it.

---

## 5. Settled, and open

### Settled

The evidence or a decision settles each of these.

1. **Sections.** `v`, `i` and `r` choose them (R3). The overlay still opens on Variables (part 1's spec; R5). `m` stays unbound until part 3. An uppercase letter does nothing.
2. **Instruments tabs.** In order:
   - Jefferson's tab.
   - The file's own tab, only when the file in force defines at least one instrument.
   - Each extension that registered at least one instrument this session, in registration order.

   A source with nothing in it gets no tab (R3, R4; part 1 settled point 10). The list is read every frame, and each tab is held by its name (D10). No Instruments tab is hard-coded (2026-11-05).
3. **The file's own tab** lists the definitions of the file the footer was installed from. It reads them from that read, never from the registry (ADR 0026). An absent, unreadable or rejected file has no such tab.
4. **An Instruments line carries the declaration's facts:** the name as a row writes it, the default label, and the default format. For the file's own tab, the format is the definition's. No contract key is added (see §4).
5. **What a line copies.**
   - Instruments: the bare name for Jefferson's own, the bare key for the file's own, and `ext.name` for an extension's (2026-11-16; ADR 0026).
   - Rows: the instrument's name exactly as the row wrote it (R9).
6. **Rows is one page with no tabs** (R3). `tab` and `shift+tab` do nothing there.
   - Each footer row is a heading line, `Row N`, counted from 1 (2026-11-15).
   - One selectable line follows for each placed instrument, in order (R1; R5's tables with heading rows).
7. **Where Rows says the footer comes from.**
   - The source is stated once at the top: the file that was read; or that there is no file; or that the file could not be read or was rejected, with the reason; or that an accepted file places no rows.
   - In each default-row case it says the default row is what shows (R1; trap 14).
8. **What Rows says for each instrument.**
   - Whether Jefferson ships it, the file defines it, or an extension provides it (R1).
   - For one drawn as `blank` instead, why, in the startup warning's words, read live and by the same rule that warning uses (traps 3 and 13).
9. **Rows shows what each placed instrument is drawing now, live** (see §4).
   - It is drawn as plain text, in the default foreground, as D10's last rule decides for every table line.
   - It reaches no store expiry (trap 1).
   - It draws nothing when the store holds no sample (trap 13).
10. **Containment.** A provided instrument drawn for Rows goes through its existing boundary (`containProvided`). No new fault kind is added.
11. **The section letters move to the header menu bar.** The hints stop naming them (R3; trap 5).
12. **Unchanged:** configuration keys, warnings, the footer, the contract, and registered names.
13. **Stacking** follows ruling 17.
    - Every MODIFIED block carries part 1's final text with every scenario.
    - Requirement text states the present shape.
    - The statusline line "No table MAY add a column for the two states" is narrowed to the Variables tables (trap 10).
14. **Joel's single live check** (part 1's task 7.3) gains part 2's items:
    - the menu bar;
    - the art showing from 23 terminal rows;
    - Rows' statement with no file and with a rejected file;
    - Rows' live values;
    - the file's own Instruments tab.

### Open for the council and the design, with my recommendation on each

1. **One place that lists the sections.** It holds each section's letter, its label, whether it has sources, and its columns with their give-way order, so part 3 adds `m` as one entry.
   - The content function takes the section and the source.
   - Part 1's Variables width plan (D2) stays as it is.
2. **A line's identity, apart from what it copies** (trap 4). Every selectable line carries an identity unique within its tab, plus a separate copy text, and the highlight is held by the identity.
   - In Variables and Instruments the identity is the copy text.
   - In Rows it is the row and the position.
   - This revises D10's "held by its line's name" and the comment on the line type in `reference-lines.ts`.
3. **The read model** (traps 2, 3, 14 and 18). I recommend the read's result carry three things beside `rows`:
   - one record per placement: row, position, the name as written, the full name, whose it is, alignment, and a live state that a late registration updates;
   - the definitions in force;
   - the file's state, with the rejection reason held once.

   Keep this off `Cell`, so the row type stays the footer's own and keeps its reason. Rows' state and the startup warning use one shared rule.
4. **Rows' live value without the store** (traps 1, 18 and 19). There are three options:
   - **(i)** The bound instrument answers, for one sample, what it draws and the written format of the state in force. It forwards no expiry, and it is wrapped by the same containment as `render`.
   - **(ii)** A second binding made for the reference, with an expiry that is thrown away.
   - **(iii)** No value at all, which contradicts settled point 9.

   I recommend (i). One binding and one choice of state means Rows can never disagree with the footer ("every placement in every row reads that one choice", `ARCHITECTURE.md`). Option (ii) re-parses every format, and has to follow every late registration as well.
5. **Which format Rows shows.** I recommend the format of the state in force, written as the file wrote it, or else the declaration's default. Its column's width comes from every state's format, so the column never moves (part 1's fixed-facts rule).
6. **The menu bar.**
   - It is one fixed row, under the art and above the tab strip.
   - The open section is drawn in `accent` and the others in `muted`, as the tab strip is drawn.
   - In D3's priority it comes right after the two edges.
   - The design restates D3's table and the new E6 and V25 numbers (trap 6).
7. **The hints, per section.** Drop the section letters. Leave out `tab sources` in Rows, which has no sources.
8. **Switching sections.**
   - While the overlay is open, each section remembers its tab and its highlight.
   - A section's first visit opens on its first tab and first line.
   - Pressing the letter of the section already open changes nothing.
9. **Rows' columns** (trap 7). I recommend four:
   - the instrument as written;
   - whose it is, or the reason it draws blank;
   - what it draws now;
   - its format.

   The instrument name gives way last, because it is what gets copied. The format clips with `…`. Every width comes from fixed facts only.
10. **The source statement in Rows** (trap 8). In Rows, the tab-strip row is free. It can carry the source, and the sentence row can carry the reason; both clip by columns. Whether a path prints as the warnings print it, or shortened under `~`, is the design's choice.
11. **Labels and sentences.**
    - The file's own tab needs a label, and its source name follows trap 11.
    - An extension's Instruments tab may take a sentence built like R7's: how a name is written first, then where it comes from.
    - The words are bound by the vocabulary rulings.
12. **Instruments past the tenth** (trap 15). I recommend listing them, marked as not drawn. Rows is the one place a silent cut can be seen, and the mark comes from a fixed limit of 10.
13. **Order within Jefferson's tab.** I recommend registration order (`SHIPPED`) with no headings. Declarations carry no group, and R8 rules out inferring one.
14. **Where the content builders live.**
    - One builder per section, directly under `extensions/jefferson/` (ADR 0009).
    - Part 1's "The reference's content builder sits directly under extensions/jefferson/" is modified to name the builders, and to name configuration among what `components/reference/` may not import.
    - The export pin and L1 follow.
    - The command description is updated (trap 17).
15. **Spec deltas.** These part 1 requirements are modified, each with its full final text:
    - "A section is chosen by a letter key".
    - "The tab strip is read every frame, and the tab follows its source's name".
    - "The highlighted line is marked as pi's select list marks its own".
    - "Enter or c copies the highlighted line's name".
    - "The overlay leaves the store's readings alone".
    - "The keys and the highlighted line stay in view".
    - "The wordmark shows only when the rows can hold it".
    - statusline: "The Shows column is the variable's own text".
    - extension-source-layout: the builder requirement.

    Instruments and Rows get ADDED requirements. That leaves "Each tab is one table with one column header" and "Tab and shift-tab cycle a section's sources" true as written for Variables.

### Prototypes

None requested.
- The two runtime questions that could have needed one are answered by measurement: whether drawing a placed instrument reaches the store (trap 1), and how part 1's highlight behaves on duplicate names (trap 4).
- Open point 4 is a choice among designs whose behaviour is already clear from the code. The council can settle it, and Derek's red/green run proves whichever is chosen.

---

## What this pass relies on later gates to check, and did not cover

- I did not run pi. Overlay behaviour is from part 1's measured design and Chidi's research (1.4.0, 1.7.0 and 1.8.0). Joel's live check observes it.
- I measured on Node 26.13.1 only. Node 22 is CI's.
- I did not run `openspec validate` on this change, which has no proposal or deltas yet. Ruling 17's measurement of stacked MODIFIED blocks stands.
- Of taiknr and the OpenRouter console I read only their registrations' `instruments` member.
- I did not re-read part 1's council lens reports or every design-review round. I relied on my council rulings and the approved design that records their outcome.
- The D3 numbers with a menu bar (trap 6) are arithmetic from D3's own rule, not a render. The design must pin them with E6 and V25.