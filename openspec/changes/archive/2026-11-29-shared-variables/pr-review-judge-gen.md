# PR review: #27 "Share variables across instruments and name what a bar draws"

Reviewed head commit: `8b8903fdd0de8c7e04c7582cc5aae4965326fb80` (branch `shared-variables`, base `bar-thresholds`).
Read: the PR description and diff, `proposal.md`, the three spec deltas, and the code the diff touches (`format.ts`, `configuration.ts`, `registration.ts`, `registration-listener.ts`, `instrument-binding.ts`, `thresholds.ts`, the shared-variable files, `shipped.ts`, `startup.ts`, `instrument-contract.ts`, the bar visual).
Not read, by design: `design.md`, `tasks.md`, `council.md`, review and research files.
Load assumed: one person's terminal footer, redrawn many times a second. Providers are other pi extensions in the same process.

What this change does:
Variables stop belonging to the instrument that declared them. They become one shared set: Jefferson's names are bare (`$model`) and an extension's are prefixed (`$taiknr.saved`). `$bar` now names the number it draws (`$bar(contextPercent)`), and thresholds follow that bar. A provider declares its variables once, in its first registration, and nine variables are renamed with no alias.

I ran `pnpm typecheck` (clean), `pnpm test` (775 pass) and `openspec validate shared-variables --strict` (valid). I also drove the real configuration reader with a scratch script outside the repo. Bars of `contextPercent` and `cost`, a threshold whose own format draws the bar, two bars in one format, two distinct bar arguments across states, `$notice` in a non-notice instrument, a provider's form, colour and bar, and `$thinking|bold` all behaved as the specs say.

## Must fix

None found.

## Should fix

1. **`$bar` of a composed variable renders nothing, forever, with no warning** (`components/instruments/instrument-binding.ts` render path, and `format.ts` `resolveFormat` at the bar block, about `L469-L474`)
   - **What this is:** `$bar(name)` draws the number of the variable it names. The statusline spec says a variable with no number draws an empty track. `$bar(model)` does that: I ran it and got `Model: ░░░░…`.
   - **Problem:** A composed variable (`$notice`, or a provider's composed variable) has no `text` function, only `composed`. `resolveFormat` asks `variable.text?.(readings)` for every bar, gets `undefined`, and blanks the whole cell. I ran `notice` with the format `$bar(notice)` and a live notice: the document is accepted, there is no warning, and the cell renders `""`. The same cell still reports `fills() === true`, so it also takes all the spare columns in its row while showing nothing. A provider's `$bar(tk.state)` does the same. Neither the proposal nor the specs say a composed variable may not be drawn, so this is a gap between "not a number draws empty" and what runs.
   - **Fix:** Pick one answer and say it. Smallest: skip the text check when the variable is composed, so it draws an empty track like every other non-number. Or refuse a `$bar` of a composed variable at parse and say so in the spec.
   - **If we skip it:** A user who writes it gets a blank cell that eats row space, and the warning that would explain it never comes.

2. **Two near-copies of the format lexer** (`format.ts`, `parseFormat` `L94-L240` against `parsePlain` `L255-L315`)
   - **What this is:** Notice kind texts are parsed by `parsePlain`. Instrument formats are parsed by `parseFormat`. In the base branch the plain case lived inside the one parser.
   - **Problem:** Both loops now carry their own copy of the backslash rule, the bare-`$` refusal, the `NAME` match, the `DEEPER_NAME` refusal and the `|` read. Every future change to the name grammar, which this PR itself just changed twice (dot-before-letter, one namespace level), has to be made in both places. If one is missed, a notice kind text will accept a name the instrument formats refuse, or the other way round. The comment on `NAME` says "one regex reads every name", and it does, but two loops apply it.
   - **Fix:** Put the shared scanning (escape, `$name`, deeper-name check, `|name`) in one small tokenizer that yields literal, name and pipe tokens. Let `parseFormat` and `parsePlain` each decide what a token means. About 40 lines go.
   - **If we skip it:** The two parsers drift apart the next time the grammar moves.

## Nice to have

3. **The bar's variable text is read again on every render only to test for "unknown"** (`format.ts` `resolveFormat`, `answer.variable.text?.(readings) === undefined`)
   - **What this is:** The bar draws a number the binding already read once per sample, but the render also calls the variable's `text` function.
   - **Problem:** For a provider's variable that is an extra call into foreign code on every frame, behind the fault guard. It is cheap. It matters only because it is the cause of finding 1.
   - **Fix:** Fold it into finding 1's fix. If the number slot already says "unknown", the render does not need to ask `text` again.
   - **If we skip it:** Nothing breaks. One more provider call per frame per bar.

Lean: -40 lines possible (finding 2).

Verdict: fix 1 first. 2 and 3 can follow. Everything else I traced matched the proposal and specs.

Notes on the PR itself, none of them findings:
- The PR description covers the user-visible rules and the contract break clearly. I needed nothing from the design records to settle any finding above.
- `openspec validate --strict` reports that two MODIFIED blocks ("A faulting bar is unknown…", "A threshold compares the bar's own reading") cannot archive yet, because those requirements exist only in #26's unarchived change. That fits the description's "merge #26 first", but the archive step has to wait for #26 to archive.

Not checked: Joel's live run in pi (the description says it is outstanding), taiknr's own registration (out of this repo), and the rewrite of `~/.pi/agent/pi-jefferson.json`. I read the three spec deltas through to the requirements the code touches, not every scenario of the 2,500 lines, and I did not audit the 1,900-line `registration.test.ts` line by line.
