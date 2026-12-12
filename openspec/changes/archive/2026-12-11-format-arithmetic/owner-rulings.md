# Owner rulings: format-arithmetic

Joel's words, quoted and dated. These bind and are newer than any other artifact. Each ruling came from the conversation on 2026-12-10 that opened this change, which began as an exploration of compaction data pi offers an extension.

## R1. Formats allow arithmetic on numeric variables

2026-12-10. Joel: "Okay. It's time to do it. I haven't wanted to but I think we need to allow mathematical operations with variables that are numberic."

Decided: a format can calculate with variables that hold a number.

## R2. Why: users get the values they want, not only the shipped metrics

2026-12-10. Joel: "It allows us to not have to worry about providing pre calculated percentages. There's more value than just that. It gives folks some liberty to get values they want displayed besides just the metrics themselves."

Decided: arithmetic exists so Jefferson and providers need not publish pre-calculated percentages, and so users can display values of their own making from the metrics.

## R3. Four operators only

2026-12-10. Joel: "Just basic simple arithmetic. +, -, *, /. No ^, %, or ()"

Decided: the operators are `+`, `-`, `*` and `/`. There is no `^`, no `%` and no `()`.

## R4. Every user is the audience

2026-12-10. Joel, while weighing a compaction-limit reading: "Stop w/ 'your instrument'. I'm one of many consumers of this extension. Don't just think about it as 'Joel's'."

Decided: the extension's features are designed for everyone who uses it, never around Joel's own configuration.

## R5. Through PR and PR review, with no release

2026-12-10. Joel: "Let's start with this. This is the first change to go through. I don't want a release from this change though. Let's see it through to PR and PR review and then let's come back here to explore the additional variables for compaction."

Decided: this change goes through PR and PR review. No release comes from this change. Compaction variables are explored afterward, outside this change.

## R6. A calculation is its own piece: `$calc(...)`

2026-12-10. The conductor put Michael's orientation Question 1 to Joel: a calculation written as its own piece, `$calc(contextTokens / contextWindow * 100)`, with names inside written without `$` as in `$bar(...)`, the bar taking the same calculation (`$bar(contextTokens / contextWindow * 100)`), modifiers after the closing parenthesis (`$calc(...)|percent`), the four characters staying plain text outside the piece, and no grouping parentheses inside it; the alternative of operators that act only when spaced was described as breaking formats that already write `86.4k / 200k`. Joel: "that works."

Decided: Michael's option A. A calculation is written `$calc(...)`, and `$bar(...)` takes the same calculation. Outside a calculation, `+`, `-`, `*` and `/` stay text, so every format that works today renders the same afterwards.

## R7. The `/jefferson` overlay lists calculations

2026-12-10. Joel, in the same reply: "we need calc to get into the overlay somewhere"

Decided: the overlay shows `$calc(...)`. Joel named no place ("somewhere"), so the conductor takes Michael's orientation Question 2 pick A: a sixth group in Modifiers, after Visuals, holding one live example, in the painting's teal, which Modifiers does not use yet. A calculation draws a number, not a picture, so it does not sit under Visuals.

## R8. Calculations sits right after Number

2026-12-11, during his live check of the overlay. Joel: "overlay works but I'm wondering if calc should at least be after numbers? It feels just kind of thrown somewhere without reality a good reason". The conductor confirmed there was none: Calculations landed after Visuals only because it is not a visual, and placed after Number it sits beside the modifiers that format its result. Joel: "Yes please".

Decided: Modifiers' six groups are, in order, `String`, `Text attributes`, `Number`, `Calculations`, `Colours` and `Visuals`. This replaces R7's placement after Visuals; R7's teal and its one live example stand.

## R9. No merge and no release: the compaction variables build on this branch

2026-12-11, after the live check. Joel: "that's a beautiful thing you've done the. want to roll that into the compaction numbers? if so then let's do it! i don't think you'll need me for that", then "No merge. no release. Build on that branch. let's roll compaction numbers and calc into a single release".

Decided: PR #34 does not merge yet. The compaction variables are their own OpenSpec change, built on branch `format-arithmetic` after this change is archived there, and both ship in one release. This keeps R5: no release comes from this change alone.
