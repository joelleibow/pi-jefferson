# Owner rulings: number-modifiers

Joel's words, quoted and dated. These bind and are newer than any other artifact. Each ruling came from the Explore conversation on 2026-11-29 that opened this change.

## R1. Providers provide numbers; users format them

2026-11-29. Joel: "The idea of providers simply providing numbers and then allowing users to format them as they would prefer seems most flexible. Would you agree?" Janet agreed, and Joel moved on to name the modifiers.

Decided: number formatting belongs to the user, through `|` modifiers in a format, and works on the number a variable already hands Jefferson.

## R2. The modifiers

2026-11-29. Joel: "it would be great to be able to do `$taiknr.contextTokens|group` to get `,` in the right places or `$taiknr.contextTokens|compact` to get `118 K`". Then: "`$contextWindow|compact` is something, as well. Note the screenshot uses the number for that but puts a space after the number and the M." Then: "`$taiknr.rewriteDollars|accounting` for -0.0973 to show as (-0.0973)" and "`$taiknr.rewriteDollars|fraction` for -0.0973 to show as -0.10". Janet offered percent, currency, sign, round, duration, bytes and long compact. Joel: "All of those make perfect sense except long. I don't know that anyone would use that. We can include it if it's easy enough."

Decided: `group`, `compact`, `accounting`, `decimal` (see R7), `percent`, `currency`, `sign`, `round`, `duration` and `bytes`. Long compact is included only if it is easy.

## R3. A number modifier on something without a number is ignored

2026-11-29. Asked whether `$model|group` (a variable with no number) should be refused when the format loads or ignored. Joel: "ignore".

Decided: a number modifier on a variable with no number, or on literal text, does nothing, and the normal text renders.

## R4. A Boolean is not a number

2026-11-29. Joel: "That's not a number. It's a Boolean." Then: "It's not a number. ignore it".

Decided: a Boolean value (for example taiknr's `recallRunning`) counts as having no number for number modifiers, which ignore it under R3.

## R5. Locale: machine default, with an override setting

2026-11-29. Joel: "both. machine default, override setting".

Decided: number modifiers follow the machine's locale, and a configuration setting overrides it.

## R6. Modifier order is Jefferson's to work out

2026-11-29. Joel: "it shouldn't have to come first. we can logically determine the order to apply them by classifying the modifiers and applying them as we need".

Decided: a number modifier may be written anywhere in a variable's `|` chain. Jefferson classifies modifiers and applies each kind when it is needed.

## R7. `decimal`, two digits, no argument

2026-11-29. Joel: "I like decimal and we default to 2 digits. if folks need that to adapt later we can but start simple".

Decided: the modifier is `decimal` (replacing the name `fraction` in R2) and renders two digits. It takes no argument in this change.

## R8. `percent` reads the bar's 0–100 scale

2026-11-29. Joel asked: "What does taiknr currently provide that we can do to not require them to change?" Janet answered that taiknr and Jefferson both post 43.2 to mean 43.2%, and that a size-based guess would show 0.5% as 50%. Asked whether `percent` should always read 43.2 as 43.2%. Joel: "yes".

Decided: `percent` reads a number on the 0–100 scale, so 43.2 renders as 43.2%, and no provider changes.

## R9. Start the change

2026-11-29. Joel: "let's go!"

## R10. `compact` follows the locale

2026-11-29. Offered A (`118K`, `1M`, locale-driven; German shows `117.986` and `1 Mio.`), B (always a space, `118 K`) and C (Jefferson's own `118k`/`1.0M`). Joel: "A".

Decided: `compact` renders the platform's locale-driven compact form.

## R11. Two decimals is the default everywhere

2026-11-29. Asked how many decimals a modifier shows when the format does not say (up to three, or every digit). Joel: "we already decided this at 2", pointing at R7's "we default to 2 digits".

Decided: number modifiers show at most two decimals by default, so `-0.0973|accounting` renders `(0.10)`.

## R12. `accounting` drops the minus

2026-11-29. Asked `(0.10)` or `(-0.10)`. Joel: "the proper way".

Decided: parentheses replace the minus sign, as the accounting convention writes it: `(0.10)`.

## R13. No provider changes; Jefferson ignores a Boolean's 1 or 0

2026-11-29. Offered A (taiknr stops giving its recall flag a number) or B (the contract marks a number as a flag). Joel: "i don't want any change necessary on providers. just ignore the numer version that is 1 or 0. there's no reason they need to be sending that".

Decided: no provider has to change. Jefferson itself recognises a Boolean and ignores its 1-or-0 number for number modifiers. Janet's reading, stated to Joel: a variable whose name matches a field the provider declared `"boolean"` (taiknr declares `recallRunning: "boolean"`) is a Boolean. This supersedes the orientation's "guessing from the field" exclusion. A provider may drop the number on its own, but nothing requires it.

## R14. The `/jefferson` tables keep their layout

2026-11-29. The council asked whether `/jefferson` should add a column showing each variable's number. Joel: "again, didn't we conclude this already with the table layout discussion?" The custom-instruments change settled that layout: one table per namespace, each with a `Variable` / `Shows` header row, and `Shows` is the variable's current text.

Decided: no number column. The `/jefferson` tables stay as custom-instruments ruled them. This answers the council's one open question (michael-council-rulings.md, the row marked `joel`).

## R15. Jefferson ships `spacer`, slotted into this change

2026-11-30. Joel asked what it would take "to quickly add a 'blank' default instrument so that folks don't have to write their own in the config". Janet answered that `blank`'s lorem ipsum stays, because it fills the default row and stands in for a refused or unknown instrument so a fault stays visible, and proposed a second shipped instrument named `spacer` with an empty format that fills. Joel: "Yeah. Let's go ahead and get it added. There's no need for any council sessions at all. You and Michael can handle quickly slotting it in as part of these changes, please."

Decided: Jefferson ships `spacer`: no label, an empty default format, and `fills: true`, so it takes the row's spare columns and draws nothing. `blank` keeps its placeholder text and stays the fallback. No council or design review; Michael reviews the implementation.
