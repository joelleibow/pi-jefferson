{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Go ahead to design, but don't approve it until it settles six things, each with a concrete failure case:\n\n1. **P1 results.** Record Prototype P1's results (output parity, zero `expireAt` calls, placement spans, band and underline reopen, per-frame cost), or rewrite the Rows requirements so they don't depend on it.\n2. **Who draws the picked placement.** Rows' underline, pointer and card depend on the highlight, which only the view holds. The design must say who draws them.\n3. **Height budget and Rows' tall body.** Make the header band yield before Rows' body and its source statement disappear. Rank the source tabs above the blank breathing rows.\n4. **Unbounded wrapped text.** Cap or bound wrapped text from providers (meanings, extension names) so the highlighted item always fits the body.\n5. **Light-theme text.** Classify every piece of text that is neither row text nor one of R4's five named elements (tabs, tagline, toast, hints, column header, Rows caption and card).\n6. **No cached footer tree.** Don't keep the footer tree across frames, because its per-width text map would be a cache of drawn lines.\n\nEverything else is minor wording or citation fixes.",
  "findings": [
    {
      "id": "CR-1",
      "severity": "major",
      "location": "proposal.md Impact 'Footer layout reuse (subject to Prototype P1)'; specs/reference-overlay 'Rows draws each placed instrument live in the footer picture', 'Rows points to the picked instrument with a detail card'; michael-orientation.md §6 Prototype P1",
      "finding": "The specs already commit to drawing Rows with the footer's own row layout and to underlining each placement precisely. Both depend on Prototype P1, and no P1 result exists under reference-look/. The orientation scheduled P1 'before the council meets'.",
      "rationale": "`createFooter` (components/row/row-renderer.ts:49) calls `cell.holder.current.render`, which forwards expiries to `expireAt`. Part 2's living requirement 'The overlay leaves the store's readings alone' says Rows never asks an instrument to render. pi-tui's `HStack` also does not report child spans. So per-placement underline and pointer columns are unproven. Rows' per-frame cost is unproven too: each placement is probed with `textAt(0)`, then drawn at its allocation, then laid out, on every frame and every push while a turn streams. Part 2 accepted only one `drawn` call per placement per frame.",
      "concrete_case": "Suppose P1 shows spans can't be recovered without a second allocator, which the orientation says it would block. Then the spec's 'that placement is underlined in the footer picture and a ✦ pointer connects to a bordered card' can't be met, and the specs would have to be rewritten after design. If P1 instead shows the tree costs two or three `drawn` calls per placement per frame, Joel's 10-placement footer makes about 30 contained provider reads per streamed frame. No requirement or risk entry covers that cost.",
      "recommendation": "Record P1's five measured answers as an artifact before design starts, and cite it. If P1 isn't run, change 'Rows draws each placed instrument live in the footer picture' to state only observable behaviour, and add a risk row with the measured per-frame `drawn` count and timing."
    },
    {
      "id": "CR-2",
      "severity": "major",
      "location": "specs/reference-overlay 'Rows points to the picked instrument with a detail card'; extensions/jefferson/components/reference/reference-view.ts:300",
      "finding": "The underline, the ✦ pointer column and the card's text and colour all depend on which placement is highlighted. The view holds the highlight and calls `options.content(open, remembered[open].source)` without it. ADR 0034 forbids Rows code in the view, and ADR 0009 stops the view from importing `components/row/`.",
      "rationale": "The builder can't draw a highlight-dependent picture or card without knowing the highlight. But the view only resolves the highlight (first visit, or the remembered id is gone) after it reads the lines the builder returned. The fallback and drawing order are therefore circular unless the seam is redesigned. The proposal lists 'seam shape' as open but names no option that breaks the cycle.",
      "concrete_case": "On a first visit to Rows, `remembered.rows.highlight` is undefined. The builder must decide which placement to underline and which card to draw before the view has picked 'the first selectable item'. If the builder guesses the first placement while the view later falls back differently (an id from a previous read is gone), the picture underlines one placement and the hints act on another. `c` then copies a name other than the one the card shows.",
      "recommendation": "Design one of two options and reject the other with a stated trade-off. (a) A generic body shape: the builder returns, for each selectable placement, its picture span, its card lines and its card colour, and the view composes the underline, pointer and card from data any section could use. (b) Pass the resolved highlight id into `content()` and move the fallback into the builder. Option (a) keeps 'handleInput never calls content' and ADR 0034 intact."
    },
    {
      "id": "CR-3",
      "severity": "major",
      "location": "specs/reference-overlay 'Rows states where the footer comes from, once' (below the detail card); 'Rows points to the picked instrument…' scenario 'Scrolling a tall picture and card'; 'The keys and the highlighted line stay in view'",
      "finding": "Rows' body is the caption, the framed picture, the pointer, the card and the source statement, so it is roughly 13 + N rows for N footer rows. The body floor is about 8 once the header band shows. The scroll only follows the highlight, and no key scrolls freely. So the 'picked row and card stay in view' guarantee can't always hold, and the source statement can end up out of reach.",
      "rationale": "Part 2 drew the statement in fixed furniture rows that were always visible. This change moves it below the card, into the scrolled body. R1 and part 2's R1 make the rejected-file reason the point of Rows ('why you see that there').",
      "concrete_case": "At about 30 terminal rows the header band just shows (T6), leaving roughly 8 body rows. Take a rejected file, so `row 1` shows the default row. The body is caption, top border, row 1, bottom border, two pointer rows, a five-row card, a blank row, then the outcome, path and reason. That puts the reason at body line 14 or later. `j` only cycles through the ten `blank` placements, all on row 1, so the scroll never reaches the reason, and the user can't read why the file was rejected. Joel's six-row footer puts row 6 and its card about 13 rows apart, so they can't fit in 8 rows together either.",
      "recommendation": "Make the budget section-aware through data in the section record, not view branches. Either give Rows a body floor big enough for the picture, card and statement before the header band shows, or keep the statement in a fixed furniture row as part 2 did. Then state what scrolls when the picked row and card can't both fit (for example, keep the card and pointer and scroll the picture), and change the scenario to that rule."
    },
    {
      "id": "CR-4",
      "severity": "major",
      "location": "specs/reference-overlay 'A group and a meaning are drawn as plain text', 'An extension's tab lists only what it published' (wraps), 'The keys and the highlighted line stay in view' scenario 'Moving below the last visible line'",
      "finding": "Meanings and the extension sentence now wrap, with no limit on how many lines. Neither text has a length limit at the trust boundary (`registration-listener.ts` vets only type, and extension names match `/^[A-Za-z0-9_]+$/` with no length cap). The spec still promises that 'every physical line of the highlighted item is shown' and that the hints come first.",
      "rationale": "Before, a provider string could take at most one row. Now it can take any number of rows, while the budget promises the hints, the frame and the whole highlighted item all fit. Nothing says which promise gives way when they can't all hold.",
      "concrete_case": "taiknr declares a 4,000-character `meaning`. At a 76-column render the meaning column is about 20 columns wide, so the item wraps to roughly 200 physical rows. On a 40-row terminal, showing 'every physical line of the highlighted item' would push out the hints and both frame edges, breaking 'never cut from the bottom'. Clipping the item breaks the scroll scenario instead. A 300-character extension name likewise turns the furniture's sentence row into five or more rows on every frame of that tab.",
      "recommendation": "State a cap where the text is drawn: at most K wrapped lines per meaning, with the last line ending in `…`, and a capped sentence height. Also add a scenario where the highlighted item is taller than the body: its first rows and the hints show and the rest clips. Pin both cases with a provider meaning of 4,000 characters."
    },
    {
      "id": "CR-5",
      "severity": "major",
      "location": "specs/reference-overlay 'Light themes adapt row text while keeping the painting's furniture'; 'Source tabs show markers over an underline'; 'Enter or c copies…' (toast in star colour); 'The header gives the overlay room to breathe and shows its tagline'",
      "finding": "R4 Q1 B names five things that keep the painting's colours (frame, wordmark, section pills, group headings, stars) and says row text adapts. Many other texts are in neither group, and their mock colours are unreadable on white: the open tab label (star `#fff6d0`, bold), the inactive tab labels and the tagline (lavender `#a39cbd`), the toast text, the hint labels, the column header, the Rows caption, `row N` labels, the card fields and `read from`.",
      "rationale": "The spec implies that anything not called row text keeps the painting's colours. T11 measures the near-white colours at about 1.1–1.5:1 against white, which is the readability failure Q1 B was chosen to prevent.",
      "concrete_case": "A user on pi's light theme opens Variables. The open source tab `◆ Jefferson` is drawn in `#fff6d0` on white, so they can't see which source is open. That is R1's complaint about the extension tabs. They press `c`, and `copied $model` appears in `#fff6d0`, so the confirmation is effectively invisible.",
      "recommendation": "Write the classification in the spec. Every text element other than R4's five named elements and the ✦ glyphs takes the theme's text tokens on a light theme. Add light-theme scenarios for the tab labels, toast, hints and Rows card. Note for design: quieter text can't use the theme's `dim` token as a quoted literal (the T2 test), so it needs `muted` or a non-literal key."
    },
    {
      "id": "CR-6",
      "severity": "major",
      "location": "specs/reference-overlay 'The keys and the highlighted line stay in view' (priority order); owner-rulings.md R1",
      "finding": "The new priority order keeps the 'breathing rows around the menu and tabs' ahead of the tab strip, the statement and the column header. On short terminals the source tabs are dropped while blank rows stay.",
      "rationale": "R1's complaint was 'I couldn't even see that there's other variables available via that header thing'. A budget that gives up the tab strip before blank padding recreates that failure at short heights. The blank rows exist to separate furniture, so they serve no purpose once the furniture they separate is gone.",
      "concrete_case": "Take a height where the hints, highlighted item, edges, menu and its two blank rows fit, but not the two-row tab strip. Variables then shows blank rows around the menu and no `◆ Jefferson ◇ openrouter ◇ taiknr`. The user has no visible sign that extension tabs exist.",
      "recommendation": "Re-rank so the tab strip, statement and column header come before the breathing rows, and the breathing rows drop as one block before the body floor. Alternatively, state why the current order is right and add a scenario for the height where the tab strip drops."
    },
    {
      "id": "CR-7",
      "severity": "minor",
      "location": "reference-instruments-and-rows specs 'The overlay leaves the store's readings alone' (unchanged); components/row/row-renderer.ts:39-52",
      "finding": "`createFooter`'s cells keep a per-sample, per-width `texts` Map. If the overlay builds the footer tree once and reuses it across frames, that Map is a cache of drawn lines held by the overlay, which the living requirement forbids.",
      "rationale": "The obvious way to save per-frame cost (CR-1) is to keep the tree across renders, which breaks a requirement this change doesn't modify.",
      "concrete_case": "A design that builds the picture tree once when Rows opens and calls `render(width)` each frame keeps `texts` across frames for the same sample. It also keeps `seats` state across frames. Both are view-held drawn state that 'MUST keep no cache of drawn lines' forbids.",
      "recommendation": "Require the tree to be rebuilt on every frame and state that cost (P1 item 5). Otherwise modify the requirement explicitly, with a reason, and don't let reuse happen implicitly."
    },
    {
      "id": "CR-8",
      "severity": "minor",
      "location": "specs/reference-overlay 'Rows lists each footer row…' (caption) and 'Rows draws each placed instrument live' scenario 'A row wider than the picture'",
      "finding": "The picture is laid out at the overlay's inner width minus the `row N` label and borders. That is at most 90% of the terminal minus about 10 columns, so it is always narrower than the real footer. The caption 'just as it sits under the editor' overstates how faithful it is. Also, the footer allocator uses `shrink: 1, minSize: 0`, so a planned row never comes out wider than its width, and the 'row wider than the picture' trigger is unclear.",
      "rationale": "The footer is allocated at the terminal's full width. At a narrower width the `fills` cells (bars) shrink and right-aligned cells clip differently, so the picture is a re-flowed copy, not the footer itself. If the footer has `rowGap` > 0, blank gap rows appear between labelled rows.",
      "concrete_case": "On a 200-column terminal, Joel's row 2 has `path` on the left and `model` and `thinking` on the right. At a 76-column overlay, about 60 columns are left for the picture. The right-aligned cells shrink and clip to fragments, and the `context` bar draws at a different length than in the real footer. So the picture is not his footer 'just as it sits'.",
      "recommendation": "State the picture's width rule and that re-flow is accepted, and put it on Joel's live-check list. Say how `rowGap` rows draw. Replace the 'wider than the picture' scenario with an observable one, such as cells clipping inside their own slots at a narrow render."
    },
    {
      "id": "CR-9",
      "severity": "minor",
      "location": "specs/reference-overlay 'Rows points to the picked instrument with a detail card' (`where` = row and side); components/row/row.ts:5",
      "finding": "`ALIGNMENTS` is `[\"left\", \"right\", \"center\"]`, but the card's 'side' and the mock only cover left and right. The spec also doesn't say where the underline and pointer go for a placement past the tenth, a zero-width draw, or the no-live-sample picture.",
      "rationale": "These are reachable states that already have requirements (past-the-tenth, no live sample, `spacer` or an empty draw). Under the new picture, each has no defined place to point.",
      "concrete_case": "A row writes `{ \"instrument\": \"model\", \"align\": \"center\" }`, so the card's 'where' has no wording. When `j` reaches an eleventh placement, which is not in the picture, there is no span to underline and no column for the pointer. When the footer is released, every span is 0 columns wide.",
      "recommendation": "Add scenarios: the wording for center alignment, and the pointer and underline for a placement that isn't drawn or draws zero columns (for example, the pointer sits under the `row N` label and the card says 'not drawn'). The orientation already lists these as open, so the spec should point at the design section that settles them."
    },
    {
      "id": "CR-10",
      "severity": "minor",
      "location": "specs/reference-overlay 'The highlighted item carries the star cursor' (plum band) and 'Rows points to the picked instrument…' (underline); michael-orientation.md T5",
      "finding": "The plum band and the picked placement's underline are drawn over the footer's own styled output. That output can close them part-way through: `\\x1b[49m` from a configured `bg`, `\\x1b[24m` from `|underline`, or `\\x1b[0m` from `truncateToWidth`. P1's item 4 checks only the band after `49m` and `0m`, not the underline.",
      "rationale": "The view currently reopens the selection only after `\\x1b[0m` (`reference-view.ts:332`, per T5). An instrument that uses `|underline` or `|inverse` ends the picked underline at its own close code.",
      "concrete_case": "An instrument has the format `$branch|underline via $model`. Picked in Rows, its underline stops after `$branch` because the instrument's own `\\x1b[24m` closes the overlay's underline, so only half the instrument looks picked.",
      "recommendation": "Extend P1 item 4, and the matching requirement, to say the band and the underline are reopened after `0m`, `49m` and `24m` inside the picked span. Pin it with an instrument that uses `|underline` and one whose `style` sets `bg`."
    },
    {
      "id": "CR-11",
      "severity": "minor",
      "location": "specs/reference-overlay 'Group headings stand apart with a star and fading rule' ('a palette colour'); 'Jefferson and Modifiers groups take their painting colours'",
      "finding": "The rule for an extension group's colour is 'a palette colour', which can't be tested. The single home for Jefferson's group colours is undecided, and the view can't read `components/variables/headings.ts` (ADR 0009). If colours are looked up by title, a provider's group would inherit Jefferson's colours.",
      "rationale": "Without a deterministic rule, a test can't pin the colour. A rule based on order would shift colours whenever a provider adds a group.",
      "concrete_case": "taiknr declares `group: \"Cost\"`. A lookup by title turns taiknr's heading pink like Jefferson's Cost group. Suppose instead the rule cycles through the palette by first appearance. A provider then adds a new group before an existing one, and every later heading on that tab changes colour between sessions.",
      "recommendation": "Put each group's colour on the heading line the builder returns. Give Jefferson's colours one home beside `HEADINGS`, keyed by heading key and not by title text. Give extension groups a fixed rule: either a stable hash of the group string into the palette, or one fixed colour. Add a scenario that pins it."
    },
    {
      "id": "CR-12",
      "severity": "minor",
      "location": "specs/reference-overlay 'Rows draws each placed instrument live…' Source line; 'The overlay's colours follow the running theme' Source line; 'Each Instruments tab is one table per source'",
      "finding": "Two citations point at the wrong thing. 'owner-rulings.md … R13' doesn't exist in this change's rulings (R13 is part 1's), and 'research-chidi.md §7' is part 1's research, not this change's. Separately, the Instruments drop order between `in your footer` and `default format` isn't stated, only 'label first, name last'.",
      "rationale": "The standard requires every constraint to cite a source that exists, and the column plan can only be tested if the full drop order is stated.",
      "concrete_case": "A reviewer follows `owner-rulings.md R13` from the new Rows requirement and finds nothing. At a width where a second Instruments column must drop, the spec allows either the placement column or the format column to go.",
      "recommendation": "Cite part 1's rulings and research by path. State the full Instruments order: label, then `default format` or `in your footer`, then name."
    }
  ],
  "assumptions": [
    {
      "assumption": "pi's `Theme` exposes `appearance` ('dark' | 'light') and `style()` accepts a parsed `Color` for both fg and bg, so the light/dark split and 256-colour downgrade are buildable without raw SGR.",
      "status": "verified"
    },
    {
      "assumption": "pi supports exactly two colour modes, '256color' and 'truecolor', so the colour requirement needs no 16-colour case.",
      "status": "verified"
    },
    {
      "assumption": "The footer layout allocates columns through pi-tui `HStack` with `shrink: 1, minSize: 0`, and each cell probes its width with `render(width 0)` before allocation. So a reused tree calls the instrument at least twice per placement per frame.",
      "status": "verified"
    },
    {
      "assumption": "Provider `meaning` strings and extension names have no length limit at registration; only their type and the name pattern are vetted.",
      "status": "verified"
    },
    {
      "assumption": "Footer cells accept `align` values 'left', 'right' and 'center' (row.ts ALIGNMENTS).",
      "status": "verified"
    },
    {
      "assumption": "Prototype P1 has not been run, or its results were not recorded; no P1 result artifact exists under openspec/changes/reference-look/.",
      "status": "verified"
    },
    {
      "assumption": "The header band needs about 30 terminal rows once the breathing rows come first (T6). This is Michael's estimate, not a rendered measurement.",
      "status": "unverified"
    },
    {
      "assumption": "The ~8-row body floor carries over unchanged, so Rows' body at the band threshold is about 8 rows.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "On a light terminal, R4 Q1 B keeps the frame, wordmark, section pills, group headings and stars in the painting's colours and switches row text to the theme's colours. Should every other text element also switch to the theme's colours: source tab labels, the tagline words, hint labels, the copy confirmation, the column header and Rows' caption and card text?",
      "options": [
        "Yes: everything except the five named elements and the ✦ glyphs takes the theme's text colours on a light theme",
        "No: only table rows adapt; tab labels, tagline, hints, toast and Rows card keep the painting's colours even where unreadable",
        "Decide element by element in design and put each on Joel's live-check list"
      ],
      "recommended_option": "Yes: everything except the five named elements and the ✦ glyphs takes the theme's text colours on a light theme",
      "why": "The mock's open-tab and toast colour (`#fff6d0`) measures about 1.1:1 on white, so a light-theme user can't see which source is open or that a copy worked. Q1 B was chosen to prevent exactly that, and Joel's dark-theme view doesn't change."
    }
  ],
  "not_checked": [
    "Rendered output of the built overlay at any width or height; no test suite was run.",
    "Measured per-frame cost of building the footer tree for Rows (P1 item 5).",
    "Whether every MODIFIED block carries the newest predecessor's full scenario list word for word (only 'The keys and the highlighted line stay in view' and 'The overlay leaves the store's readings alone' were compared against part 2).",
    "Part 3 (reference-modifiers) design.md beyond what the orientation summarises; the placement of Modifiers' example-variable statement and `lead` was not traced in code.",
    "How the 256-colour palette indices of the plum band, pill background, faint and ink colours compare visually.",
    "Whether pi swaps the `Theme` instance handed to an open overlay when the terminal's appearance changes mid-session."
  ]
}