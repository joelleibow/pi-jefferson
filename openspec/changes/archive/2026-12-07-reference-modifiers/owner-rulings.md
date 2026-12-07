# Owner rulings: reference-modifiers

Joel's words, quoted and dated. These bind and are newer than any other artifact. This change is part 3 of three stacked changes (part 1: `reference-overlay`; part 2: `reference-instruments-and-rows`). The full explore record is part 1's `openspec/changes/reference-overlay/owner-rulings.md` (R1–R17), which binds here too; part 2's `owner-rulings.md` (R1–R7) binds where it governs the sections.

## R1. Modifiers and visuals are referenceable (part 1's R12)

2026-12-03. Joel: "That led to realizing we forgot modifiers needing to be redeemable" ... "err, referencable". Janet's proposal Joel accepted ("Yes. m"): a fourth section, Modifiers on `m`, laid out like the variables table, each modifier applied to a live example, in groups:

| Group | Modifiers |
|---|---|
| String | `capitalize`, `upper`, `lower` |
| Text attributes | `bold`, `dim`, `italic`, `underline`, `inverse`, `strikethrough` |
| Number | `group`, `compact`, `long`, `currency`, `percent`, `decimal`, `round`, `sign`, `accounting`, `duration`, `bytes` |
| Colours | every foreground colour name in the theme you're running |

"The Colours group is the part only the overlay can do. Those names belong to pi's theme, so the docs can't list them for you. The overlay can ask the running theme and draw each name in its own colour." Each row copies as written: `Enter` on `group` gives `|group`, ready to paste after a variable.

On the two visuals as a last group in that section (Joel: "Yes"):

```
Visuals ─────────────────────────────────────────────────
$bar(contextPercent)       ██░░░░░░░░             Fills to the number's share
$timed(notice, 8)          shows 8s, then hides   Shows after each change
```

`$bar(...)` drawn small with the live value; `$timed(...)` described, not timed live. Each visual copies as written.

The modifier list above is the 2026-12-03 set; the section lists whatever modifiers the code defines, so a modifier added later appears without a change here.

## R2. Sections on letters (part 1's R5; part 2's R3)

2026-12-03. Joel: "Yes. m". Modifiers has no tabs (part 1's R5). It joins the menu bar part 2 built, which lists the sections with their letters.

## R3. The rest carries over

Laptop and monitor widths (part 1's R4); one table with group heading rows (part 1's R6); arrows and `j`/`k` move, enter or `c` copies (part 1's R9); live values (part 1's R13); review loops stop at the first clean round, capped at 10 (part 2's R7).

## R4. Stacked delivery (part 1's R17)

2026-12-03. Joel: "build them atop each other, branch 1 gets branched into 2, and branch 2 gets branched into 3. Merge them from 3 to 2 to 1 so the complete change lands as only a single release." And: "I'm stepping away from my laptop so I'd really appreciate if you see each of these through completely."

Decided: this change is branch `reference-modifiers`, off `reference-instruments-and-rows` at 667a41f. When it is validated, it merges into branch 2, branch 2 merges into branch 1, and the three changes archive in order 1, 2, 3 after Joel's single live check; one pull request then takes branch 1 to `main`.
