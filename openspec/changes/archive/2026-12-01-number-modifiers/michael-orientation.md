# Orientation: number-modifiers

Michael (`michael-the-architect`), after Research. This is a consult and approves nothing; every gate still runs.

**Read in full:** `owner-rulings.md`, `plan-context.md`, `research-chidi.md`, `research-eleanor.md` and both research briefs. I checked the quotes in R1–R9 against Joel's own messages in the Explore session (the session log for 2026-11-29). They match, apart from a typo the rulings file corrected ("somethign"). I also read Janet's turns in that session, the screenshot Joel pasted, his live `~/.pi/agent/pi-jefferson.json`, and the code and specs cited below.

**Measured on:** Node 26.13.1 (ICU 78.3) and Node 22.22.0 (ICU 77.1), from local installs. I changed nothing in the checkout. One scratch probe file was made and removed.

---

## 1. The decisions that bind this change

### Joel's rulings for this change (`owner-rulings.md`, 2026-11-29)

| # | Decision | What it requires here |
|---|---|---|
| R1 | Providers provide numbers and users format them | A number modifier formats the variable's `number`, the same value `$bar(name)` reads. It never parses the text. |
| R2 + R7 | The modifiers are `group`, `compact`, `accounting`, `decimal`, `percent`, `currency`, `sign`, `round`, `duration` and `bytes`. Long compact is in only if it is easy. | `decimal` always shows two digits and takes no argument. |
| R3 | A number modifier on a variable with no number, or on literal text, is ignored | No warning at load and nothing at render. The normal text shows. Joel chose this over Janet's recommendation to refuse it. |
| R4 | A Boolean is not a number | Number modifiers ignore a Boolean. How Jefferson learns that a value is a Boolean is open: see question 4. |
| R5 | Locale follows the machine, and a setting overrides it | This applies to number modifiers only. Jefferson's own default texts are outside it. |
| R6 | A number modifier may sit anywhere in the chain | Jefferson classifies the modifiers and orders them itself. Janet's restatement, which Joel accepted: number modifiers apply before text mutations. |
| R8 | `percent` reads the 0–100 scale | 43.2 shows as 43.2%, and no provider changes **for percent**. |

### Earlier rulings and records still in force

- **2026-11-06 (variable-modifiers rulings; ADR 0003, ADR 0004).**
  - Modifiers chain, and they apply to literal text as well as to variables.
  - *"please don't come up with our own string mutation methods … pick the community defacto."*
  - That ruling was about string mutations. Its stated reason applies equally to number text, and the living spec files any modifier that "changes a value's text" under it (statusline spec :825). The design must either bring number formatting under it (the platform's `Intl`, plus a de facto package where `Intl` falls short) or say why not.
- **2026-11-24 (theme colours; ADR 0021).**
  - A name after `|` is looked up in this order: a form the variable declares, then Jefferson's own names, then a theme foreground colour. Jefferson's names live in one table (`format.ts:48`).
  - "Nothing that works today changes."
  - Measured: none of the 49 foreground names in pi's dark theme matches any of the new modifier names.
- **2026-11-29/30 (shared variables, custom instruments; ADRs 0023, 0024, 0027).**
  - The variable owns its text, forms, number and colour.
  - The bar reads the raw number, not the text.
  - A variable that never has a number draws an empty bar ("That's an empty bar").
  - A chain written after `$timed(...)` reads as if written after the variable.
- **ADR 0020 and the bar's own rule (`format.ts:582-584`).** Whether a variable is known comes from its text. An unknown text blanks the instrument, and a number modifier does not change that.
- **ADR 0012 and AGENTS.md.** A notice kind's format is plain, so number modifiers stay refused there (`parsePlain`).
- **The published contract is type declarations only** (Joel's ruling; header of `instrument-contract.ts`). Any change to the contract stays types-only and additive.
- **Runtime floor.** pi 1.4.0 declares `node >=22.19.0` (pi-coding-agent `package.json:96`). Jefferson runs inside pi, so it inherits that floor. CI tests on Node 26 only (`ci.yml:26`).

### Standing records this change must revise

Joel's R1 is newer than all of these and outranks them. Each one has to change in the change's spec deltas, or be superseded by a new ADR.

- **statusline spec :555.** "It MUST NOT format a number". The scenario "A number the format does not format" (:566) goes with it.
- **ADR 0003:22.** "The format language still never formats a number". Retiring this needs a new ADR, as AGENTS.md requires.
- **statusline spec :761.** "Modifiers MUST chain, each applying in the order the format writes them". This contradicts R6.
- **statusline spec :825.** "A modifier that changes a value's text MUST be one of `capitalize`, `upper` and `lower`". Its scenarios assume a single declared runtime dependency.
- **"Nine of Jefferson's variables carry a number" (statusline spec :2897).** This table stays the one place that says which variables carry a number. Number modifiers act on exactly those nine.

### Drift found

`plan-context.md` says "Ruling R8 says taiknr does not change". R8 says no provider changes **for percent**; it does not say taiknr never changes. R4 cannot be met for taiknr's recall flag unless taiknr changes (§4, question 4), so the plan's sentence states as a ruling something Joel never ruled.

## 2. What the change must not touch or foreclose

- **Jefferson's own default texts.** `compactCount` writes "118k" and "1.0M", cost writes `$0.420`, and the context percentage writes `43.2%`. Spec scenarios pin these (for example "200k", "86.4k", "43.2%" at statusline spec :386-388). R5 covers number modifiers only.
- **The bar's normaliser and thresholds** (`percentDrawn`, `stateAt`). Number modifiers read the raw number, never the clamped one.
- **The notice's copy of pi's token and cost rule** (`data/notice.ts`, pinned to pi 1.4.0).
- **The published contract and its packed export.** taiknr compiles against it.
- **The lookup order and the one-table rule** for Jefferson's names.
- **Byte-for-byte output for every format that uses no number modifier.** Joel's live config uses none of the new names (checked).
- **A later `decimal` argument** (R7: "if folks need that to adapt later we can"). Don't spell digit counts into names (`decimal2`) and don't give `(` after a pipe name a meaning in this change.
- **A later move of Jefferson's own default texts onto the same formatter.** Don't bake a second compact rule into `components/variables/`.

## 3. The traps (measured unless marked)

1. **The modifier sees the raw number, not the text Joel read his examples from.** taiknr's dollars are unrounded sums (`publish-figures.ts:47`). Its context percentage is `(count/divisor)*100` (`context-figure.ts:25`), and 117986/1000000*100 evaluates to `11.798599999999999` in JS. Jefferson's numbers are unrounded by spec (statusline :382). Joel's "(-0.0973)" and "43.2%" were read off the texts, so the number of decimals is a real decision (question 2).
2. **`Intl` groups by default.** `maximumFractionDigits: 0` on 117986.6 gives `117,987`. Janet's summary, which Joel answered with "let's go!", shows `round` as `117987`, and R2 makes `group` the thing that adds separators. So grouping must be off unless `group` is written.
3. **Percent style multiplies by 100 and defaults to zero decimals.** 0.432 gives `43%`. R8 needs a divide by 100 and at least one decimal.
4. **Negative zero.** Rounding -0.0973 gives `-0`, `decimal` on -0.001 gives `-0.00`, and accounting gives `($0.00)`. Setting `signDisplay: "negative"` gives `0.00`, and works on both 22.22 and 26.
5. **`duration` cannot use `Intl.DurationFormat`.** It is `undefined` on Node 22.22.0, which pi's floor allows. It also fails `tsc` under the repository's `lib: ES2023` (TS2550 says to raise lib to es2025).
6. **`Intl` never scales bytes.** Compact plus a byte unit gives `118K kB` (Chidi, cited).
7. **Accounting depends on currency formatting.**
   - It only works with `style: "currency"` (Chidi).
   - en-US accounting gives `($0.0973)` at four digits (measured).
   - With the symbol removed from the parts: en-US `(0.097)`, de-DE `-0,097` followed by a dangling no-break-space literal that must be trimmed (measured). de-DE's accounting pattern has no parentheses at all.
   - **Combined with compact, accounting is lost:** currency + compact + accounting on -117986 gives `-$118K`.
8. **Compact depends on locale.**
   - en-US: `118K`, `1M`, `1.2M`.
   - de-DE does **not** abbreviate thousands (`117.986`) and writes `1 Mio.`.
   - fr-FR writes `118 k` with U+00A0. ja-JP writes `12万`.
   - Compact on 43.2 gives `43`, because it keeps two significant digits.
9. **Locale outputs contain U+00A0 and U+202F** (fr, de, nb, sv). pi-tui's `visibleWidth` counts each as one column, so row geometry holds. Tests must assert code points, not typed spaces.
10. **Finding the machine locale.**
    - ICU reads `LC_ALL`, then `LANG`. It ignores `LC_NUMERIC`.
    - `en_US.UTF-8` throws `RangeError`.
    - A well-formed but unsupported tag (`xx`) falls back to en-US silently; `supportedLocalesOf('xx')` returns `[]`.
    - So the locale must be resolved once at the boundary and handed in as a value. A test that relies on the host's `LANG` is order-dependent.
11. **`Intl` turns `true` into 1** (Chidi). "Is this a number" must be decided before formatting, from the variable's `number` (a finite number) and never from what `Intl` will accept.
12. **The variable's own colour reads the text as it arrived** (`format.ts:608`). It must keep reading the variable's own text, not the formatted number. Otherwise a provider's `foreground(value)` suddenly receives `118K`.
13. **A namespace that hasn't registered yet.** The first `|name` after such a variable is held as a form (`format.ts:264`) and read again when the provider registers (`format.ts` tests :138-146). Number modifiers inherit that path, and a test must cover `$taiknr.contextTokens|compact` across a late registration.
14. **Forms come first.** A provider form named, say, `compact` shadows the modifier when it is written first, but not when written second. That ordering already exists (ADR 0021); the new names simply join it.
15. **`compactCount` was written for non-negative counts.** `compactCount(-117986)` returns `"-117986"` because of `compact-count.ts:8`. Relevant only if question 1 lands on Jefferson's own rule.
16. **ICU version differs by Node.** 22.22 ships ICU 77.1 and 26 ships 78.3. My en-US and de-DE compact outputs matched across both, but CI pins exact strings on 26 only.

## 4. Questions only Joel can answer

Four, batched. Ask them one at a time and in this order, because question 2 changes what question 3's examples show.

### 1. What `|compact` writes

**Both sides:**
- Joel: "`$taiknr.contextTokens|compact` to get `118 K`". Then: "Note the screenshot uses the number for that but puts a space after the number and the M."
- The screenshot he pasted reads `117986/1.0M`, with no space; `1.0M` is Jefferson's own `$contextWindow` text.
- Janet told him the compact form is `118K` with no space. Her final summary showed `compact 117986 → 118K`, and he replied "let's go!".

**Options:**
- **A. The locale's own short form, as the platform writes it:** `118K`, `1M`, `1.2M`.
  1. Joel writes `$taiknr.contextTokens|compact/$contextWindow`.
  2. The row reads `118K/1.0M`: a capital K beside Jefferson's own `1.0M`, while Jefferson's own `$contextTokens` reads `118k` elsewhere.
  3. He adds `|compact` to `$contextWindow` too, and gets `118K/1M`, losing the `.0`.
  4. On a German machine the same format reads `117.986/1M`, because German's short form doesn't abbreviate thousands.
- **B. Always a space before the letter:** `118 K`, `1 M`, `1.2 M`.
  1. Joel writes the same format and gets `118 K/1.0M`, with a space on one side and none on Jefferson's own side.
  2. A user on a Japanese machine sees `12 万`, with a space their locale never writes.
  3. Jefferson now owns a rule laid over the platform's output, and every Node upgrade must recheck it.
- **C. Jefferson's own compact text, as its default instruments already show it:** `118k`, `1.0M`.
  1. A user on a German machine writes `|compact` and gets English `k` and `M`. They also get a point where German writes a comma, unless Jefferson localises that itself. This is the one modifier that ignores R5.
  2. Long compact (`118 thousand`) can't come from the same rule, so under "only if easy" it drops out.

**My pick: A.** It is the only option that both standing rulings already decide (R5, the locale decides; 2026-11-06, the platform's or de facto library's output over our own). Long compact is then one option, so R2's condition holds. The mismatch with Jefferson's own `1.0M` disappears when both pieces are written with `|compact`.

### 2. How many decimals a number shows when the format doesn't say

**Both sides:**
- Joel's examples show `(-0.0973)` (four decimals) and `43.2%` (one).
- R7 makes `decimal` exactly two, and no modifier sets any other count.
- The numbers modifiers actually receive are raw, for example `11.798599999999999` (trap 1).

**Options:**
- **A. Up to three decimals with trailing zeros dropped, the platform's plain default.** `decimal` sets two and `round` none. `currency` shows cents and `compact` keeps its own rounding, because those are what the words mean.
  1. Joel writes `$taiknr.rewriteDollars|accounting`, expecting the four digits taiknr's own text shows.
  2. He sees `(0.097)`.
  3. He adds `|decimal` and gets `(0.10)`. Nothing gives four digits until `decimal` takes an argument.
  4. `$taiknr.contextPercent|percent` shows `11.799%` where taiknr's own text says `11.8`.
- **B. Every digit the number carries,** trimmed to 15 significant digits to hide floating-point noise.
  1. Joel writes `$taiknr.contextPercent|percent` and sees `11.7986%`.
  2. A cost built from per-token prices shows `$0.037035` and longer, and the width of the instrument changes on every turn.

A third option, each style's own platform default, is ruled out: percent would show `43%`, against R8.

**My pick: A.** It is one rule, the platform's own default. Choosing digits stays the job of `decimal` and `round`, which is the "start simple" Joel asked for in R7.

### 3. What `|accounting` writes for a negative number

**Both sides:**
- Joel: "`$taiknr.rewriteDollars|accounting` for -0.0973 to show as (-0.0973)".
- Janet replied that the convention "puts the number in parentheses *instead of* a minus sign … `(0.0973)`". Her final summary showed `(0.0973)`, and he replied "let's go!".

**Already settled, not asked:** accounting adds no `$`. Joel's example and Janet's summary both show none, and `|currency|accounting` gives `($0.10)`.

**Options:**
- **A. Parentheses replace the minus:** `(0.097)`. This is the convention, the platform's accounting pattern, and Excel's.
  1. Joel writes `$taiknr.rewriteDollars|accounting` and sees `(0.097)`. He has to know that parentheses mean negative; nothing else goes wrong.
  2. On a German machine it shows `-0,097`, because German's accounting convention is a plain minus.
- **B. Parentheses and the minus:** `(-0.097)`.
  1. A reader who knows accounting sees `(-0.097)` and reads a double negative, which is the ambiguity the convention exists to prevent.
  2. Jefferson writes its own rule over the platform's pattern, and German users get `(-0,097)`, which their locale never writes.

**My pick: A.**

### 4. How Jefferson learns that taiknr's recall flag is not a number

**Both sides:**
- R4: "It's not a number. ignore it".
- taiknr's recall flag hands Jefferson the number 1 or 0 (`jefferson-instruments-declaration.ts:92`), and nothing in the contract tells Jefferson it stands for a Boolean.
- The plan says taiknr does not change.
- As built today, `$taiknr.recallRunning|round` shows `1`.

**Ruled out:**
- *Guessing from the field with the same name.* Both the registration spec and ADR 0025 say "a variable need not be a field" (instrument-registration spec :168; ADR 0025:22).
- *Watching which fields the number reads.* That adds machinery to infer what a one-line declaration states, which is a hack by Joel's standard.

**Options:**
- **A. taiknr stops giving the flag a number** (one member removed in taiknr; no contract change).
  1. A user writes `$taiknr.recallRunning|round` and sees `deciding` or `idle`.
  2. A bar of the flag draws empty. Today it draws 1%, which is zero filled columns on any bar narrower than 100 (`bar.ts:35`).
  3. A user who keyed a threshold at 1 to that bar, to change the format while recall decides, finds it never fires again. Joel's own config shows the flag as text only.
- **B. The contract lets a variable mark its number as a flag,** and taiknr adds the mark.
  1. `|round` shows `deciding`, and the bar is unchanged.
  2. A third-party provider that maps its own flag to 1 or 0 without the mark gets `1%` from `|percent`. This is the same failure as A for any provider that doesn't follow the rule.
  3. The published contract gains a member whose only reader is this rule.
- **C. Neither changes.** `|round` shows `1`, which contradicts R4. Only open if Joel revises R4.

**My pick: A.** It is Joel's sentence taken literally, it needs no contract change, and today the only reader of that number draws nothing visible. Either A or B is a change in taiknr, which is outside this repository, so the go-ahead is his.

## 5. What is settled and what stays open

**Settled by evidence or rulings.** The council confirms these rather than reopens them; any lens may contest one with evidence.

- **Where the number comes from.** A number modifier reads the variable's `number`. Knownness comes from the text (ADR 0020, D7). If the number is `null` or missing while the text is known, the text renders (R3), so a `null` context estimate still shows `?`.
- **Number modifiers apply before text mutations** (R6). Styles merge as they do today, the last colour named still wins, and the variable's own colour reads the variable's own text (trap 12).
- **Grouping only when `group` is written** (trap 2).
- **`currency` is US dollars,** a named constant rather than a setting.
  - pi's own footer writes `$` before cost (`footer.js:167`), Jefferson's cost text does too, and taiknr's fields are all named `*Dollars`.
  - No locale has a default currency (UTS#35, via Chidi).
  - Two deployments would not set it differently, because the data is in dollars on every machine.
- **`percent` divides by 100 and then formats** (R8, trap 3).
- **No value ever renders as `-0`** (trap 4). `sign` shows no sign on zero.
- **`duration`** reads seconds (Janet's `66 → 1m 6s`, shown to Joel before "let's go!") and does not use `Intl.DurationFormat` (trap 5).
- **`bytes`** uses base 1000 (Janet's `1.2 MB`, shown to Joel; the same default as `pretty-bytes`, Jinja and Finder, per Chidi).
- **The locale.**
  - The machine's locale is what `Intl` resolves (`LC_ALL`, then `LANG`). It is read once at startup and handed in; the format language reads no environment.
  - The override is a top-level `locale` key holding a BCP 47 tag, checked as strictly as `rowGap`: a malformed tag or an unsupported one (`supportedLocalesOf` returns empty) rejects the document, and the message names the expected form (`en-US`).
  - A project document replaces the agent document whole, as it already does, so its `locale` replaces the agent's too.
- **The new names join the one modifier table,** ahead of theme colours. They stay refused in notice kind formats and on `$bar(...)`.
- **A new ADR supersedes ADR 0003's "never formats a number",** and the change's spec deltas revise the four requirements listed in §1.
- **The contract's `number` changes meaning.** It now means "the variable's value as a number": the bar draws it and modifiers format it. That needs a doc line in the extension-authors guide and the contract comment.
- **Long compact** comes in if question 1 lands on A. The design picks its name.

**Open for the design and the council:**

- **How the modifiers are classified and combined (R6).** The platform's own option families suggest the classes: a style (currency, percent, bytes, duration), a notation (compact, long compact), a digit count (decimal, round), sign display (sign, accounting), and grouping. Then:
  - Which combinations compose. Currency + compact gives `$118K`; sign + accounting gives `+$5.00` and `($5.00)`.
  - Which conflict: two digit counts, bytes + compact, percent + currency, and accounting under compact (trap 7).
  - My lean is to refuse a contradiction when the document loads. The precedents are "An unknown modifier rejects the document when it is read" and the refusal of a second bar. R3's "ignore" covers a missing number, which can't be known at load; a contradiction can.
- **A form and a number modifier on the same piece** (`$x|form|compact`). The form chooses text that the number then replaces.
- **A provider's `number` that throws under a modifier.** My lean is that the text renders, per R3, with the fault recorded once as today. The other choice is to blank the piece.
- **Where number formatting lives.** One source file named for its job, importing nothing from the package, as the visuals do. If it lives in a new directory, that directory needs a stated rule (source-layout spec :523). How it relates to `compactCount` depends on question 1.
- **`bytes` and `duration`:** the de facto package or Jefferson's own rule, judged against the 2026-11-06 ruling. A second runtime dependency changes the spec scenario that assumes one.
- **Whether to cache formatters** keyed by locale and options. Chidi's numbers say it is optional.
- **Test plan.** Exact code points, an explicit locale in every test, and the late-registration path (trap 13).

**Prototype:** none requested. Every behavioural question above I settled with a measurement or left to the council as a design choice. Nothing here needs part of the design built first.

**What this pass did not cover:**
- Whether `pretty-bytes` or `pretty-ms` fit the Node 22 floor and the erasable-TypeScript rule; that is open for the design.
- Behaviour under pi launched from a GUI, where `LANG` may be unset (Chidi's gap).
- ICU differences beyond en-US and de-DE compact on Node 22 against 26.