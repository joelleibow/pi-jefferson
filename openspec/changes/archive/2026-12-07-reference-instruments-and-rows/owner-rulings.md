# Owner rulings: reference-instruments-and-rows

Joel's words, quoted and dated. These bind and are newer than any other artifact. This change is part 2 of three stacked changes (part 1: `reference-overlay`; part 3: `reference-modifiers`). The full explore record is part 1's `openspec/changes/reference-overlay/owner-rulings.md` (R1–R17), which binds here too; the rulings below are the ones this change carries, quoted from it.

## R1. Rows: where what you see comes from (part 1's R10)

2026-12-03. Janet: a Rows tab as "a map of your footer as configured. It would list each row in order, the instruments in each row, each instrument's format, and which file placed it". Joel: "Ah, a bit of a guide for "why you see that there and where it's coming from. I like that!" Janet then corrected: Jefferson reads exactly one document (a trusted project's `.pi/pi-jefferson.json` replaces `~/.pi/agent/pi-jefferson.json` whole; with neither, the default row), so the source is stated once at the top, with the reason if a document was rejected; per instrument, the useful "where from" is whether Jefferson ships it, the document defines it, or an extension provides it.

## R2. An instruments reference (part 1's R10)

2026-12-03. Joel: "Yeah. i like having an instruments reference."

## R3. Sections on letters, sources on tab (part 1's R5)

2026-12-03. Joel: "Do we have tab control the providers and default sections in the overlay and have higher-level sections that have a designated key to select them? `r` rows and `i` instruments?" Janet's table, accepted ("k. next?"): Instruments `i`, tab cycles "Jefferson's shipped instruments, your file's own, then each extension that provides instruments"; Rows `r`, "nothing: the footer map is one page with one source file". The header shows the sections with their letters, like a menu bar.

## R4. Only what was published (part 1's R7)

2026-12-03. Joel: "we shouldn't put variables in there we don't know about. we only include those that providers published to us. ... if the user doesn't have it installed it shouldn't have variables listed". Applies to instruments: an extension's Instruments tab exists only for an extension that provided instruments this session, under its registered name.

## R5. The rest carries over

Laptop and monitor widths (part 1's R4); one table per tab with heading rows (R6, as it fits instruments); arrows and `j`/`k` move, enter or `c` copies the row's name as written (R9); live values (R13); the frame and wordmark (R2, R3).

## R6. Stacked delivery (part 1's R17)

2026-12-03. Joel: "build them atop each other, branch 1 gets branched into 2, and branch 2 gets branched into 3. Merge them from 3 to 2 to 1 so the complete change lands as only a single release." And: "I'm stepping away from my laptop so I'd really appreciate if you see each of these through completely."

Decided: this change is branch `reference-instruments-and-rows`, off `reference-overlay` at 3a0cc31. It adds the `i` and `r` sections only; `m` belongs to part 3. Archive order 1, 2, 3 on branch 1 after Joel's single live check (part 1's design, Migration Plan step 5).

## R7. Review loops stop at the first clean round, capped at 10

2026-12-04. Stage 5 for this change ran six rounds (findings 18, 8, 7, 9, 7); round 6 was the first clean one, and the old rule needed two clean rounds in a row within five rounds. Joel: "let's remove the "2 clean rounds" rule from wherever it originates. It's proving complicated and blocking all too often. I would prefer we just go round after round until we have a single clean round with a cap at like 10 rounds if one is achieved."

Decided: the rule changed at its source (conductor-janet `references/plan.md`, its SKILL.md and validation.md summaries, the marbleization OpenSpec schema and design-review template, and marbleization-assessment's measures; dotfiles b74d4ed). Under it, this change's Stage 5 is complete at round 6, and `tasks.md` is approved.
