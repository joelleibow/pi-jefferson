# Owner rulings: reference-overlay

Joel's words, quoted and dated. These bind and are newer than any other artifact. They come from one explore session on 2026-12-03 (with the 2026-12-01 overlay remark that opened it), held after `session-report-variables` shipped as 0.22.0. Proposals Janet made that Joel accepted are stated with his reply; where Joel delegated, it says so.

## R1. The `/jefferson` report becomes an overlay

2026-12-01. Joel: "I really dislike the status mode thing that we use here in pi-jefferson. taiknr is doing the same thing and I'd really to show an overlay instead. Like the /subagents-fleet view." Then, scoping: "Let's just keep this scoped to our usage plugin for now." (the OpenRouter console was built first, as an overlay with screens and a gradient-free lime frame).

2026-12-03. Joel: "What do you think about taking down that overlay via /skill:conductor-janet?"

Decided: `/jefferson` opens an overlay instead of printing its text report into the transcript. taiknr's report is out of scope.

## R2. The gradient frame

2026-12-03. On the lab overlay's frame, drawn in the wordmark's gradient from pink to purple: "I really like the gradient border. That thing is sweet!!!"

Decided: the overlay's frame is drawn in the wordmark's gradient.

## R3. A block-art "jefferson" wordmark in the top-left corner, not the painting

2026-12-03. Joel asked for "a block rendition or something of the absurd space dragon thing in @docs/images/jefferson-cosmic-star-dragon.png. A small, upper left corner type of thing". Then: "I don't want us to just stick that image in the upper left corner though. Let's create a terminal/ascii/block version of it that we can just hand off so the executing, when we're ready, doesn't have to spin it's wheels with that." The dragon did not survive shrinking ("It's still pretty bad though. Is it going to be easier to do the pixel art thing with just the 'jefferson' banner part?"). The wordmark was redrawn letter by letter with Joel over many rounds, closing with: "Absolutely perfect. Our discovery design of a cool overlay logo is completed."

Decided: the overlay's header shows the hand-drawn "jefferson" wordmark in half blocks (72 columns by 6 rows), coloured per column along the gradient. The approved art and its source are in `handoff/` (see `plan-context.md`); the change uses them as they are and does not redraw them. Joel's rulings inside the art, each already applied: "You absolutely nailed the gradient perfectly"; "The purple gradient needs to start in the second 'e'"; the `j`, `r`, `n`, `o` and `s` shapes; and the `ff` and `fe` spacing ("I think there needs to be one less between the 'f's now.").

## R4. Laptop and monitor, not the phone

2026-12-03. Joel: "don't sweat my phone. Target the monitor and laptop. Phone isn't essential"

Decided: the overlay is designed for laptop and monitor terminal widths. No phone-specific layout.

## R5. Sections on letter keys, sources on tab

2026-12-03. Joel: "I really like the multi-screen <tab> thing you did in the openrouter overlay. I was thinking that showing the variables could be done the same way? We show all the default variables on the first screen and then a tab per provider variables?" Then: "Do we have tab control the providers and default sections in the overlay and have higher-level sections that have a designated key to select them? `r` rows and `i` instruments?" Janet proposed `v` for Variables as well; Joel: "k. next?" Later: "Yes. m" for Modifiers.

Decided: four sections, each on a letter: Variables `v`, Instruments `i`, Rows `r`, Modifiers `m`. Inside Variables and Instruments, tab and shift-tab cycle the sources: Jefferson first, then the configuration file's own (Instruments only), then each extension. Rows and Modifiers have no tabs.

## R6. Jefferson's variables in eight groups, in one table with heading rows

2026-12-03. Joel: "I had a feeling it might be too many. I like the idea of the grouping." On Janet's eight groups (Model; Context; Messages; Tokens, this session; Tokens, last turn; Cost, which holds the re-billing; Workspace; Status): "That's great." On the display: "i like the idea of a table with a header row separating the sections." On Janet's columns (Variable, Shows, Number, Meaning; Meaning drops first on a narrow screen): "Yes! That's great, as well."

Decided: each tab is one table, with its column header once at the top and each group as a heading row inside it. The columns are Variable, Shows, Number and Meaning.

## R7. An extension's tab: only what it published, under its own name

2026-12-03. Joel: "we shouldn't put variables in there we don't know about. we only include those that providers published to us. ... if the user doesn't have it installed it shouldn't have variables listed". Then: "Each extensions tab should be the name the provider used. we don't need the example anymore if we include brief verbiage that explains." His wording, "along those lines": "The variables listed here are provided by your extension "tacocat". To use them in a Jefferson instrument use `$tacocat.<variable >`." On showing the full `$tacocat.<name>` in the Variable column: "Agreed. Regarding copying especially."

Decided: one tab per extension that registered variables this session, labelled with the extension's registered name, opened by one sentence along Joel's lines, and listing each variable's full prefixed name. The text report's three `$taiknr` example lines are not carried into the overlay.

## R8. An extension may group and describe its variables; Jefferson never infers

2026-12-03. Joel: "Are we going to try and infer variable grouping from providers?" Janet: no inference; the published declaration gains two optional keys, a group heading and a one-line meaning, and a tab whose extension sets neither lists its variables in registration order with no headings and a blank Meaning. Joel: "well, it's oss Just without Any users. a contribution could happen."

Decided: no inference. The two optional keys join the published contract (`exports["./instruments"]`) and are documented for any extension author.

## R9. Keyboard: move, copy

2026-12-03. Joel: "Keyboard nav is such a thing for me and maybe not for others. I was thinking we should include something That easily let's someone Navigate to a variable, select It, and copy it." Then: "Arrows and j and k. some folks don't mind lifting their hand over to the arrows. I'm really lazy"

Decided: arrows and `j`/`k` move a highlight from row to row, skipping heading rows; enter or `c` copies the highlighted row's name as written, with a short confirmation; escape closes.

## R10. Rows: where what you see comes from; an Instruments reference

2026-12-03. On a Rows tab mapping the footer and its source: "Ah, a bit of a guide for "why you see that there and where it's coming from. I like that!" Then: "Yeah. i like having an instruments reference."

Decided: the Rows section maps the footer as configured, each row's instruments in order with their formats, and states once which document placed them (Jefferson reads one document; see `plan-context.md`). The Instruments section lists the instruments that can be placed, by source.

## R11. Forms as rows under their variable

2026-12-03. On each form shown as an indented, copyable row under its variable (`$path|relative`): "yeah. That's perfect."

## R12. Modifiers and visuals are referenceable

2026-12-03. Joel: "That led to realizing we forgot modifiers needing to be redeemable" ... "err, referencable". On a Modifiers section listing the string, attribute and number modifiers and the running theme's colour names, each on a live example and copyable: "Yes. m". On the two visuals, `$bar(...)` and `$timed(...)`, as a last group in that section: "Yes".

The proposal Joel accepted for the visuals: `$bar(contextPercent)` drawn small with the live value; `$timed(notice, 8)` described ("shows 8s, then hides"), not timed live. Each visual copies as written; a modifier row copies as `|name`.

## R13. Live values

2026-12-03. Joel: "Live. It's easy, isn't it?"

Decided: the values update while the overlay is open.

## R14. Jefferson's meanings drafted from what exists

2026-12-03. On drafting a group and a one-line meaning for each of Jefferson's 33 variables: "Run with what you have. We'll edit if need be."

## R15. No cost per model

2026-12-03. Joel: "cost per model, no. we don't have that now, do we?"

## R16. Modes without an overlay: delegated

2026-12-03. On what `/jefferson` does where pi cannot draw an overlay (RPC, JSON, print): "I don't have an opinion here so this as you see fit." Janet's call, corrected after research: the overlay in pi's terminal mode. Outside it, `/jefferson` answers exactly as it does today. Janet had assumed RPC shows today's text report; it does not. Jefferson installs no footer or store outside terminal mode (`startup.ts:143`, `if (ctx.mode !== "tui") return;`), so in RPC `/jefferson` already sends only "pi-jefferson — no statusline footer is installed." (`tests/jefferson.test.ts:122-133`), and JSON and print drop it. No mode reaches the text report except the terminal, so the text report retires (`michael-orientation.md` trap 1, settled 1).

## R17. Three stacked changes, one release, seen through while Joel is away

2026-12-03. Michael's orientation (§4, §6) proposed three changes: `reference-overlay` (the overlay, the Variables section, the contract keys, Jefferson's meanings, the text report retired), `reference-instruments-and-rows` (`i`, `r`, R10) and `reference-modifiers` (`m`, R12), with release option A (each ships) or B (one release). Joel: "Split it up into 3 if that's suggested. I'd just ask that you build them atop each other, branch 1 gets branched into 2, and branch 2 gets branched into 3. Merge them from 3 to 2 to 1 so the complete change lands as only a single release." And: "I'm stepping away from my laptop so I'd really appreciate if you see each of these through completely. I can check on you from my phone if you stop because of dire circumstances that can't move forward."

Decided: three OpenSpec changes on stacked branches: `reference-overlay` off `main`; `reference-instruments-and-rows` off `reference-overlay`; `reference-modifiers` off `reference-instruments-and-rows`. Each runs Plan, Implement and Validate in full. Branch 3 merges into 2, then 2 into 1, and one pull request takes branch 1 to `main`: one release with all three. Until part 2 and part 3 land on branch 1, the `i`, `r` and `m` keys are theirs to add; part 1 ships no placeholder for them. This change, `reference-overlay`, is part 1: R1–R9, R11, R13–R16. R10 belongs to part 2 and R12 to part 3. The conductor answers questions with recorded rulings and stops for Joel only where nothing recorded settles a question and it cannot wait.
