# Michael's orientation: format-arithmetic

This orientation approves nothing. I wrote it from the change directory on branch `format-arithmetic` at `ce629d8`. I read in full:

- `owner-rulings.md` (R1–R5), `plan-context.md`, `research-chidi.md` and `research-eleanor.md`;
- all 27 archived `owner-rulings.md` files under `openspec/changes/archive/`, all 1,176 lines, at the full breadth of Joel's words. This closes the gap Eleanor reported ("not all read in full").

For the measurements I used a throwaway copy made with `mktemp -d`, outside the project, and I deleted it afterwards. In that copy, `node --test` ran 1,274 tests with 1,274 passing, and `tsc --noEmit` was clean, both on Node 26.13.1. I ran probes against the real `parseFormat` and `formatNumber`, and their outputs are quoted below.

---

## 1. The decisions that bind this change

### This change's rulings (2026-12-10, `owner-rulings.md`)

| # | Decision | Where |
|---|---|---|
| R1 | A format can calculate with variables that hold a number. | owner-rulings.md R1 |
| R2 | Arithmetic exists so that Jefferson and providers need not publish pre-calculated percentages, and so users can display values of their own making. The motivating case is a context bar measured against a number other than the window. | R2; plan-context.md, "The work that follows this change" |
| R3 | The operators are `+`, `-`, `*` and `/`. There is no `^`, no `%` and no `()`. | R3 |
| R4 | The design serves every user, never Joel's own configuration. | R4 |
| R5 | The change goes through PR and PR review, with no release. It adds no compaction variable. | R5 |

### Standing rulings this change must keep (archived `owner-rulings.md`)

| Decision | Where |
|---|---|
| Providers provide numbers and users format them with `\|` modifiers. | 2026-12-01-number-modifiers R1 |
| A number modifier on something with no number is ignored, not refused at load. | number-modifiers R3 ("ignore") |
| A Boolean is not a number: *"That's not a number. It's a Boolean."* | number-modifiers R4, R13 |
| Numbers follow the machine's locale, and a setting overrides it. | number-modifiers R5 |
| Jefferson works out the modifier order: a number modifier may stand anywhere in the chain. | number-modifiers R6 |
| `percent` reads the 0–100 scale. | number-modifiers R8 |
| *"Two decimals is the default everywhere"*: at most two decimals. | number-modifiers R11 |
| No provider has to change. | number-modifiers R13; state-based-instruments R2 |
| `$bar(x)` names what it draws, and its argument is a number that should be under 100. | 2026-11-29-shared-variables / custom-instruments, 2026-11-30 |
| *"If the value isn't a number it's 0"*, and out of range clamps. | same |
| `$bar(model)` is *"an empty bar"*, not a load refusal. | same |
| Thresholds compare against the number the bar draws. | same |
| Any instrument that draws `$bar(x)` takes thresholds, and they watch `x`. | custom-instruments, Q2 (*"2 is 1"*) |
| *"unknown is always 0"* for the threshold state, while `$percent`'s `?` text and the empty track stay unchanged. | 2026-11-29-bar-thresholds |
| A dot joins a name only when a letter or digit follows it. There is one namespace level, and a bare name is Jefferson's. | shared-variables, 2026-11-30 |
| "Everything after the name stays": modifiers follow a variable as they always have. | shared-variables, 2026-11-30 |
| Only variables a format names can blank an instrument, and variables are never coupled. | 2026-11-16-extensions-provide-instruments; ADR 0020 |
| *"Anything a Jefferson instrument can do should be open to extension authors."* | extensions-provide-instruments, 2026-11-16 |
| `\` escapes any character. | 2026-11-11-notices-in-the-footer, 2026-11-10 |
| A notice kind's text is plain, with no modifier and no visual. | notices-in-the-footer; ADR 0012; AGENTS.md "Adding a notice kind" |
| A format's outer whitespace is trimmed. | 2026-11-07-label-gap |
| A label holds no variable (*"There's no reason to give the label as a variable"*). | 2026-11-06-default-thinking-instrument |
| *"Don't discourage folks from experimenting but also don't break the concepts the package aims to provide as features."* A row is always one line. | 2026-11-05-configurable-instruments |
| Breaks are allowed before 1.0 (*"we're safe to break things but we're getting closer to a 1.0.0"*). | 2026-11-15-reshape-the-configuration |
| Users read "row" and "instrument", never "cell" or "entry", including in printed warnings. | 2026-11-15 and 2026-11-16 rulings; ADR 0015 |
| Modifiers and visuals are referenceable in `/jefferson`. The look of the reference is the approved mock, with group colours from the painting. | 2026-12-07-reference-overlay R12; reference-modifiers R1; reference-look R2 item 4 |
| String mutations come from lodash, not homemade (*"don't come up with our own string mutation methods"*). | 2026-11-06-variable-modifiers |

### Process rulings that bind the run

| Decision | Where |
|---|---|
| Joel's `~/.pi/agent/pi-jefferson.json` is never edited, and checks use a scratch agent directory. | 2026-11-06 |
| Review loops stop at the first clean round, with a cap of 10. | 2026-12-04, reference-instruments-and-rows R7 |
| User-facing docs follow what-the-fork, my-voice and clear-prose. Markdown is not hard-wrapped. User-facing docs get the editorial pass. | 2026-11-15; 2026-11-16 |
| Joel watches it work on the real thing before it is done. | `~/Projects/AGENTS.md` |

### Standing records the change leans on

These are records, not rulings.

- **ADR 0020** (only named variables blank), **ADR 0024** (bar draws the variable it names) and **ADR 0028** (a format formats a number and never parses a number out of text). Each carries Joel's rulings, cited inside it.
- **M17 and M26**, my own council rulings in `shared-variables/council.md:225,234`. M17 says `$bar(` takes exactly one name with no whitespace. It has no Joel source, so this change may revise it, with a reason.

---

## 2. What the change must not touch or foreclose

### Every format that loads today renders exactly as before

`docs/formats.md:53` publishes a user contract: "`$` and `|` are the format's two special characters." A `/`, `-`, `+` or `*` outside a calculation stays text. The shipped defaults depend on it:

- `components/instruments/model.ts:6` is `$provider/$model`.
- `components/instruments/context.ts:6` is `$contextPercent/$contextWindow`.

So do the docs examples (`docs/instruments.md:11,14`, `docs/configuration.md:187`) and every user configuration that writes a separator. For example, `$taiknr.contextTokens|compact/$contextWindow|compact` is a real shape in use.

### Other limits

- **`$bar(name)` with a lone name keeps its meaning**: its number, its blanking from text, and its clamp. **`$timed(name, seconds)` is unchanged.**
- **Literal digits outside a calculation stay text.** ADR 0028 says "never parses a number out of text", and the statusline spec has the scenario "Literal digits" (`1234|group` renders `1234`).
- **The published contract** (`exports["./instruments"]`, types only) does not change. `defaultFormat` is a plain `string` (`instrument-contract.ts`), so no provider changes (number-modifiers R13).
- **No variable is added, removed or renamed.** `$contextPercent` and `$cachedPercent` stay. R2 explains why arithmetic is wanted; it does not retire anything. Compaction variables are the next piece of work (R5).
- **The next exploration stays open.** R3 accepts that there are no parentheses, so a calculation cannot divide by a sum or a difference: `contextTokens / (contextWindow - reserve)` cannot be written. The compaction exploration will therefore have to publish the limit as one number, and `contextTokens / compactionLimit * 100` then works unchanged. Nothing in this change may assume an operand set beyond "any variable that carries a number".
- **`number-format.ts` stays a leaf.** Its pinned strings, checked on both Node versions, stay as they are.
- **The taiknr repository is untouched**, as in custom-instruments Q1.
- **The release workflow is untouched, and the PR is not merged** (Trap 14).
- **The reference's four section letters are unchanged** (`v`, `i`, `r`, `m`), and no new section is added.

---

## 3. The traps (measured)

### Trap 1: `/` between two numeric variables is shipped text

The current parse of the context default, measured with the real `parseFormat`:

```
"$contextPercent/$contextWindow" -> [variable contextPercent] [literal "/"] [variable contextWindow]
```

Under an undelimited grammar this becomes 43.2 ÷ 200000. With no modifier, the formatter writes that as `"0"` (measured: `formatNumber({}, 43.2/200000)` returns `"0"`). Every user who never configured `context` would see `Context: 0`.

### Trap 2: only a delimited spelling is new ground

These spellings are all refused today, so giving them a meaning changes no format that loads:

- `$calc(contextTokens / contextWindow * 100)` is refused: "names a variable Jefferson does not provide".
- `$bar(contextTokens / contextWindow * 100)` and `$bar(contextTokens/contextWindow)` are refused: "writes a bar it cannot read".
- `${contextTokens}` and `$(contextTokens)` are refused: "bare $".

These undelimited spellings all load today as literal text, so giving them a meaning silently changes existing formats:

- `$contextTokens / $contextWindow * 100`
- `$cost-$cost`
- `$contextTokens+5 more`

### Trap 3: a decimal literal collides with the name grammar

`NAME` (`format.ts:206`) reads `1.5` as a whole name. `$bar(1.5)` parses today as a bar of an extension named `1` with a variable named `5`, held pending (measured). The contract lets a provider spell all-digit names (`instrument-contract.ts` `NameCharacter`; `registration-listener.ts:70-71` `/^[A-Za-z0-9_]+$/`). Jefferson's own names never begin with a digit.

The design must state the token rule. My recommendation: inside a calculation, a run of digits, optionally followed by one `.` and more digits, is a number. Under that rule the only name that can no longer be written is a provider variable whose extension name and variable name are both all digits, and the design should say so.

### Trap 4: the bar refuses a space inside its parentheses

The requirement "`$bar` names the variable it draws" (`statusline/spec.md:2926`, from M17) refuses whitespace inside `$bar(...)`, and `tests/format.test.ts:1216-1221` pins `$bar( contextPercent )` as refused. A readable calculation needs spaces.

The spec delta must amend this requirement first. If it does not, the test edit would show up at the implementation gate as an edited expectation. `$bar (x)`, with a space before the parenthesis, can stay refused.

### Trap 5: two homes for "is a Boolean a number"

- The bar reads `answer.variable.number(readings)` directly (`instrument-binding.ts:553-556`), so `$bar(flag)` draws its 1 or 0. The spec requires this: "a bar MUST still draw that number" (`statusline/spec.md:3655`). The reason recorded there is scope only: "because this change leaves the bar and the thresholds alone".
- `numberOf` (`format.ts:667`) is "the one home of the rule", and it says a Boolean has no number.

A calculation must read operands through `numberOf` (R4, read at its breadth). Unless the design says otherwise, `$bar(flag)` and `$bar(flag * 1)` would then disagree.

### Trap 6: every reader of a parse walks names or segments

A calculation segment has several operands, and every reader must see all of them:

- `Parsed.names` (`format.ts:36`) feeds `inspectFormats` (`format.ts:844`), the namespace gate (`configuration.ts:543`), the flag gate (`configuration.ts:668`) and the foreign-namespace refusal (`registration-listener.ts:426`).
- `providerNameFault` (`format.ts:868`) reads one `segment.name` per segment. If it is not changed, a name an extension does not provide escapes refusal when it sits inside a calculation.
- The blanking loop in `resolveFormat` (`format.ts:687`) iterates only `kind === "variable"`.

### Trap 7: one bar per instrument is compared as a string

`inspectFormats` refuses a second bar with `format.bar !== bar` (`format.ts:851`) and quotes the refusal as `$bar(${format.bar})`. The binding reads one `barName` per sample (`instrument-binding.ts:459, 553`).

With calculations, "the same bar" across the top level, the thresholds, `active` and `inactive` needs a definition. `a/b*100` and `a / b * 100` must be the same bar. The once-per-sample slot (DEC-6) must evaluate the calculation once.

### Trap 8: non-finite results

The formatter's contract is "a finite number" (`number-format.ts:2`). Measured outputs: `formatNumber({}, Infinity)` returns `"∞"` and `formatNumber({}, NaN)` returns `"NaN"`. `percentDrawn` (`components/visuals/bar.ts:22`) already turns non-finite into 0 for the bar. The calculation must handle division by zero and overflow before it formats.

### Trap 9: there is no default-text path yet

`numberSpec` returns `undefined` when a chain has no number modifier (`format.ts:183`), so the formatter is never called with an empty spec today. With an empty spec it measures as follows:

| Input | Locale | Output |
|---|---|---|
| `10/3` | default | `"3.33"` |
| `0.1+0.2` | default | `"0.3"` |
| `86400/200000*100` | default | `"43.2"` |
| `10/3` | `de-DE` | `"3,33"` |
| `1234567.891` | default | `"1234567.89"` (no grouping) |
| `-0.001` | default | `"0"` |

Each of these needs a pinned test on both Node versions CI runs.

### Trap 10: a throwing provider number has two existing outcomes

- **In the bar,** a throw is "unknown" and blanks the instrument (`instrument-binding.ts:335-338`, `:598`; `format.ts:783`).
- **Under a number modifier,** the text renders. The spec scenario "A numeric reading that throws" treats it as no number.

A calculation's operand needs one stated rule.

### Trap 11: plain formats and `$timed`

`parsePlain` refuses a visual only by spotting `$bar(` or `$timed(` (`format.ts:502-505`). Today a `$calc(` in a notice kind's text would be refused as an unknown value name, so it needs its own refusal message. `$timed(...)` parses one name with an exact `, seconds` (`format.ts:342`), and a calculation inside it needs an explicit refusal.

### Trap 12: a new file is pinned twice

`tests/jefferson.test.ts` pins every shipped file and its exports (around line 800). Its test A60 (`:919-939`) pins that leaf files import nothing of the package. `ARCHITECTURE.md:84` lists `format.ts`'s value imports as "the whole of the exception". A new leaf must join all three. ADR 0001 forbids an import cycle.

### Trap 13: the overlay's group list is closed and spec'd

`reference-overlay/spec.md:1074` says Modifiers has "five group headings": String, Text attributes, Number, Colours and Visuals. The colours come from Joel's approved mock (reference-look R2 item 4).

The Modifiers name column takes its longest name and never clips (reference-look R2 item 6). The widest name there today is `$bar(contextPercent)`, at 20 columns. `$calc(contextTokens / contextWindow * 100)` is 42 columns (measured). If Joel takes the overlay row (Question 2), the example has to be shorter, or it widens the name column on every Modifiers line at the 78-column minimum.

### Trap 14: merging is releasing

`.github/workflows/release.yml` runs `on: push: branches: [main]` with no skip. Labels only choose the size of the bump. R5's "no release" therefore means the PR is opened and reviewed, and not merged.

### Trap 15: older Jeffersons refuse a provider default that uses arithmetic

ADR 0028 records this consequence for number modifiers: an older Jefferson refuses a provider registration whose default format writes one. The same holds for a calculation. The extension-author guide must say so. This is a docs item, not a blocker.

---

## 4. The questions only Joel can answer

I checked both against R1–R5 and every archived ruling. No ruling covers how arithmetic is written, and none covers whether the overlay lists it. A search of the archived rulings for "arithm", "math", "calc" and "compute" finds nothing relevant.

### Question 1: how people write a calculation in a format

This decides the text users type, and whether `/`, `-`, `+` and `*` keep working as plain text everywhere else. Today those characters are ordinary text in every format. The shipped `model` instrument shows `anthropic/claude-opus-4`, and `context` shows `43.2%/200k`, using a `/` between two variables.

**A. A calculation is its own piece, written like the bar.**

```
$calc(contextTokens / contextWindow * 100)
```

- Names inside the parentheses are written without `$`, as inside `$bar(...)`.
- The bar takes the same piece: `$bar(contextTokens / contextWindow * 100)`.
- Modifiers follow the closing parenthesis: `$calc(...)|percent`.
- Outside the piece, the four characters stay text.
- The parentheses belong to the piece, like `$bar(...)`'s. Inside it there are still no parentheses for grouping, which keeps R3.
- `calc` is our pick for the word. Any short word works if he prefers another.

Where it goes wrong: a user writes `Used $contextTokens / $contextWindow * 100` expecting a number. Their footer shows `Used 86.4k / 200k * 100` as text, and they have to learn the `$calc(...)` form from the docs or the overlay.

**B. The operators work directly between variables, anywhere in the text.**

```
$contextTokens / $contextWindow * 100
```

Where it goes wrong:

- A user who never changed their settings upgrades. Their context instrument changes from `Context: 43.2%/200k` to `Context: 0`, because the `/` now divides 43.2 by 200,000.
- A user's `$model - $provider` stops showing the two names.
- Every existing `/`, `-`, `+` or `*` next to a variable has to be rewritten with a backslash.
- `Tokens: $totalTokens + 5 more` is ambiguous: is `5` a number or a word?
- The bar still needs its own way to take a calculated percentage.

**C. As B, but only when spaces surround the operator.**

```
$contextTokens / $contextWindow * 100
```

Here `$contextPercent/$contextWindow` stays text.

Where it goes wrong:

- A user who wrote `$contextTokens / $contextWindow` to show `86.4k / 200k` upgrades and sees `0.43`.
- Whether a `/` divides depends on spacing nobody can see at a glance.
- `$cost - $model` now tries to subtract a word.

**My pick: A.**

- It is the only option under which every format that works today renders the same afterwards. I checked this against Jefferson's parser: every bracketed spelling is refused today, and every unbracketed one already loads as text.
- It matches the shape the format already uses for a piece that takes something inside it (`$bar(...)`, `$timed(...)`).
- The same spelling feeds the bar, which is the percentage case R2 was asked for.
- Every template language that does arithmetic marks off where the arithmetic is (Chidi's research, Q1).

Sources: R1–R3, the published "two special characters" rule, the shipped `model` and `context` defaults, and the 2026-11-05 ruling "don't break the concepts the package aims to provide as features".

### Question 2: whether the `/jefferson` overlay lists calculations

The Modifiers page is where people look up what a format can write. Today it has exactly five groups (String, Text attributes, Number, Colours, Visuals), each in a colour he approved from the painting. A calculation is neither a modifier nor a visual.

**A. A sixth group, "Calculations", after Visuals.** It holds one live example that shows today's value and copies as written, in the painting's teal, which Modifiers does not use yet. Where it goes wrong: nothing breaks. The page grows by one heading and one line, and the example has to stay short enough that the name column does not widen for every other line.

**B. One more line inside Visuals.** Where it goes wrong: a user reading the heading "Visuals" finds a line that draws a number rather than a picture.

**C. Leave the overlay as it is, and document calculations in the docs only.** Where it goes wrong: a user opens `/jefferson`, presses `m` to see what a format can do, finds no arithmetic, and assumes Jefferson cannot calculate.

**My pick: A.** He added Modifiers because "we forgot modifiers needing to be referencable" (reference-overlay R12). A calculation is the next thing a user writes in a format, and teal keeps the look inside his palette.

Source: reference-overlay R12, reference-modifiers R1, reference-look R2.

---

## 5. What is settled and what stays open

### Settled by a ruling or by evidence (not Joel's)

**S1. A calculation feeds the bar, and thresholds watch the calculated number.**
R2's reason is percentages, and the bar is where a percentage is drawn. The custom-instruments Q2 ruling says thresholds "watch `x`", and the 2026-11-30 ruling says thresholds compare against "the number the bar draws". If calculations could not reach the bar, Jefferson would still have to publish percentages, which goes against R2.

**S2. Precedence: `*` and `/` bind before `+` and `-`, left to right within a level.**
This is what "basic simple arithmetic" (R3) means in zsh, Jinja and C (Chidi, Q2: S15, S19). The cost is that a sum or difference cannot be divided by, and R3's "No ()" accepts that. Section 2 has the consequence for the compaction work.

**S3. Operators are binary only. There is no unary minus.**
`0 - x` negates. This follows R3's "basic simple" and the deletion test: nothing needs a unary minus. Adding one later is purely additive.

**S4. Number literals are digits, with an optional single `.` and more digits.**
The decimal mark is `.` whatever the locale, because a format is configuration and not display. There is no exponent, hex, sign, grouping or leading `.`. Literals are needed for `* 100`, because `percent` reads 0–100 (number-modifiers R8) and so does the bar (2026-11-30). Literal digits outside a calculation stay text (ADR 0028).

**S5. A calculation made only of literals is allowed.**
Under the deletion test, refusing `$calc(2 + 2)` protects nothing. A format that names no variable is never blanked (ADR 0020).

**S6. Operands are names in the one name grammar.**
Jefferson's names are bare and providers' names are dotted. An operand carries no form and no modifier. It reads its number through `numberOf`, so a Boolean is no number (number-modifiers R4: *"It's not a number"*) and neither is a non-finite value. Operands are names the format writes, so they join `names` for every reader (Trap 6). A pending provider namespace holds the instrument exactly as any name does.

**S7. Only an operand's unknown text can blank the instrument, as naming that variable does.**
A calculation adds no other way to go blank. Sources: ADR 0020; ADR 0024; `statusline/spec.md:3637`, "Whether a variable is known MUST come from its text alone".

**S8. A calculation with no number shows `?` in text and 0 in the bar.**
"No number" covers an operand with no number, a division by zero, and a non-finite result. In text the piece shows `?`, number modifiers on it are ignored (number-modifiers R3), and the rest of the instrument renders. In the bar it draws 0, the empty track, and the threshold state reads 0. Sources:

- When asked about an unknown percentage, Joel ruled *"unknown is always 0"* for the state and kept `$percent`'s `?` text unchanged (bar-thresholds, 2026-11-25).
- `?` is the text Jefferson already writes for a known datum with no number (`components/variables/context.ts:11,27`). The spec scenario "A number the store has not reported" renders `?`.
- A ratio with nothing under it is already "unknown" in Jefferson's own `cachedPercent` (`components/variables/tokens.ts:28,128`).
- The bar side follows *"If the value isn't a number it's 0"* (2026-11-30) and `percentDrawn` (`components/visuals/bar.ts:22`).

**S9. With no number modifier, the result is written with no grouping and at most two decimals, in the locale.**
Sources: number-modifiers R11 (*"Two decimals is the default everywhere"*) and R5, and the formatter's own rule (Trap 9's measurements).

**S10. Modifiers after `)` work as after a variable.**
Number modifiers format the result (number-modifiers R1, R6). String mutations, attributes and colours apply as on any piece. A form never applies. This is "Everything after the name stays" (2026-11-30).

**S11. An operand that never holds a number is not refused at load.**
Joel answered "render, don't refuse" twice: `$bar(model)` is *"an empty bar"*, and `$model|group` is *"ignore"*.

**S12. Where a calculation may and may not appear.**

- Calculations may appear in every format of every state: `format`, each threshold's formats, `active` and `inactive` (AGENTS.md, "A state is three formats").
- They may appear in a provider's default format (2026-11-16, *"Anything a Jefferson instrument can do…"*).
- They may not appear in a label (2026-11-06).
- They may not appear in a notice kind's plain text: plain formats take no visual and no modifier, and their values are text (ADR 0012; `resolvePlain` reads strings).
- They may not appear inside `$timed(...)`, which counts from one variable's last change (ADR 0027). Nothing asks for it, under the deletion test.

Each of the refused places gets a loud refusal.

**S13. No dependency.**
The four operators are the platform's own. Only the grammar is Jefferson's, and it extends the parser that already owns the name grammar (`format.ts:206`), pending namespaces (`format.ts:318`) and refusals worded for the user's key (`format.ts:243`). Those are things a library would sit beside, not replace. `package.json` carries one runtime dependency, `lodash-es`. The lodash ruling is about string mutations, and no string mutation is involved here.

**S14. No variable changes, and the shipped defaults are unchanged.**
Sources: R5, the conductor's scope, and Section 2.

**S15. No provider or contract change.**
Source: number-modifiers R13.

**S16. No release.**
The PR is opened and reviewed but not merged (R5; Trap 14). Merging is Joel's later call. Joel's live check still applies before the work counts as done, and it uses a scratch agent directory.

**S17. Whitespace between tokens inside the parentheses is free.**
This revises M17, which is mine and has no Joel source, for the reason in Trap 4. `$bar (x)` stays refused.

### Open for the council and the design (none of these is Joel's)

**O1. Where parsing and evaluation live.**
Either inside `format.ts`, or in a new leaf beside `number-format.ts` and `thresholds.ts`. Whichever is chosen:

- The name grammar keeps one home (`format.ts:203-206`), and `numberOf` stays the one home of "is this a number".
- There is no import cycle (ADR 0001).
- A new leaf joins A60, the file pin and `ARCHITECTURE.md` (Trap 12).

**O2. The parse shape.**
A calculation segment, `Parsed.bar` holding a calculation, and operands in `names`, with every reader in Trap 6 updated and named in `tasks.md`.

**O3. When two bars count as the same.**
The parsed calculation is compared, not the written text, and a second-bar refusal quotes the written text (Trap 7).

**O4. Booleans in the bar (Trap 5).**
My lean is to unify on `numberOf` and amend "A Boolean is not a number". R4's words are unconditional, the split was recorded as scope only, and the visible change is a 1% sliver of bar disappearing. If the design keeps the split, it must state it in one requirement.

**O5. A throwing provider number inside a calculation (Trap 10).**
One stated rule for text and one for the bar.

**O6. Refusal sentences.**
Each malformed shape needs one: an empty piece, a dangling operator, two operators in a row, a unary minus, `(` or `)` inside, `$` before a name inside, a backslash inside, an unknown name, and a calculation in each refused place (S12). Each refusal is strict and loud, names the instrument, and uses user words.

**O7. The spec deltas.**
In `statusline`: "An instrument's format is plain text and variables" (`spec.md:553`), "$bar names the variable it draws" (`:2926`), "A bar's name is the one its thresholds watch" (`:3045`), "A Boolean is not a number" (`:3655`), and "A number modifier cannot make known…" (`:3637`). Plus a new requirement for the calculation. In `reference-overlay`, only if Question 2 is A, the "five group headings" requirement (`:1074`). One home per rule (M26).

**O8. Docs.**
An ADR for "a format calculates", which amends ADR 0024's one-name bar and leaves ADR 0028's "never parses a number out of text" standing. Then `docs/formats.md`, the extension-author guide (Trap 15) and `ARCHITECTURE.md`. Docs never block.

### Prototype

I am not asking for one. Every open item can be settled on paper or by a measurement in a copy, and none of them depends on runtime behaviour that only building part of the design would reveal.

---

## What this pass relies on later gates to check, and what it did not cover

- **Not re-run:** Chidi's npm advisory and registry data (CVE status, sizes). The "no dependency" call (S13) stands on the code evidence alone.
- **Node versions:** the formatter outputs were measured on Node 26.13.1 only. Node 22 is not re-run here, and the design's tests must pin both.
- **Not read:** taiknr's own docs or its default formats beyond `src/domain/context-figure.ts`, which divides by the full window and publishes 0 for an unusable window. That supports S8's bar side, not its text side.
- **Not checked:** pi's formula for its context percentage, and whether `contextTokens / contextWindow * 100` equals `$contextPercent` exactly. It does not matter here, because no variable changes.
- **Research spot-checks:** Eleanor's `format.ts` line numbers are about 14 lines high (for example, `NAME` is at 206, not around 219). Her substance checks out.