{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design with the proposal and delta specs as the binding scope, but first settle four structural seams that the specs currently leave split between artifacts: (1) the ADR 0036 contradiction — the spec's 'Table rows use the painting's palette roles' pins the view painting every cell while the builder stays 'default foreground', which the orientation says is settled but ADR 0036 and AGENTS.md still forbid; (2) the ADR 0009 boundary the Rows picture crosses — the spec makes the view draw the footer's own layout tree, and `components/reference/` may not import `components/row/` or `components/instruments/`, so the picture's home (builder-built lines vs. a view-drawn shape) must be named; (3) one home for the palette — hex literals are now written in three places (owner-rulings R2, the spec's three colour requirements, and eventually `wordmark.ts`/a palette file), and `WORDMARK_STOPS` already holds pink/magenta/purple (T10); (4) Rows' body shape — `ReferenceLine` carries `texts[]` only, and the picture+card+source statement is a non-table body that the section record cannot express without a new shape, which is exactly what ADR 0034's four-place rule was built to prevent. Also fix five citation targets that point at sections that do not exist.",
  "findings": [
    {
      "id": "S-1",
      "severity": "major",
      "location": "openspec/changes/reference-look/specs/reference-overlay/spec.md — 'Table rows use the painting's palette roles' and 'Modifiers draws each live example through the format language' vs. openspec/changes/reference-modifiers/design.md D2 and docs/adr/0036",
      "finding": "The spec pins the view as the painter of every column role ('unhighlighted variable names render bright, forms lavender, shows values sand…'), and the orientation calls this 'Settled: the view paints the roles, declared per column in the section record'. But ADR 0036 (still standing, and still cited by AGENTS.md 'Adding a reference section' step 4) says table styling belongs to the builder and the view has no styling switch; part 3's D2 rule says a table line 'draws in the default foreground except where a section's own requirement has its builder emit styled text'. The proposal says the docs pass will 'revise 0036', but no artifact states which decision wins when the design is written, and the spec's requirement text is the one a reader treats as settled.",
      "rationale": "Two artifacts bind opposite homes for one fact (who chooses a cell's colour). The design gate will otherwise re-litigate it, and whichever it picks leaves a standing ADR and an AGENTS.md instruction false until the docs pass, which is after implementation approval.",
      "concrete_case": "A coder implements D2 of part 3 as written (builder emits styled `texts`), the view passes SGR through untouched, and the new requirement 'Variables row roles' fails its own test because the view never painted `name` bright; or the coder implements the spec and a reviewer blocks it against ADR 0036.",
      "recommendation": "Add one line to the proposal's Modified Capabilities (or a council ruling) stating that this change supersedes part 3 D2's default-foreground rule and ADR 0036's 'no styling switch in the view', with the roles declared per column in `SECTIONS` (as the orientation's row 8 says), and make the ADR revision a stated changed expectation rather than a docs-pass item. Alternatively keep painting in the builder — but pick one, in one place."
    },
    {
      "id": "S-2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Rows draws each placed instrument live in the footer picture' + 'Rows points to the picked instrument with a detail card' vs. ADR 0009 / extension-source-layout and components/reference/ import rule",
      "finding": "The picture is 'drawn with the footer's own row layout and each placed instrument's live styled output… read on the bound instrument', with 'placement spans' reported so the picked one can be underlined. `components/reference/` may import only its own directory, `data/` types, contract types and host packages (ADR 0009, L1 test), so it cannot call `planRow`/`HStack` or `holder.current.drawn`. The orientation (T4) resolves this by having Rows' builder build the picture and hand the view a body shape 'any section can use'. The spec does not say that; it reads as if the view draws the picture, and the proposal's Impact lists both `components/row/` and `components/reference/` as touched 'subject to Prototype P1'.",
      "rationale": "This is the one place this change can create a god module or break the import rule: either the view learns a second body renderer (per-section code, against ADR 0034) or `components/reference/` imports `components/row/`. The spec should state the observable and the proposal should name which module owns the picture, so the design cannot drift.",
      "concrete_case": "A coder, reading 'Rows draws each placed instrument live in the footer picture' as a view duty, adds `import { planRow } from \"../row/row.js\"` to `reference-view.ts`; `tests/jefferson.test.ts` L1 fails and the implementation gate blocks on an import-boundary edit rather than a look defect.",
      "recommendation": "Reword the two Rows requirements to the observable ('the picture shows the footer's rows at the overlay's width, each drawn placement underlined when picked') and add to the proposal's Impact: 'Rows' picture and card are built by `reference-rows.ts` and handed to the view as a body shape in `reference-lines.ts`; the view draws it with no Rows code.' Name the ADR 0034 extension the orientation already asks for."
    },
    {
      "id": "S-3",
      "severity": "major",
      "location": "owner-rulings.md R2 items 2, 4, 5, 7; specs/reference-overlay/spec.md 'The header shows the sections with their letters', 'Jefferson and Modifiers groups take their painting colours', 'Table rows use the painting's palette roles', 'The highlighted item carries the star cursor'; michael-orientation.md T10",
      "finding": "The painting's hex values now have three homes in this change's artifacts: owner-rulings R2 (the ruling, which is the source), the three spec requirements (which restate them as MUST values), and the code home the orientation settles ('one palette home inside components/reference/, sharing the stop colours with the wordmark'). The proposal's open question 'Single home for group colours' acknowledges the group colours, but the pill colours (`#fd3064`, `#f41cb0`, `#a41eff`, `#3aa7ff`) are written into a requirement while `WORDMARK_STOPS` already holds three of them and `SECTIONS` will hold the fourth — and `#3aa7ff` is also the Context group colour, so one hex serves two roles with no stated relation.",
      "rationale": "Feature-spec standard §1: keep one home for each fact. A spec that pins hex literals turns a palette tweak into a spec edit and a test edit, and the pink/magenta/purple trio already has a home (`wordmark.ts:35`, T10).",
      "concrete_case": "Joel later asks for a slightly different magenta; a coder edits `WORDMARK_STOPS` and the frame and pills move, but the spec's 'Jefferson and Modifiers groups take their painting colours' still says `#f41cb0` for Workspace and a test pinning it goes red for a reason nobody can trace.",
      "recommendation": "Keep the hex values in owner-rulings R2 (the ruling) and in the one palette module; have the spec requirements name roles ('the open pill fills in its section colour', 'each group draws in its assigned painting colour') and cite R2 for the values. Record in the proposal that pill colours, group colours and the three stops are one record, derived from `WORDMARK_STOPS` where they coincide."
    },
    {
      "id": "S-4",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'The highlighted item carries the star cursor', 'Arrows or j and k move the highlight', 'Rows lists each footer row and the instruments it places' vs. reference-lines.ts (`ReferenceLine.texts`) and ADR 0034",
      "finding": "The spec makes Rows' picture a selectable surface: 'the highlight walks across every placed instrument… the picked one underlined on the band' and 'j moves from the first placement to the second… pointing the ✦ and detail card to it in turn'. But `ReferenceLine` is one row with `texts[]` (part 2 D9), the view maps each `kind: \"line\"` to one physical row (Eleanor §4), and Rows' body is now a picture plus a card plus a source statement — none of which fit `texts`. The spec says nothing about what shape the builder returns, and `lead`/`sentence` (the current statement rows) are left orphaned: the statement moves under the card, and the orientation says `lead` 'has no reader left and is deleted' only conditionally ('If Modifiers' statement also leaves the tab-strip row').",
      "rationale": "Two concepts (a table line and a picture placement) are being forced into one line type unless the seam is stated. ADR 0034's four-place rule depends on the body shape being data any section can use; a Rows-only branch in the view is exactly the debt part 3 closed.",
      "concrete_case": "A coder adds `if (section === \"rows\") drawPicture(...)` to `reference-view.ts` because `texts` cannot carry the picture; `AGENTS.md`'s 'no per-section code in the view' and the orientation's §3 bullet are both violated and the next section addition costs a fifth place.",
      "recommendation": "State in the proposal that Rows' builder returns a body shape (picture rows, card rows, statement rows, each with a span and an id) that `reference-lines.ts` declares generically and the view draws without a section branch; decide `lead`'s fate unconditionally (the Modifiers statement either stays on the tab-strip row or moves to the body, not 'if'). List this as a named ADR 0034 extension."
    },
    {
      "id": "S-5",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Each Instruments tab is one table per source', 'One rule decides what a placement says', 'A Rows placement carries the format in force', 'An instrument in Rows says whose it is…', 'Rows states where the footer comes from, once', 'An instrument past the tenth is listed and marked as not drawn'",
      "finding": "Six requirements carry MODIFIED blocks whose only change is the noun `line`→`placement`/`detail card` and a Source line citing `owner-rulings.md` R1/R2 item 8 — but the proposal's Modified Capabilities list names only three of them ('Rows lists each footer row…', 'Rows points to the picked instrument…', 'Rows draws each placed instrument live…', 'Rows states where the footer comes from, once', 'A Rows placement carries the format in force', 'One rule decides…', 'An instrument in Rows says…', 'An instrument past the tenth…' are listed in the What Changes bullets, yet 'A provided instrument Rows draws is contained' and 'A provider's or the file's text is drawn as plain, single-line text' are not in any list). Meanwhile the requirement 'A provider's or the file's text is drawn as plain, single-line text' now says 'while Rows' footer picture keeps rendered footer styling' — a real behaviour change that contradicts part 2 D5's strip-then-`plainText` rule and AGENTS.md step 4 ('strip rendered instrument values with stripTerminalSequences before plainText').",
      "rationale": "Every MODIFIED block must be the newest full text (T14), so a block that changes one word still replaces the whole requirement at archive. A reader cannot tell which blocks are cosmetic and which change behaviour, and the one that does change behaviour (the strip's retirement for the picture) is the one whose governing AGENTS.md rule is not named as a changed expectation.",
      "concrete_case": "At archive, 'A provider's or the file's text…' replaces part 2's block; a coder reads AGENTS.md step 4 and keeps stripping `drawn`'s output in Rows, so the picture renders plain and fails 'An instrument that draws in colour'; or they stop stripping everywhere and a provider's default format with an OSC 52 reaches the terminal in Instruments.",
      "recommendation": "In the proposal, list every MODIFIED block under Modified Capabilities (or group them as 'wording-only, behaviour unchanged' vs. 'behaviour changed'), and add AGENTS.md step 4 and part 2 D5's strip to the list of stated changed expectations the design must carry."
    },
    {
      "id": "S-6",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — Source lines citing `michael-orientation.md` §5 open 8, §2 row 16, traps 15 and 17; and 'Source: … traps 3, 12'",
      "finding": "Several Source citations point at sections that do not exist in the orientation this change reads. 'Each section remembers its tab and its highlight' cites '§5 open 8' — that is part 2's orientation (and §5 there is titled 'Settled, and open'), not this change's, whose §5 is 'Questions only Joel can answer'. 'The header frames the approved wordmark' cites '§2 row 16' (exists) but 'An instrument past the tenth…' cites 'trap 15, §2 row 10' — this change's traps run T1–T17 and T15 is pinned test literals. 'The column header words' row 7 and '§2 row 17' are fine; 'trap 3, 12' on 'One rule decides what a placement says' are part 2's trap numbers.",
      "rationale": "A citation that resolves to the wrong section is worse than none: a later reader following 'trap 15' lands on pinned test literals and concludes the requirement is about tests.",
      "concrete_case": "A reviewer follows 'michael-orientation.md §5 open 8' from 'Each section remembers its tab and its highlight', opens this change's §5, and finds Q1/Q2 about light terminals and the instruments label, with nothing about section memory.",
      "recommendation": "Prefix cross-change citations with the change ('part 2's michael-orientation.md §5 open 8', 'part 2's trap 15') or re-cite this change's §2 row numbers; renumber trap citations to T-numbers."
    },
    {
      "id": "S-7",
      "severity": "minor",
      "location": "proposal.md — 'Modified Capabilities' bullets for `statusline` and `instrument-registration`; specs/statusline/spec.md; specs/instrument-registration/spec.md",
      "finding": "The proposal says the `statusline` delta 'updates The Shows column… for lowercase shows and Rows' footer view' and the `instrument-registration` delta 'updates … scenario for the lowercase meaning column'. But the living `statusline` requirement is titled 'A flag's Shows line stays the variable's own text' (openspec/specs/statusline/spec.md:4948), not 'The Shows column is the variable's own text' — that title exists only in part 1's and part 2's deltas — and the new statusline text's only change is `Shows`→`shows` plus one scenario wording; the lowercase header is already fully stated by 'Each tab is one table with one column header'. Likewise the `instrument-registration` delta's text is identical to part 1's ADDED block except `Meaning`→`meaning` in one scenario.",
      "rationale": "A MODIFIED block whose only edit is a column-name case, in a spec whose title does not match the living spec, is a second home for a fact already stated in `reference-overlay`. The lowercase names belong to one requirement; the other two should point at it.",
      "concrete_case": "At archive, `openspec archive` matches MODIFIED blocks by header; 'The Shows column is the variable's own text' is found only because part 1's delta adds it first, so the chain holds — but the next editor who renames the header in one place breaks three deltas at once.",
      "recommendation": "Either drop the `statusline` and `instrument-registration` deltas (the lowercase header is `reference-overlay`'s fact) or state in the proposal that they are header-case syncs with no behaviour change, and cite the `reference-overlay` requirement that owns the header words."
    },
    {
      "id": "S-8",
      "severity": "minor",
      "location": "proposal.md — 'Open Questions for Council and Design' vs. michael-orientation.md §6 'Open for the council and the design' and §2 row 15",
      "finding": "The proposal lists nine open questions; the orientation lists the same set but the proposal adds none and drops the orientation's 'Whether blank statement/heading rows are reserved across sections and tabs' phrasing into one line. Two of the proposal's open questions are actually settled by the orientation's §6 ('The picture's width… drawn at the width the frame allows' and 'The column header stays fixed at the top') but are listed as open ('Rows picture geometry… and scrolling inside Rows'). Conversely the orientation's settled 'Palette mechanism… one palette home' is not carried into the proposal at all, so the proposal's open question 'Single home for group colours' reads as if the palette home were still undecided.",
      "rationale": "The proposal is the one document a reader uses to tell settled from open; if it lists settled items as open, design reopens them; if it omits a settled one, design may pick a second home.",
      "concrete_case": "The design gate proposes capping the picture at the mock's 104 columns; a council member finds it in the proposal's open list and approves it, though the orientation had settled 'not capped at the mock's 104'.",
      "recommendation": "Make the proposal's open list identical to the orientation's §6 'Open' list by reference ('as listed in michael-orientation.md §6'), and add a 'Settled before design' bullet pointing at §6 'Settled' so the palette home and picture width are not reopened."
    },
    {
      "id": "S-9",
      "severity": "minor",
      "location": "proposal.md — 'What Changes' bullet 'Height budget' and 'Rows shows the live footer picture' vs. specs 'The keys and the highlighted line stay in view' / 'The header band shows only when the rows can hold it'",
      "finding": "The budget requirement now orders 'breathing rows around the menu and tabs' before 'tab strip, statement, column header and body floor', and the header band last. But the Rows page has no column header, and its 'statement' is now a source statement under a card inside the body, so the priority list names furniture Rows does not have. The orientation (§2 row 13, T6) also says 'the furniture without the header band is about 10 rows' without listing which ten; the spec's requirement leaves 'the design's floor' and 'this change's design names' for the numbers, which is fine, but the ordered list itself should be stated once as data so Rows and Modifiers (no tabs, no statement row on Modifiers if `lead` goes) read the same list.",
      "rationale": "One home for the budget's order; a per-section reading of 'statement' is the kind of branch the section record exists to avoid.",
      "concrete_case": "On a 12-row terminal in Rows, the budget reserves a 'statement' row that Rows draws inside its body, so the body loses a row it could have used and the picture scrolls one row earlier than the design's table says.",
      "recommendation": "State the priority list in terms the section record can fill (edges, menu, tab strip if `hasSources`, column header if the section has one, body floor, header band) and let the design's numbers attach to that list."
    }
  ],
  "assumptions": [
    {
      "assumption": "ADR 0036 and part 3 D2's default-foreground rule are still standing and are the rule the orientation's §2 row 8 proposes to revise (they are cited by AGENTS.md 'Adding a reference section' step 4, which I read).",
      "status": "verified"
    },
    {
      "assumption": "components/reference/ may not import components/row/ or components/instruments/ at runtime (ADR 0009; the orientation's T4 states the L1 test bars it; I did not open the test).",
      "status": "unverified"
    },
    {
      "assumption": "The living statusline requirement is titled 'A flag's Shows line stays the variable's own text' and the 'The Shows column is the variable's own text' title exists only in parts 1–3's deltas.",
      "status": "verified"
    },
    {
      "assumption": "`ReferenceLine` carries `texts[]` and a tab carries `lead`/`sentence`; `Placement` has no `align` and `drawn` exists on the bound instrument.",
      "status": "verified"
    },
    {
      "assumption": "This change's `michael-orientation.md` has no '§5 open N' section and its traps are numbered T1–T17.",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "Who paints a table cell's colour role — the view (per column in the section record) or the builder (styled `texts`)?",
      "options": [
        "The view, per column declared in `SECTIONS`; ADR 0036 is revised and part 3 D2's default-foreground rule is superseded (the orientation's settled answer)",
        "The builder emits styled `texts`, as ADR 0036 and part 3 D2 say today; the spec's role requirements are reworded to the builder",
        "The builder emits role names (not SGR) and the view maps a role to a colour — a third shape"
      ],
      "recommended_option": "The view, per column declared in `SECTIONS`; ADR 0036 is revised and part 3 D2's default-foreground rule is superseded (the orientation's settled answer)",
      "why": "Only the view knows the highlight, the highlighted name changes colour (R2 item 7), and one painting site keeps Modifiers' format-language examples as the single pass-through. It needs one stated changed expectation, not a docs-pass afterthought."
    },
    {
      "question": "Should the `statusline` and `instrument-registration` deltas stay, given their only edit is the column header's letter case?",
      "options": [
        "Keep both as header-case syncs, labelled in the proposal as behaviour-unchanged",
        "Drop both; the lowercase header is `reference-overlay`'s fact and the other two specs point at it",
        "Keep `statusline` only (its living title differs from the delta title and needs the carry) and drop `instrument-registration`"
      ],
      "recommended_option": "Keep both as header-case syncs, labelled in the proposal as behaviour-unchanged",
      "why": "Parts 1 and 2 already MODIFY these two blocks, so the archive chain expects a newest-delta full text for each; dropping them would leave part 2's text as the newest and the quoted `Meaning`/`Shows` there would contradict the lowercase header requirement. Keeping them with a stated 'no behaviour change' avoids a second home for the header words while keeping the chain honest."
    }
  ],
  "not_checked": [
    "The L1 import test's exact import list (I read AGENTS.md and the orientation's T4, not `tests/jefferson.test.ts`).",
    "Whether `openspec validate reference-look --strict` passes today (Michael's T14 measured a REMOVED block validating in a clone; I did not run it).",
    "The prototype P1's result, which decides whether the picture reuses the footer tree; I assessed the spec's wording against ADR 0009 regardless of P1's answer.",
    "Part 2's `tasks.md` and `redgreen-derek.md`, and part 3's, beyond the design/spec texts.",
    "Exact line numbers in `reference-view.ts` for the reset-reopen site (T5) — I relied on the orientation's citation."
  ]
}