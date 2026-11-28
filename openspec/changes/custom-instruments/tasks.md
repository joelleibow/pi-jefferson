# Tasks

Every task names the behavioural test that fails before its code and the way the task is verified. A
test's label is the check in `redgreen-derek.md` that went red at the base commit and green on the
spike build. Where the spike built no check for a behaviour, the task says so and cites the section of
`redgreen-derek.md` that records it as unbuilt, so the red is stated rather than assumed.

Vocabulary follows ADR 0015: a row holds instruments, and an instrument names variables. No task
introduces "cell", "entry", "module" or "widget" into a user-facing name, an option, a warning or a
document sentence.

Markdown documentation is not a task. `README.md`, `docs/`, `AGENTS.md`, `ARCHITECTURE.md` and the
ADRs are Bambadjan's docs pass, which follows Implement. The Migration Plan's re-diff gate and the
merge happen after this branch's PR and are not tasks either.

This is **part 2 of two**, split from `custom-instruments` on 2026-11-30 by
`.pi/marbleization/custom-instruments/split-plan.md`. **It assumes `shared-variables` (part 1)**, which
merges and archives first. Groups 1 and 3, and tasks 2.11, 2.12 and 4.6, are this change's; part 1's
numbers stay unused here, and no task is renumbered. Where a task's text cites a part-1 symbol —
`lookupWith`, `inspectFormats`, `OFFERED_OPTIONS`, `SHIPPED`, `percentDrawn`, `containProvided`,
`BoundInstrument.namespaces`, `ConfigurationSource.variable` — the symbol is that task's anchor, never a
part-1 task number, because part 1's tasks are not this change's to read.

A case written before the task that creates what it imports loads that module inside its body with
`await import(...)`, unless part 1 already exports it: `lookupWith`, `inspectFormats`,
`OFFERED_OPTIONS` and `SHIPPED` all exist when this part begins, so their cases import statically and a
file keeps loading.

Where a case is restated on a shipped instrument (S2, S4c), the label's recorded red was measured on a
definition, so the task states its own red.

## File Boundary

### Create

| Path | What it holds and why |
|---|---|
| `tests/clock.ts` | `clock()`, moved verbatim from `tests/session-data-store.test.ts:109-148` and exported. 3.6 creates it, and `tests/session-data-store.test.ts` and `tests/footer-setup.test.ts` both import it. |
| `tests/footer-setup.test.ts` | The commit wiring: `installFooter` over a real store with an injected `now` and a recording `schedule`, both from `tests/clock.ts`, asserting one callback at 5000 ms, one repaint when it fires, and none after the piece hid. It also holds 1.1's two cases, 'A value present when the session starts' and 'A pulled value read again unchanged' (3.6). |
| `tests/hidden-edges.ts` | The test helper `within` and `resolveHidden` (3.4): `within(ms, module, fn, arg)` runs `fn(arg)` from `module` in a worker thread and rejects with "did not return within `<ms>` ms" when the wall clock passes `ms`, the guard readiness/RDY-10 measured; `resolveHidden(format)` takes its lookup from `tests/lookup.ts`'s `lookupWith()`, parses `format`, resolves it at width 20 with readings that hold no notice, and returns the text. |

### Modify

| Path | What changes and why |
|---|---|
| `extensions/jefferson/format.ts` | `$timed(name, seconds)`: the grammar, its refusals, the timed segment, and a resolution returning `{ text, expiries }` with the hidden piece's two rules and `labelCount`. |
| `extensions/jefferson/configuration.ts` | The definitions built before anything resolves, the parsed-format notice gate, `expireAt` and `noticeNamed` handed to the binding, the late-bind hook, and the retired `seconds`. It loses `noticeGate`, `noticeSeconds`, `declaredSeconds`, `NOTICE_GATE`'s reader, and part 1's D20 predicate with its three call sites. |
| `extensions/jefferson/startup.ts` | Posts Jefferson's payload, supplies `expireAt`, `rendered` and `noticeNamed` late-bound, prints the namespace warning, and requests the repaint a late registration needs. Its `:136` drops `noticeGate`, and `:141` and `:144` stop reading `noticeSeconds` and pass `configuration.namesNotice` to `feedSessionData`. |
| `extensions/jefferson/footer-setup.ts` | The one place a footer render begins and ends: `render` calls the store's `rendered()` after `footer.render(width)` returns, never in a `finally`. |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | Forwards each instant the resolution returns to `expireAt`, tells the resolution which leading segment is the label (`labelCount`), and drops the whole-text `timed()` wrap (`:452-454`) with the `shownUntil` it reads. |
| `extensions/jefferson/components/visuals/timed.ts` | The timed piece: `timed(text, changedAt, seconds, sampledAt)` and `expiresAt(changedAt, seconds)`. Holds no time and imports nothing. |
| `extensions/jefferson/components/instruments/notice.ts` (the instrument) | Default format `$timed(notice, 10)`; `NOTICE_SECONDS` (`:6`) and the `shownUntil` member (`:41`) are deleted, and its `seconds` option goes. |
| `extensions/jefferson/components/instruments/instrument.ts` | `shownUntil` (`:41`) leaves `InstrumentDeclaration`. |
| `extensions/jefferson/shipped.ts` | `NOTICE_GATE` (`:26`) is deleted with part 1's D20. |
| `extensions/jefferson/data/session-data-store.ts` | One last-change instant per reading, stamped at creation, at a push or at the sample that reads a changed pulled value; no stored shown-until instant; `expireAt` and `rendered` collecting and committing the one pending repaint; the options lose `noticeSeconds`, `Readings.notice` becomes `readonly notice?: Notice`, and `Timed` is deleted. |
| `extensions/jefferson/data/session-data-feed.ts` | `feedSessionData`'s last parameter (`:38`) becomes `namesNotice: boolean`, its result gains `openNotice`, and the notice subscriptions join the feed's one release. |
| `tests/format.test.ts` | The `$timed` grammar, the hidden piece's edges, `.text` on every `resolveFormat` assertion, and `instants.notice` on every `Readings` literal. |
| `tests/timed.test.ts` | The timed visual's new inputs and `expiresAt`'s one computation; its three-argument `timed` calls become four-argument (3.2), and 3.2 writes 'A value that changes restarts the count' here. |
| `tests/session-data-store.test.ts` | The instants, the store's own copy of a pulled reading, `expireAt`, `rendered`'s collect-and-commit, and the still-held expired notice. Its `shownUntil` and `noticeSeconds` assertions (`:151`, `:164`, `:504-628`) become `instants` and `namesNotice` assertions (3.7), and its `clock()` (`:109-148`) moves to `tests/clock.ts`, which it imports (3.6). |
| `tests/session-data-feed.test.ts` | The parsed-formats gate and `openNotice`'s late open, with `:82`, `:90` and `:331-377`'s `noticeSeconds` calls moved to `namesNotice` (3.8), `shownUntil: 10_000` dropped from the notices `:346`, `:352`, `:369` and `:371` compare (3.8), and `.text` on every `resolveFormat` call (3.3). |
| `tests/configuration.test.ts` | The custom definitions, the provider-dependent check for a definition, the notice hook, `namesNotice`'s cases, and the four D20 cases part 1 wrote, deleted in 3.3. |
| `tests/instrument.test.ts` | `notice`'s default format and its options (3.7), and the notice fixtures' `instants.notice` in place of `shownUntil`. |
| `tests/row-renderer.test.ts` | `.text` on its `resolveFormat` assertion, and `instants.notice` on its `Readings` literals (3.7). |
| `tests/jefferson.test.ts` | The export pin's rows for `timed.ts`'s two exports and `format.ts`'s changed signature, and the end-to-end cases `:362`-adjacent (3.6, 3.9). |
| `tests/configuration-source.ts` | `expired` (every instant `expireAt` received, in order, 3.5) and `notices.named` (a `noticeNamed` count, 3.9); it drops `noticeGate` (`:32`) and the `NOTICE_GATE` import (`:12`) in 3.9. |

## Exports and signatures

This section is the one home for the names this part settles. Naming, packaging and the pin rule are
part 1's; this part adds and changes only what is listed here.

- `components/visuals/timed.ts`: `expiresAt(changedAt: number, seconds: number): number` and
  `timed(text: string, changedAt: number | undefined, seconds: number, sampledAt: number | undefined): string | undefined`
  (D11 point 2).
- `format.ts`
  - `FormatSegment` gains `{ kind: "timed"; name: string; seconds: number; form?: string; modifiers: readonly Modifier[]; colour?: ThemeColor }`, which is the variable segment's members plus `seconds`, because a chain after `$timed(...)` reads as one written after the variable (CR8-1). 3.3 adds it.
  - `Parsed.names` gains each `$timed(name, seconds)` argument, so the inspector's list and D8's support answer include it.
  - `resolveFormat(lookup, segments, style, readings, width, theme, { preResolved?, bar?, labelCount? }): { text: string; expiries: readonly number[] }`.
    `expiries` holds the hide instant of each timed piece that showed, and is empty whenever `text` is
    `""`. `labelCount: number` is required from 3.4: the number of leading segments that are the label
    the binding prepended, 0 or 1. A timed segment reads `preResolved` under its `name` as a variable
    segment does, so `$notice` and `$timed(notice, 10)` resolve one kind text.
- `configuration.ts`
  - `ConfigurationSource` gains `expireAt(instant: number): void` (3.5) and `noticeNamed(): void`
    (3.9), and loses `noticeGate` (3.9).
  - `Configuration` loses `noticeSeconds` and gains `namesNotice: boolean` (3.9).
- `data/session-data-store.ts`
  - `SessionDataStore` gains `expireAt(instant: number): void` and `rendered(): void` (group 1).
  - `Readings` gains `instants` (1.2); its `notice` becomes `readonly notice?: Notice`, and `Timed` is
    deleted (3.7). The options lose `noticeSeconds`.
- `data/session-data-feed.ts`: `feedSessionData`'s last parameter becomes `namesNotice: boolean`, and its
  result gains `openNotice: () => void` (3.8).
- `footer-setup.ts`: `installFooter`'s options gain `rendered: () => void` (3.6).
- `components/instruments/instrument-binding.ts`: `instrumentBindings(check, lookup, expireAt: (instant: number) => void, configured = new Map())`
  from 3.5, and `configuration.ts:637` and `:709` pass `source.expireAt`.
- `shipped.ts`: `NOTICE_GATE` is deleted in 3.9.
- `components/instruments/notice.ts`: `NOTICE_SECONDS` is deleted in 3.7, because the ten seconds live
  only in `$timed(notice, 10)`.

## Scenario proof map

This section is the one home for which case proves which scenario. It has one row per
`#### Scenario:` header in this change's three deltas, REMOVED blocks skipped. The rows are generated
from the deltas, so every row's `Scenario` cell is a title a delta states.

A row's `Task` names the task whose text writes the case, then the task that turns it green when that
is a different task (`3.6, 3.9`). `base` means no task's text names the case's test. The three kinds of
row and the quoting rule are part 1's `tasks.md`'s, unchanged; this is this file's copy of the check,
and running it from the repository root must print nothing before the plan returns to review.

```python
#!/usr/bin/env python3
"""Proof-map check for openspec/changes/custom-instruments/tasks.md. Run from the repository root.
Prints one line per miss and exits 1 if any; prints nothing and exits 0 when the map is clean."""
import re, sys, glob
tasks = open("openspec/changes/custom-instruments/tasks.md").read()
body = {m.group(1): m.group(2) for m in re.finditer(r"^- \[ \] (\d+\.\d+) (.*)$", tasks, re.M)}
mp = tasks.split("## Scenario proof map", 1)[1].split("\n## 1.", 1)[0]
titles = {}
for f in glob.glob("tests/*.ts"):
    titles[f] = set(m.group(2) for m in re.finditer(r"\btest\(\s*([\"'`])(.*?)\1\s*,", open(f).read(), re.S))
every = " ".join(body.values())
gone = set(re.findall(r"[Dd]elete the test '(.+?)' \(`tests/", every)) | set(re.findall(r"[Rr]ename the test '(.+?)' to '.+?' \(`tests/", every))
QUOTES = (("'", "'"), ("\u2018", "\u2019"), ("\u201c", "\u201d"), ('"', '"'))
misses = []; files = []; section = None
for line in mp.splitlines():
    if line.startswith("### "): section = line[4:]; continue
    if not line.startswith("| ") or line.startswith("| Scenario") or line.startswith("|---"): continue
    scen, task, test = [c.strip() for c in line.strip().strip("|").split("|")][:3]
    if scen.startswith("**"):
        files = re.findall(r"`(tests/[^`]+\.ts)`", test); continue
    where = f"{section} / {scen}"
    if test.startswith("the CI ") or test.startswith("`tests/fixtures/"): continue   # CI step or fixture compile
    m = re.match(r"(?:base: )?`?(tests/[\w.-]+\.ts)`?: (.*)$", test.removeprefix("base: "))
    based = test.startswith("base: ")
    title = test.removeprefix("base: ")
    if m: f, title = m.group(1), m.group(2)
    elif len(files) == 1: f = files[0]
    else: misses.append(f"{where}: no single file (requirement names {files}; give the cell a path prefix)"); continue
    if any(title.startswith(q) and title.endswith(r) for q, r in QUOTES):
        misses.append(f"{where}: a Test cell is the exact title and takes no quotes: {title!r}"); continue
    if title in gone: misses.append(f"{where}: a task deletes or renames this test: {title!r}"); continue
    live = title in titles.get(f, set())
    ids = re.findall(r"\d+\.\d+", task)
    if task == "base":
        if not based: misses.append(f"{where}: Task is base but the Test cell has no base: prefix")
        if not live: misses.append(f"{where}: base title is not a test( title in {f}: {title!r}")
        continue
    if not ids: misses.append(f"{where}: no Task"); continue
    if based: misses.append(f"{where}: Task {task} names a task, so the Test cell takes no base: prefix")
    text = body.get(ids[0], "")
    quoted = lambda t: any(q + t + r in text for q, r in QUOTES)
    if live:                                            # a base test the named task changes
        if not (quoted(title) or f"`{f}`" in text):
            misses.append(f"{where}: task {ids[0]} neither quotes {title!r} nor names {f}; the row is base")
        continue
    label = re.match(r"(S\d+[a-d]?) (.*)", title)
    if not (quoted(title) or (label and (f"**{label.group(1)}**" in text or quoted(label.group(2))))):
        misses.append(f"{where}: neither a test( title in {f} nor quoted in task {ids[0]}'s text: {title!r}"); continue
    named = set(re.findall(r"`(tests/[\w.-]+\.test\.ts)", text))
    if named and f not in named:
        misses.append(f"{where}: task {ids[0]} writes its cases in {sorted(named)}, not the row's {f}")
print("\n".join(misses)); sys.exit(1 if misses else 0)
```

### statusline

| Scenario | Task | Test |
|---|---|---|
| **$timed names the variable it shows and for how long** | 3.3 | `tests/format.test.ts` |
| The shape the language accepts | 3.3 | S6a The shape the language accepts |
| A bare visual | 3.3 | A bare visual |
| No arguments | 3.3 | No arguments |
| No closing parenthesis | 3.3 | No closing parenthesis |
| A space before the comma | 3.3 | A space before the comma |
| No space after the comma | 3.3 | No space after the comma |
| A second argument | 3.3 | A second argument |
| Seconds outside the bounds | 3.3 | Seconds outside the bounds |
| A leading zero | 3.3 | A leading zero |
| A name no variable has | 3.3 | A name no variable has |
| A provider's variable timed | 3.3 | A provider's variable timed |
| A chain after it | 3.3 | A chain after it |
| A form after it | 3.3 | A form after it |
| In a notice kind's text | 3.3 | In a notice kind's text |
| **A hidden piece takes nothing with it** | 3.4 | `tests/format.test.ts` |
| The rest of the format and the label stay | 3.4 | The rest of the format and the label stay |
| The label of a format whose only content hid | 3.4 | The label of a format whose only content hid |
| A known empty value keeps the label | 3.4 | S6d A known empty value keeps the label |
| A shown piece before its time | 3.4 | A shown piece before its time |
| The columns come back | 3.4 | tests/row-renderer.test.ts: The columns come back |
| A hidden piece at the front | 3.4 | A hidden piece at the front |
| A hidden piece between two that show | 3.4 | A hidden piece between two that show |
| **A document defines a custom instrument** | 2.11 | `tests/configuration.test.ts` |
| The card's instrument | 2.11 | The card's instrument |
| A definition with no format | 2.11 | S8a A definition with no format |
| One definition, two rows | 2.11, 2.12 | One definition, two rows |
| A name a shipped instrument has | 2.12 | A name a shipped instrument has |
| A dotted key | 2.12 | A dotted key |
| Both spellings of one definition | 2.11, 2.12 | Both spellings of one definition |
| One definition, one configuration | 2.11, 2.12 | One definition, one configuration |
| **A custom instrument's definition does not outlive the read** | 2.12 | `tests/configuration.test.ts` |
| A definition does not outlive its document | 2.11 | S8b A definition does not outlive its document |
| **A custom instrument is held, contained and configured as a shipped one is** | 2.11 | `tests/configuration.test.ts` |
| A custom instrument's thresholds | 2.11, 2.12 | A custom instrument's thresholds |
| A custom instrument words its own notice kinds | 3.3 | A custom instrument words its own notice kinds |
| A then getter that throws in a custom instrument | 4.6 | tests/registration.test.ts: A then getter that throws in a custom instrument |
| A custom instrument naming an unregistered extension's variable | 2.11 | S2 A custom instrument naming an unregistered extension's variable |
| A definition refused for a provider's fault | 4.6 | A definition refused for a provider's fault |
| **A variable is shared, and any instrument may name it** | 2.11 | `tests/configuration.test.ts` |
| One datum, three instruments | 2.11 | tests/configuration.test.ts: One datum, three instruments |
| Another provider's variable | 2.11 | tests/configuration.test.ts: Another provider's variable |
| An instrument's own variables | 2.11 | tests/configuration.test.ts: An instrument's own variables |
| **The notice instrument** | 3.7 | `tests/instrument.test.ts` |
| The default notice cell | 3.7 | the notice instrument shows its text until its instant and nothing after it |
| No notice to show | 3.7 | the notice's default text is its kind's, in the warning colour, and nothing shows without a notice |
| The same text at any width | 3.7 | the notice's default text is its kind's, in the warning colour, and nothing shows without a notice |
| A cell narrower than the notice | 3.7 | tests/row-renderer.test.ts: the notice cell's text sits at its alignment |
| A notice beside a fill cell | 3.7 | tests/row-renderer.test.ts: a fill cell gives up the notice's columns and takes them back when its instant passes |

| A document's own visible time | 3.7 | tests/configuration.test.ts: A document's own visible time |
| The retired option | 3.7 | tests/configuration.test.ts: The retired option |
| A custom instrument naming the notice | 3.3 | tests/configuration.test.ts: A custom instrument naming the notice |
| A custom instrument alone hides the notice | 3.9 | tests/configuration.test.ts: A custom instrument alone hides the notice |
| Two instruments hide the notice in one render | 3.7 | tests/configuration.test.ts: Two instruments hide the notice in one render |
| A notice format with no timed piece | 3.7 | tests/configuration.test.ts: A notice format with no timed piece |
| **A timed visual shows and hides a datum** | 3.2 | `tests/timed.test.ts` |
| Before the instant | 3.2 | the timed visual shows its text while the render's instant is before the datum's |
| At the instant | 3.2 | the timed visual hands out nothing at the instant and after it |
| An instant the reading does not carry | 3.2 | a missing instant on either side hides the text |
| A value that changes restarts the count | 3.2 | A value that changes restarts the count |
| The instrument mixes it in | 3.7 | tests/instrument.test.ts: the notice instrument shows its text until its instant and nothing after it |
| The visual imports nothing | base | base: tests/jefferson.test.ts: A60 a visual and the threshold reader import nothing of this package |
| **Only a variable the format names can blank an instrument** | 3.4 | `tests/format.test.ts` |
| A variable the format leaves out | base | base: tests/registration.test.ts: A6 a variable the active format does not name never blanks the instrument |
| A named variable that is unknown | base | base: tests/configuration.test.ts: an unknown datum the format names suppresses the whole cell, label included |
| A format that names no variable | base | base: tests/configuration.test.ts: an unknown datum the format names leaves no label and no lone gap, and a format naming none leaves the label alone |
| A composed variable the format leaves out | base | base: tests/registration.test.ts: A6 a composed instrument whose format does not name its composed variable renders while select has no answer |
| A named bar with no usage | base | base: tests/instrument.test.ts: a $bar-only context renders nothing with no usage, and an unfilled track for a null estimate |
| A timed piece whose variable is unknown | 3.4 | tests/format.test.ts: A timed piece whose variable is unknown |
| A known variable that carries no number | base | base: tests/instrument.test.ts: a $bar-only context renders nothing with no usage, and an unfilled track for a null estimate |
| **An instrument's configuration lives in the extension's own document** | 3.7 | `tests/configuration.test.ts` |
| An instrument configured once | base | base: a configured name binds once across cells and rows while unconfigured names keep defaults |
| An instrument the document does not configure | base | base: a configured name binds once across cells and rows while unconfigured names keep defaults |
| Configuration and no rows | base | base: the instruments section alone configures the default row |
| A name the extension does not implement | base | base: an unknown name warns by its row, and its cell renders blank |
| A name the block and a row both name | base | base: a name a row and the block both name is reported by its row alone |
| An option the instrument does not declare | base | base: the declaration option-key guard names misspellings and the declined width option |
| Both spellings of one instrument | base | base: A8 both spellings in one block reject the document, quoting both keys |
| A trusted project's document | base | base: trusted project instruments replace the agent document whole and untrusted instruments are ignored |
| **A bare name means the default instrument of that name** | 2.12 | `tests/configuration.test.ts` |
| A bare name in a row | 3.7 | A8 a bare name and jefferson.default.* name one instrument, with one configuration |
| A bare name the document defines | 2.11 | A bare name the document defines |
| A bare name in the instruments block | 3.7 | A8 a bare name and jefferson.default.* name one instrument, with one configuration |
| One instrument in two spellings, two rows | 3.7 | A8 a bare name and jefferson.default.* name one instrument, with one configuration |
| No shorthand for a provided instrument | base | base: A8 a bare name does not reach a provided instrument |
| **An entry names the instrument its cell renders** | 3.7 | `tests/configuration.test.ts` |
| A row that names its instruments | base | base: a row list is both the count and the placement, in order |
| An instrument the extension does not implement | base | base: an unknown name warns by its row, and its cell renders blank |
| One unknown name in two rows | base | base: one unknown name in two rows is reported once for each row, in row order |
| One unknown name twice in one row | base | base: one unknown name twice in one row is reported once |
| One configuration, two cells holding it | base | base: a configured name binds once across cells and rows while unconfigured names keep defaults |
| A name that registers during the session | base | base: tests/registration.test.ts: A4 a late registration reaches its entry, with its width behaviour |
| A name the document defines | 2.11 | A name the document defines |

### session-data-store

| Scenario | Task | Test |
|---|---|---|
| **The notice's subscriptions exist only while a placed format can name `$notice`** | | `tests/jefferson.test.ts` and `tests/configuration.test.ts` |
| No placed format names the notice | base | base: tests/jefferson.test.ts: in TUI mode a session takes exactly the four subscriptions it names |
| A custom instrument names the notice | 3.9 | tests/jefferson.test.ts: A custom instrument names the notice |
| A threshold's own format names the notice | 3.9 | tests/jefferson.test.ts: A threshold's own format names the notice |
| A document the configuration rejects | 3.9 | tests/configuration.test.ts: no notice cell, the default row and a rejected document each take no visible time |
| A held instrument binds later | 3.9 | tests/configuration.test.ts: A held instrument binds later |
| A held instrument that never binds | 3.9 | tests/configuration.test.ts: A held instrument that never binds |
| An unplaced instrument binds later | 3.9 | tests/configuration.test.ts: An unplaced instrument binds later |
| **The store's visible time comes from the format's `$timed`** | | `tests/session-data-store.test.ts` |
| A format's `$timed` number | 3.3 | tests/configuration.test.ts: A format's `$timed` number |
| No `seconds` option | 3.7 | tests/configuration.test.ts: The retired option |
| **A timed datum carries the instant its value last changed** | | `tests/session-data-store.test.ts` |
| The instant passes | 1.1, 1.2 | S10d The instant passes |
| One instant per render | 1.1 | the ten seeded datums and the render's instant, in order, and no notice |
| A value changes | 3.7 | a newer notice replaces the shown one and takes its whole visible time from its own arrival |
| A value present when the session starts | 3.6 | tests/footer-setup.test.ts: A value present when the session starts |
| A pulled value read again unchanged | 3.6 | tests/footer-setup.test.ts: A pulled value read again unchanged |
| One number of a reading changes | 1.1 | context usage is read on every sample even when the scan key does not move |
| A status changed in place | 1.1 | S10a A status changed in place |
| **The store holds the notice a notice instrument shows** | 3.7 | `tests/session-data-store.test.ts` |
| A notice arrives | 3.7 | a completed assistant message's notice is the store's notice datum |
| No notice is showing | 3.7 | a user message, a non-message event and an aborted or errored message take no notice |
| **One notice shows at a time and a newer replaces it** | 3.7 | `tests/session-data-store.test.ts` |
| A newer notice replaces the shown one | 3.7 | a newer notice replaces the shown one and takes its whole visible time from its own arrival |
| The newer notice runs its full time | 3.7 | a newer notice replaces the shown one and takes its whole visible time from its own arrival |
| One message that carries two notices | 3.7 | one message carrying a thinking drop and a miss keeps the miss |
| **The store requests one repaint at a timed datum's instant** | | `tests/session-data-store.test.ts` |
| One repaint at the instant | 1.3 | S11a One repaint at the instant |
| An early fire | 1.3 | S11c An early fire |
| Nothing is asked of the host | 1.3 | a notice's instant requests exactly one repaint, and the store keeps the notice |
| No timed datum, no timer | 1.3 | S11b No timed datum, no timer |
| A sample outside a render keeps the pending repaint | 1.3 | A sample outside a render keeps the pending repaint |
| A timed piece over a datum other than the notice | 3.6, 3.9 | tests/footer-setup.test.ts: A timed piece over a datum other than the notice |

### extension-source-layout

| Scenario | Task | Test |
|---|---|---|
| **The bar has its own file** | | `tests/jefferson.test.ts` |
| Looking for the bar | base | base: every shipped file's exported keys are pinned, and registration is the only contribution surface |
| The bar renders as before | base | base: tests/format.test.ts: A21 the drawing applies the fill it is handed unchanged, and chooses no colour |
| A user places the bar | base | base: configured formats, styles and a width-taking bar render end to end |
| Looking for the timed visual | 3.2 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| A user places the timed visual | 3.3 | tests/configuration.test.ts: A format's `$timed` number |
| A visual's imports | base | base: tests/jefferson.test.ts: A60 a visual and the threshold reader import nothing of this package |
| **Imports between the homes run one way** | | `tests/jefferson.test.ts` |
| An instrument file imports | 3.2 | every instrument, row and variable file imports only what its home allows |
| A row file imports | 3.2 | every instrument, row and variable file imports only what its home allows |
| Who names the instruments | base | base: every shipped file's exported keys are pinned, and registration is the only contribution surface |

## 1. The store's last-change instants and its one pending repaint

The store first, because every later group reads the instants and the repaint it now keeps. The store's
old notice members stay in place until group 3, when the timed piece's path stops reading them; the
suite stays green here because nothing else changes.

- [ ] 1.1 **The instants, one per reading.** Write the failing tests in `tests/session-data-store.test.ts`: **S10a** (`running` at 0, then `done` set in the same `Map` at 60 000; the instant is 60 000, and a sample at 61 000 keeps it), **S10b**, 'One number of a reading changes' (the context token count changes at 5 000 and the window does not), **S10c** (a model selection stamps at 100, and a repeat keeps 100), and **S10d** ('The instant passes': the store still holds a notice past its time, with the instant it arrived at). Boundary cases: a reading present at creation, a pushed reading whose value is unchanged, a pulled reading whose value is unchanged, and a reading the host never supplies. Verify: the four tests fail at the base's absent `instants` member, as S10a–S10d record, and pass once the store stamps.
- [ ] 1.2 **The stamps.** Add one last-change instant per reading keyed by the reading's name (design D11's point 1), stamped at creation, at a push whose value differs, and at the sample that first reads a changed pulled value — compared by value, never by identity, against the store's own copy, with the statuses compared key by key. The sample carries each instant beside `sampledAt`, and a disposed store's sample carries every instant as 0, beside its `sampledAt` `undefined`, because a released store holds no reading (D11 point 1). Boundary cases: none beyond 1.1's. Verify: 1.1's four tests pass; no timer reads anything.
- [ ] 1.3 **The one pending repaint.** Write the failing tests in `tests/session-data-store.test.ts` for `expireAt` and `rendered`: **S11a** (one `expireAt(5_000)` and then `rendered()` arm one callback 5 000 ms out, and firing it requests one repaint), **S11b** (`rendered()` with nothing collected cancels the pending callback), **S11c** (an early fire re-arms for the time left — one callback at 3 000 — and requests nothing) and **S11d** (the earliest of 9 000 and 5 000 decides, so 5 000 does). Add one case for `expireAt` alone: a store created with an injected `now` and a recording `schedule`, `expireAt(5_000)` called and `rendered()` called with the totals unchanged, `turnEnded()` called between `rendered()` and the fire, then `now` advanced to 5 000 and the recorded callback fired — exactly one repaint is requested. That case is 'A sample outside a render keeps the pending repaint', and the file also keeps the pin 'a notice's instant requests exactly one repaint, and the store keeps the notice'. Boundary cases: nothing collected, a collection followed by a release, and an instant already past. Verify: red at the base's absent `expireAt` and `rendered`, as S11a–S11d record; the pinned case's red is the same absent seam.
- [ ] 1.4 **The collection and the commit.** Implement `expireAt` and `rendered` so the store keeps the earliest instant collected since the last commit and commits it once, at the footer's render's end. `sample()` stamps but never commits. Boundary cases: none beyond 1.3's. Verify: 1.3's five tests pass.
- [ ] 1.6 **The variables' instants.** Write the failing test first in `tests/configuration.test.ts`, beside part 1's source-inspection test: 'each of Jefferson's variables counts from the instant of the reading it shows'. The readings' `instants` give D11 point 1's 17 `InstantName`s distinct values, 1 000 to 17 000 in that order, and for each of the 17 variables `lookupWith()(name)` answers known and its `changedAt` returns the instant of the reading D11 point 1 names: `thinking` returns `thinkingLevel`'s, `status` returns `statuses`', `path` returns the later of `cwd` and `home` (with one reading where each is the later), `totalTokens` returns the latest of its four counts (with one reading for each of the four as the latest), and every other variable returns its own name's instant. `lookupWith` is part 1's, so the import is static. Its red is the absent `changedAt`, and a `changedAt` that reads another reading, or a `$totalTokens` that reads one count, fails it. Then add `changedAt?` to `InternalVariable` and to each datum file under `components/variables/`. Boundary cases: a variable whose instant is 0, and a reading the store never supplied, which carries 0. Verify: the case passes.
- [ ] 1.5 **Verify the group.** `pnpm typecheck` and `pnpm test` are green. The suite is unchanged from part 1 except `tests/session-data-store.test.ts`'s new assertions, 1.6's case, and an `instants` member on the nine `Readings` literals (`tests/configuration.test.ts:28`, `:760`; `tests/format.test.ts:18`, `:649`; `tests/instrument.test.ts:17`, `:26`; `tests/row-renderer.test.ts:36`; `tests/session-data-store.test.ts:12`, `:26`). The key-list assertion (`tests/session-data-store.test.ts:172-175`) gains `instants`, and the `unknown` literal (`:26`) gains the 17 zeros. The `deepEqual` assertions at `:177`, `:353` and `:417` stay as written, once `seed`'s instants are the 0s the fake clock stamps at creation. Boundary cases: none.

## 2. A document's own definitions

- [ ] 2.11 **A document's own definitions' failing tests.** Write the failing tests in `tests/configuration.test.ts`: **S3** ('The card's instrument', 'One datum, three instruments'), **S8a** (`llm` with `$model` renders, and `modle` with no format is refused) and **S8b** (a definition does not outlive its read). Add the cases the definitions settle: 'One definition, two rows', where one definition placed by two rows renders twice; 'Both spellings of one definition', where `llm` and `jefferson.custom.llm` in the block reject the document; 'One definition, one configuration', where the block's configuration of a definition reaches every row that places it; 'A custom instrument's thresholds', where `llm` is `$contextPercent $bar(contextPercent)` with a threshold at 90 giving `$contextPercent|error $bar(contextPercent)` and the percentage takes `error`'s foreground from 90; and **S2**, 'A custom instrument naming an unregistered extension's variable', where `llm` is `$taiknr.saved`, its row renders `blank` while taiknr is pending, and `$4.10` once taiknr registers and reports. Its red is the base's placeholder render, since a definition is not an instrument there; the red is restated on a definition rather than measured on a shipped instrument, as the preamble says. Write the two cases a document's own names need too, both in `tests/configuration.test.ts`: 'A bare name the document defines', whose document is `{"instruments": {"llm": {"label": "", "format": "$model"}}, "rows": [[{"instrument": "llm"}]]}` and renders `claude-opus-4`, with the read's `warning` undefined and its `unknownNames` empty, and the helper registry's `instrument("jefferson.custom.llm")` and `instrument("jefferson.default.llm")` undefined; and 'A name the document defines', which repeats that title. This task also keeps part 1's three cases passing in `tests/configuration.test.ts` — 'One datum, three instruments', 'Another provider's variable' and 'An instrument's own variables' — whose proofs are part 1's and are not rewritten here. Boundary cases: a definition whose format names nothing, and a definition whose format names a set variable. Verify: red at the base's absent definition path, as S3, S8a and S8b record; 'One definition, two rows', 'Both spellings of one definition', 'One definition, one configuration' and 'A custom instrument's thresholds' pass at 2.12.
- [ ] 2.12 **The definitions.** Build a document's own definitions before anything resolves, in the read, and let each offer `OFFERED_OPTIONS` directly, part 1's one constant, so a definition writes `thresholds`, `fill` and `formats` exactly when its parsed formats support them. Add the case 'A name a shipped instrument has', where a definition named for a shipped instrument's bare name configures that instrument and defines nothing, and 'A dotted key', where a definition's dotted key is read as a full name. Boundary cases: a definition named as a shipped instrument's name, a definition whose format names nothing, and a definition a row never places. Verify: 2.11's tests pass, and the whole suite is green.

## 3. The timed piece and its one repaint

3.2–3.9 are one span. 3.2 gives `timed` its four-argument signature while the binding's whole-text wrap
(`instrument-binding.ts:452-454`) still calls the three-argument one, until 3.7 deletes it. So from 3.2
the extension does not typecheck and the shipped `notice` renders nothing. The notice's constant, the
gate and the feed's parameter then go together. `pnpm typecheck` and the whole suite are green only from
3.9. 3.2–3.8's Verify each run their own cases by title, and a case that needs a later task names the
task it passes at. 3.9's Verify runs `pnpm typecheck` and the grep readiness/RDY2-11 gives.

- [ ] 3.2 **The two pure functions.** Write the failing test first: **S14** — `expiresAt(1_000, 8)` is `9_000`, `expiresAt(0, 10)` is `10_000`, and `timed` shows the piece one millisecond before the instant and hands out `undefined` at and after it, and when either instant is missing. At the base neither is exported — the red. Then add `expiresAt` and `timed` to `components/visuals/timed.ts`, edit `timed.ts`'s pin row in `tests/jefferson.test.ts` to `["expiresAt", "timed"]`, and migrate `tests/timed.test.ts`'s three-argument `timed` calls to `timed(text, changedAt, seconds, sampledAt)`; the cases 'the timed visual shows its text while the render's instant is before the datum's', 'the timed visual hands out nothing at the instant and after it' and 'a missing instant on either side hides the text' are the three the visual already held. In `tests/jefferson.test.ts` it also keeps part 1's import test, 'every instrument, row and variable file imports only what its home allows', passing, because a visual imports nothing of this package. Also write 'A value that changes restarts the count' in `tests/timed.test.ts`, with three assertions: `timed("Notice: 20k", 0, 10, 13_999)` is `undefined`; `timed("Notice: 20k", 4_000, 10, 13_999)` is `"Notice: 20k"`; and `timed("Notice: 20k", 4_000, 10, 14_000)` is `undefined`. Its red is the third assertion at the base, which reads `4_000` as the instant itself. Boundary cases: seconds 0, seconds 1, and a negative instant. Verify: its cases pass by title, and the file loads.
- [ ] 3.3 **The format's `$timed`, and D20's retirement.** Write the failing tests first, in `tests/format.test.ts`, each asserting its D13 row's sentence verbatim by the row's kind string: **S6a** — `$timed(notice,8)` refused and `$timed(notice, 8)` accepted; `$timed(notice, 1)` and `$timed(notice, 60)` accepted, and `$timed(notice, 0)`, `$timed(notice, 61)` and `$timed(notice, 1.5)` refused ('Seconds outside the bounds'); 'A space before the comma' (`$timed(notice , 8)`), 'A second argument' (`$timed(notice, 8, 2)`), 'A leading zero' (`$timed(notice, 08)`), 'A bare visual' (`$model $timed`), 'No arguments' (`$timed()`) and 'No closing parenthesis' (`$timed(notice, 8`), each asserting the format-language row's sentence; 'A name no variable has' for `$timed(nosuch, 5)`; 'A provider's variable timed' for `$timed(taiknr.savings, 8)`; 'In a notice kind's text' for `formats.miss: "$timed(notice, 8)"`; 'A chain after it' for `$timed(notice, 8)|accent` accepted; and 'A form after it' for `$timed(path, 5)|base` accepted. Add 'No space after the comma' for the refused `$timed(notice,8)` S6a already writes. Then, in `tests/configuration.test.ts`, add 'A custom instrument naming the notice', where `llm` is `$model $timed(notice, 8)` with a notice and both pieces show; 'A format's `$timed` number', where `llm` is `$timed(notice, 8)`, shown 7 999 ms past the notice's instant and hidden at 8 000; and 'A custom instrument words its own notice kinds', where `llm` is `$timed(notice, 8)` with its own `formats` and each kind's text is the one `llm` wrote. At the base `$timed` is the unknown variable `timed` — the red, for every case above. Then add the parse, the timed segment the Exports and signatures section gives, and the resolution's `expiries`. Next retire D20: delete `noticeOutside` and its three call sites in `configuration.ts`, the `notice-outside` row from `tests/registration.test.ts`'s table and its case, and part 1's four cases in `tests/configuration.test.ts` — 'Another instrument naming the notice', "A threshold's own format naming the notice", "A provided instrument's format naming the notice" and 'The notice instrument's own formats' — each by "delete the test '…' (`file:lines`)"; and drop D5's exception so a provider's default format may name Jefferson's bare names, `$notice` included. Finally sweep every `resolveFormat` call to read `.text`: in `tests/format.test.ts`, `tests/row-renderer.test.ts` and `tests/session-data-feed.test.ts`, whose `:492` assertion is the row-renderer's. Boundary cases: 1 and 60 accepted; 0 and 61 refused; a chain and a form after `)`. Verify: its cases pass, and `rg -n "notice-outside|noticeOutside" extensions tests` prints nothing.
- [ ] 3.4 **The hidden piece's edges.** Begin by creating `tests/hidden-edges.ts`, as its File Boundary row states: `within` is readiness/RDY-10's measured worker-thread guard, and `resolveHidden` takes its lookup from `tests/lookup.ts`'s `lookupWith()`. Then write the failing tests, naming each scenario of "A hidden piece takes nothing with it" by its title and its file: 'A hidden piece at the front', 'A hidden piece between two that show', 'The rest of the format and the label stay', 'The label of a format whose only content hid', 'A known empty value keeps the label' (**S6d**, a pin green at the base, which guards CR9-1) and 'A shown piece before its time' go in `tests/format.test.ts`; 'The columns come back' goes in `tests/row-renderer.test.ts`, because it needs a row holding a fill instrument. The label goes only when the content holds a timed piece and every piece of it that is not whitespace is a timed piece that hid this render (D11 (b)); a format naming no variable keeps its label. Then implement D11's two rules in `format.ts`'s resolution: drop the whitespace a hidden piece leaves at the content's start or end, one whitespace run per pass, each pass dropping an index no earlier pass dropped so the passes end within the content's segment count (redgreen-derek.md Gaps 7); return `{ text: "", expiries: [] }` when the content holds a timed piece and every piece of it that is not whitespace is a timed piece that hid; and skip the first `labelCount` segments in both rules. Add `labelCount` to `resolveFormat`'s options: the binding passes 1 when it prepended a label (`instrument-binding.ts:356-359`) and 0 otherwise, and every other call passes it too. Add the two cases readiness/RDY-10 needs: `within(5_000, …, "resolveHidden", f)` for `$timed(notice, 10) $model` and for `$model $timed(notice, 10)`, each asserting the text is `claude-opus-4`. Add the three cases readiness/RDY-11 needs: each places `llm` with no label, a context usage of 43.2%, no notice and width 20 — `$timed(notice, 10) $bar(contextPercent)` renders 20 columns with 8 filled; `$bar(contextPercent) $timed(notice, 10)` renders the same 20 columns; `$contextPercent $timed(notice, 10) $bar(contextPercent)` renders `43.2%`, its two interior spaces, then 5 filled and 8 track. Add 'A timed piece whose variable is unknown', in `tests/format.test.ts`: the label is `LLM:`, the format is `$model $timed(notice, 8)`, and no notice has arrived, so the text is `LLM: claude-opus-4`. The edge trim's red is the base's absent `expiries`. Boundary cases: a piece at the start, a piece at the end, a piece between two shown pieces, and a piece whose text is empty. Verify: the cases pass and `pnpm test` does not hang.
- [ ] 3.5 **The binding's timed piece.** Write the failing test first: a row's instrument whose format names a timed piece renders the piece's text and hides it past its instant, and the helper's `expired` holds `expiresAt(changedAt, 8)` after a render in which the piece shows, and gains nothing after the piece hid. At the base the binding's timed piece is the declaration's — the red. Then hand the resolved text and its `expiries` to the binding and the repaint request to the store's `expireAt`, through the `expireAt` member the `tests/configuration-source.ts` row pins. Add `expireAt` as `instrumentBindings`' third parameter, pass `source.expireAt` at `configuration.ts:637` and `:709`, and pass a recording `expireAt` at every test call 3.3's sweep migrated. `startup.ts` supplies `expireAt` late-bound to the live store's `expireAt`, as it supplies `repaint` (`startup.ts:29-36`). Boundary cases: a piece whose text is empty, and a piece whose instant is missing. Verify: the test passes.
- [ ] 3.6 **The commit's seam.** Create `tests/clock.ts` first, holding `clock()` moved verbatim from `tests/session-data-store.test.ts:109-148`, and edit `tests/session-data-store.test.ts` to import it. Then create `tests/footer-setup.test.ts`, as design's Tests bullet describes it: a store from `createSessionDataStore` with an injected `now` and a recording `schedule`; the rows read through `readConfiguration` with the helper, from a document whose only row places `llm` with `$timed(model, 5)`; and `installFooter` given the store's `sample` and `rendered`. Its assertions are **S13a**–**S13c** and 'A timed piece over a datum other than the notice': one callback 5 000 ms out after one render, one repaint when it fires, and nothing scheduled after the piece hid. 'A timed piece over a datum other than the notice' also asserts that the read's `namesNotice` is false, which passes at 3.9. It writes 1.1's two cases too: 'A value present when the session starts', where the store is created holding `claude-opus-4` at `now` 0 with `$timed(model, 5)` placed, the first render arms one callback 5 000 ms out, and the piece renders nothing once it fires; and 'A pulled value read again unchanged', where `$timed(contextTokens, 5)` has a context reader returning 86 400 tokens on every sample, and a render at 3 000 ms leaves the callback at 5 000, not at 8 000. Its red: there is no `rendered` seam at the base. It also goes red if `footer-setup.ts` never calls `rendered()`, or calls it before `footer.render(width)` returns. Then add `rendered` to `footer-setup.ts`'s options and call it after `footer.render(width)` returns, and have `startup.ts` pass `rendered: () => store.rendered()` to `installFooter` (`startup.ts:156`). Add the case 'a session's timed piece arms one timer from its render and clears it at shutdown' in `tests/jefferson.test.ts`, beside `:362`: before `harness().start()`, `t.mock.method` wraps `globalThis.setTimeout` and `globalThis.clearTimeout`, each recorder recording its arguments and calling the real function; the agent document is `{"instruments": {"llm": {"format": "$timed(model, 5)"}}, "rows": [[{"instrument": "llm"}]]}`; after one `session.lines(80)`, exactly one `setTimeout` has been recorded since the render began, with a delay `d` where `0 < d <= 5000`; and after `session_shutdown`, the handle that call returned has been passed to `clearTimeout`. Boundary cases: a render that collects nothing. Verify: the test passes, and `rendered()` is called only after `footer.render(width)` returns, never in a `finally` (CR8-3).
- [ ] 3.7 **The notice's declarations.** Write the failing test first: `notice`'s declaration carries no `seconds` and its default format is `$timed(notice, 10)`, that declaration's options are `OFFERED_OPTIONS` with no addition, `InstrumentDeclaration` carries no `shownUntil`, and the store's options carry no `noticeSeconds`. At the base all three are members — the red. Add the cases over the `notice` instrument, each with readings in 3.7's shape, with `instants.notice` and no `shownUntil`: 'A document's own visible time', where `notice` is configured `$timed(notice, 3)` and shows at 2 999 ms and hides at 3 000; 'Two instruments hide the notice in one render', where one row places `notice` and another places `llm` as `$timed(notice, 8)`, both showing before 8 000 ms and both rendering nothing at 10 000 in one render; 'A notice format with no timed piece', where `notice` is configured `$notice` and is still shown 10 000 ms past; 'The retired option', where `notice` with `seconds: 8` is rejected with `instrument "notice" carries an option its declaration does not have: "seconds"` (`configuration.ts:452`). The four cases are written in `tests/configuration.test.ts`, and each is red at 3.7's start. Then delete `NOTICE_SECONDS` from `components/instruments/notice.ts` and its `shownUntil` member (`:41`); delete the binding's whole-text `timed()` wrap (`instrument-binding.ts:452-454`), with the `shownUntil` it reads; delete `shownUntil` from `InstrumentDeclaration`; make `Readings.notice` a `readonly notice?: Notice`; delete `Timed` (`session-data-store.ts:20`); drop `noticeSeconds` from the store's options; set the default format; and drop `NOTICE_SECONDS` from `notice.ts`'s pin row. `tests/instrument.test.ts:92`'s notice options become `OFFERED_OPTIONS`, and `shapes`'s entry for `notice` becomes `$timed(notice, 10)`. Then make five more edits this task owns. Migrate 'A8 a bare name and jefferson.default.* name one instrument, with one configuration' (`tests/configuration.test.ts:929-943`): its document's `notice: { seconds: 7 }` becomes `notice: { format: "$timed(notice, 7)" }`, and `:942`'s `noticeSeconds` assertion and the destructured `noticeSeconds` go, because the holder assertion at `:940-941` is its proof. Delete the test 'a notice cell takes the declared seconds, or the declared default of ten' (`tests/configuration.test.ts:1348-1354`). Delete the test 'a seconds value outside the bounds rejects the document and names the option and the value' (`tests/configuration.test.ts:1356-1368`). Delete the test 'a timed declaration shows its text until its instant and nothing after it, label included' (`tests/instrument.test.ts:486-506`). The facts those tests held have homes this task writes: the `$timed(notice, 10)` default is this task's declaration case, a document's own time is 'A document's own visible time', the refusal is 'The retired option', and the 1–60 bound is 3.3's 'Seconds outside the bounds'. Then migrate the fixtures this task owns: `tests/session-data-store.test.ts`'s `shownUntil` and `noticeSeconds` assertions (`:151`, `:164`, `:504-628`), whose still-held-notice behaviour is S10d's, and whose test at `:582` asserts that the newer notice's `instants.notice` is its own arrival's instant; `tests/instrument.test.ts`, rewriting the notice-default case `:508-518` to `$timed(notice, 10)` with an `instants.notice` and a `sampledAt` 4 000 ms and 10 000 ms past it (S6c's recipe), and dropping `shownUntil` from the notice fixtures at `:423-432`, `:451`, `:530` and `:548`, giving each an `instants.notice`; and `tests/format.test.ts:651`, `tests/row-renderer.test.ts` (`:200`, `:228` and `:231`) and `tests/configuration.test.ts:1375`, giving each `Readings` literal an `instants.notice`; the two row-renderer cases that keep their titles here are 'the notice cell's text sits at its alignment' and 'a fill cell gives up the notice's columns and takes them back when its instant passes'. Boundary cases: a document writing `seconds`, and a notice's declaration with no `shownUntil`. Verify: this task's own tests pass.
- [ ] 3.8 **The feed's gate.** Write the failing test first: the feed's last parameter is `namesNotice: boolean`, and its result carries `openNotice`. At the base the parameter is `noticeSeconds` — the red. Then change the parameter, add `openNotice`, move `tests/session-data-feed.test.ts:82`, `:90` and `:331-377` off `noticeSeconds`, and drop `shownUntil: 10_000` from the notices `:346`, `:352`, `:369` and `:371` compare, because the store stamps no shown-until instant from 3.7. Boundary cases: a feed opened with `true`, and one opened with `false`. Verify: this task's own tests pass.
- [ ] 3.9 **The read's gate and its two late binds.** Write the failing tests first, in `tests/configuration.test.ts` and `tests/jefferson.test.ts`. In `tests/jefferson.test.ts`, the end-to-end case beside `:362` is titled 'A custom instrument names the notice' (readiness/RDY-15): the agent document is `{"instruments": {"llm": {"format": "$timed(notice, 8)"}}, "rows": [[{"instrument": "llm"}]]}`; the session takes the seven subscriptions `:367-370` lists, and after the same `message_end` `:375-379` dispatches the row shows `Cache miss: 20k tokens re-billed (~$0.10)`; the test dispatches `session_shutdown`, as `:384` does. At the base `llm` is unknown, so only the four subscriptions `:387-394` lists are taken — the red. "A threshold's own format names the notice" is the second case there, written beside `:387`: the agent document is `{"instruments": {"context": {"format": "$contextPercent $bar(contextPercent)", "thresholds": [{"activeAt": 70, "format": "$timed(notice, 8) $bar(contextPercent)"}]}}, "rows": [[{"instrument": "context"}]]}`; after `harness().start()`, the subscriptions are the seven `:367-370` lists, and the test then dispatches `session_shutdown`. 'a provided instrument that registers after the session starts opens the notice path, and its row shows the notice' is the third (readiness/RDY4-8): the agent document is `{"instruments": {"taiknr.savings": {"format": "$timed(notice, 8)"}}, "rows": [[{"instrument": "taiknr.savings"}]]}`; after `pi.start()` the test posts `{ extension: "taiknr", variables: { saved: { text: () => "saved" } }, instruments: [{ name: "savings", defaultFormat: "$taiknr.saved" }] }` on `pi.events`; it sets `session.host.entries` and dispatches the `message_end` of `:371-380`; and it asserts the row's stripped line includes `Cache miss: 20k tokens re-billed (~$0.10)` before it dispatches `session_shutdown`. Its red at the base is the gate, which keys on the instrument named `notice`, so `message_end` has no handler and `pi.dispatch` fails its `assert.ok`. In `tests/configuration.test.ts` the cases are configuration-level: 'A custom instrument alone hides the notice', where the document defines `llm` as `$timed(notice, 8)` and places it, and places no `notice`, the read's `namesNotice` is true, at a `sampledAt` 4 000 ms past `instants.notice` the row shows the notice and the helper's `expired` gains the instant 8 000 ms past, and at 8 000 ms past the row renders `""` and `expired` gains nothing; 'An unplaced instrument binds later' (readiness/RDY-9), where `taiknr.savings` is configured `$timed(notice, 8)`, no row places it, and the helper registry accepts `taiknr` after the read — the read's `namesNotice` is false and the helper's `noticeNamed` count is 0, and with a row placing it the count is 1; 'A held instrument binds later', where `llm` is `$timed(notice, 10) $taiknr.savings`, taiknr registers after the read, and the helper's `noticeNamed` count is 1; 'A held instrument that never binds', where `llm` is `$timed(notice, 8) $taiknr.saved`, it is placed, taiknr never registers, the read's `namesNotice` is false and the count stays 0; and 'A document the configuration rejects', which is the test 'no notice cell, the default row and a rejected document each take no visible time' migrated to `namesNotice` assertions (`tests/configuration.test.ts:1420-1432`). Then compute `namesNotice` from the parsed formats, call `noticeNamed` on a late bind, and have `startup.ts` supply `noticeNamed` late-bound to the live feed's `openNotice` (D10), as it supplies `repaint` and `expireAt`. Delete `noticeGate` from `ConfigurationSource`, from `startup.ts:136` and from `tests/configuration-source.ts` (`:32`, with its import at `:12`), delete `NOTICE_GATE` from `shipped.ts` and its pin row, delete `noticeSeconds` from `Configuration` and from `startup.ts:141` and `:144`, and delete the read's `seconds` branch (`configuration.ts:460-465`, `:499`) and `declaredSeconds` (`:246`, `:399-400`, `:501`, `:636`) with `noticeSeconds` (`:649-651`). Verify: the cases pass; the design's Tests bullet for `tests/configuration.test.ts` — the notice hook fires only for a placed instrument — passes as written, which 'An unplaced instrument binds later' is; `pnpm typecheck` is clean; and `rg -n "shownUntil|noticeSeconds|NOTICE_SECONDS|NOTICE_GATE|noticeGate|Timed<\|declaredSeconds\|seconds must be" extensions tests` prints nothing.
- [ ] 3.10 **Verify the group.** `pnpm typecheck` and `pnpm test` are green, including the new `tests/footer-setup.test.ts`. Boundary cases: none.

## 4. A refused definition's text

- [ ] 4.6 **A refused definition's text.** Write the failing tests first, in `tests/configuration.test.ts`: 'A definition refused for a provider's fault', a definition `llm` whose format names `$taiknr.nosuch` with `taiknr` registered joins `reading.refused` and renders `blank`, with one `unknown-provider-name` record naming `llm`; and, in `tests/registration.test.ts`, 'A then getter that throws in a custom instrument', where a definition `llm` names `$taiknr.saved` and taiknr's resolver returns an object whose `then` getter throws, so `llm` renders nothing, every other row renders, one fault names taiknr, and pi keeps running. At the base a definition's text is not refused and the boundary wraps by name — the red. Then make a definition's text answer the check's refusal, and read it as `blank`; the boundary follows the definition's `namespaces` as part 2 inherits it from part 1. Boundary cases: a definition whose format names nothing, and one whose format names a known name. Verify: both tests pass, and the whole suite is green.

## 6. The finished change's verification

- [ ] 6.1 **The suite's two runs.** Run `pnpm typecheck` and `pnpm test` twice on the finished change. Verify: both runs are green and the counts match.
- [ ] 6.2 **The proof map's walk.** Walk the Scenario proof map row by row, and run its check script from the repository root. Verify: the script prints nothing and exits 0, and every Test cell's title is a `test(...)` title in the row's file (its own path prefix, else its requirement's) that passes in 6.1's run; a miss fails this task, which never writes a proof.
- [ ] 6.3 **The change's own validation.** Run `openspec validate custom-instruments --strict` and `openspec validate --specs --strict`. Verify: both commands exit 0, and no "Archive would refuse this delta" line appears for the five blocks written over part 1's text.
- [ ] 6.4 **The export pin's final run.** Run the export pin's own test. Verify: it passes and its rows match the Exports and signatures section.

## 7. Joel's own observation

This group changes no code. Its task is Joel's, and the writer of this file never ticks it.

- [ ] 7.1 **Joel's observation.** Joel runs the finished change in his own pi, sets `notice`'s `"seconds": 8` to `"format": "$timed(notice, 8)"`, builds `llm` as the card's format, and reports what he sees. The writer of this file records his words verbatim and ticks this task only on his report. Boundary cases: none.
