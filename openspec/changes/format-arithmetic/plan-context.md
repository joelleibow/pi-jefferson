# Plan context: format-arithmetic

No plan document or Linear project holds this change. It is one request from Joel on 2026-12-10 (see `owner-rulings.md`), the first of two pieces of work: this change, then an exploration of compaction variables. The sources below are the earlier work it sits beside.

## The work that follows this change

Joel, 2026-12-10 (R5): "Let's see it through to PR and PR review and then let's come back here to explore the additional variables for compaction."

The exploration that led here: pi 1.8.0's extension API gives `pi.getSettings()`, a raw copy of the merged settings with `compaction.reserveTokens` and `compaction.modelOverrides`; automatic compaction starts when context tokens exceed the context window minus the reserve. A user who wants a context bar measured against the compaction limit needs a percentage of a number other than the window. R2 names that case: "It allows us to not have to worry about providing pre calculated percentages." Source: the brain's inbox note "Compaction data pi offers pi-jefferson (2026-12-10)". This change adds no compaction variable.

## Earlier changes in this repository

- `openspec/changes/archive/2026-11-29-shared-variables/owner-rulings.md`: one shared variable set every format names, and `$bar(x)`. Quotes: "`$bar(x)` names what the bar draws. *'How awful would it be if I said that `$bar` gets changed to `$bar(percentConsumed)` so that anyone can make a bar show any amount of "fullness" of whatever they desire?'* Then: *'should the argument to bar be required to be a number that's less than 100? Yes.'*" — "A value that isn't a number draws 0. *'If the value isn't a number it's 0'*" — "`$bar` of a variable that is never a number draws empty. ... *'That's an empty bar'*. A name that does not exist at all is still an unknown variable and rejects like any other." — "Out of range clamps. ... *'yeah'*. Thresholds compare against the number the bar draws."
- `openspec/changes/archive/2026-11-29-custom-instruments/owner-rulings.md`: configuration-defined instruments and `$timed(name, seconds)`; repeats the `$bar(x)` rulings above.
- `openspec/changes/archive/2026-12-01-number-modifiers/owner-rulings.md`: number modifiers a format applies to a variable's `number` (`group`, `compact`, `long`, `currency`, `percent`, `decimal`, `round`, `sign`, `accounting`, `duration`, `bytes`). Quote (R8): "Decided: `percent` reads a number on the 0–100 scale, so 43.2 renders as 43.2%, and no provider changes."
- `openspec/changes/archive/2026-11-29-bar-thresholds/owner-rulings.md`: thresholds over a bar's percentage. Quote: "An unknown percentage counts as 0. ... *'unknown is always 0'*."
- `openspec/changes/archive/2026-12-03-session-report-variables/owner-rulings.md`: published pi's Input, Uncached and cached percentage as their own variables (`$promptTokens`, `$uncachedTokens`, `$cachedPercent`). The brain's pi-jefferson board records the reason: numbers "which formats cannot compute".
- `openspec/changes/archive/2026-12-07-reference-modifiers/owner-rulings.md` and its siblings: the `/jefferson` reference overlay, whose Modifiers section lists every name a format may write after `|` and the visuals.

## Sibling repository

- `/Users/joelleibow/Projects/taiknr` publishes its own `$taiknr.*` variables to Jefferson, among them `taiknr.contextPercent`, which divides by the full context window (`src/domain/context-figure.ts`).
