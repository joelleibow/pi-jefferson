# Instruments

An instrument draws one piece of the footer from the pi session's data. A row lists the instruments it shows, and [Configuration](configuration.md) says how to write a row.

Jefferson ships these instruments:

| Instrument | Default label | Default format |
| --- | --- | --- |
| `blank` | None | `Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor` |
| `spacer` | None | Empty |
| `model` | `Model:` | `$provider/$model` |
| `thinking` | `Thinking:` | `$thinking\|capitalize` |
| `path` | `Path:` | `$path` |
| `context` | `Context:` | `$contextPercent/$contextWindow` |
| `tokens` | `Tokens:` | `$totalTokens` |
| `cost` | `Cost:` | `$cost` |
| `branch` | `Branch:` | `$branch` |
| `session` | `Session:` | `$sessionName` |
| `status` | `Status:` | `$status` |
| `notice` | `Notice:` | `$timed(notice, 10)` |

`blank` is the placeholder. Its text is the fixed lorem ipsum above, and the default row holds ten of them.

`spacer` is empty space. It draws nothing and takes the columns its row leaves, so a `spacer` between two instruments pushes the second one to the row's right edge. Use it where you want a gap, and leave `blank` as the placeholder: an instrument name Jefferson cannot find renders as `blank`, so its lorem ipsum shows you the mistake.

Each of these is registered as `jefferson.default.<name>`, and a bare name such as `"model"` means that instrument. [Configuration](configuration.md#names) has the naming rule.

[Formats](formats.md) explains the format language. `notice` has its own page, [Notices](notices.md).

## The shared variables

A variable is shared: any instrument's format may name any of them, and no instrument owns one ([Formats](formats.md#variables) says how a name is written). Jefferson provides these.

| Variable | Shows | Carries a number |
| --- | --- | --- |
| `$provider` | `anthropic` | No |
| `$model` | `claude-opus-4` | No |
| `$thinking` | `high` | No |
| `$contextTokens` | `86.4k` | Yes |
| `$contextWindow` | `200k` | Yes |
| `$contextPercent` | `43.2%` | Yes |
| `$compactionLimit` | `184k` | Yes |
| `$compactions` | `2` | Yes |
| `$totalMessages` | `29` | Yes |
| `$userMessages` | `7` | Yes |
| `$assistantMessages` | `9` | Yes |
| `$toolCalls` | `13` | Yes |
| `$toolResults` | `13` | Yes |
| `$inputTokens` | `12.4k` | Yes |
| `$outputTokens` | `3.1k` | Yes |
| `$cacheReadTokens` | `86.4k` | Yes |
| `$cacheWriteTokens` | `5.2k` | Yes |
| `$totalTokens` | `107k` | Yes |
| `$turnInputTokens` | `412` | Yes |
| `$turnOutputTokens` | `1206` | Yes |
| `$turnCacheReadTokens` | `18.2k` | Yes |
| `$turnCacheWriteTokens` | `1.9k` | Yes |
| `$turnTotalTokens` | `21.7k` | Yes |
| `$promptTokens` | `104k` | Yes |
| `$cachedPercent` | `83.1%` | Yes |
| `$uncachedTokens` | `17.6k` | Yes |
| `$cost` | `$0.412` | Yes |
| `$rebilledCost` | `$0.038` | Yes |
| `$rebilledTokens` | `32.1k` | Yes |
| `$cacheMisses` | `3` | Yes |
| `$sessionName` | `demo` | No |
| `$path` | `pi-jefferson` | No |
| `$branch` | `main` | No |
| `$status` | `running` | No |
| `$notice` | `Cache miss: 20k tokens re-billed ($0.04)` | No |

`Shows` holds one example of the text a variable writes, from one session. The value is whatever the session holds when the footer renders, so a name shows a different count, path or cost in yours.

The five turn variables count the latest assistant response alone, never usage a tool reports, and they keep showing that response until a later one replaces it ([ADR 0031](adr/0031-what-a-turn-figure-counts.md)). The session totals count both, so on a turn that starts subagents they climb and the turn figure does not.

A variable that carries a number is what a bar or [calculation](formats.md#calculations) reads and what a [number modifier](formats.md#number-modifiers) formats; the rest show text alone ([The bar](formats.md#the-bar)). `$thinking` and `$notice` own a foreground colour, `$path` has three forms, and `$notice` is composed. An extension provides its own variables under its name, `$taiknr.saved` for taiknr's `saved`, and its documentation lists them.

`$inputTokens` and `$promptTokens` are two figures, not two spellings of one. `$inputTokens` is the provider's input count on its own, as it has always read. `$promptTokens` is pi's Input, which adds the tokens the cache read and the tokens it wrote. `$cachedPercent` has no value while `$promptTokens` is 0, so a format that names it alone renders nothing before the session's first response. The five message counts and the three re-billed figures are the numbers pi's `/session` report shows, by pi's own rules: `$cacheMisses` counts every miss pi counts, so it can exceed the cache-miss notices you saw, as pi's report and pi's transcript already differ that way.

`$compactionLimit` is the context window pi reports minus the reserve pi resolves for the selected model. It carries the unrounded number, so `$calc(contextTokens / compactionLimit * 100)` measures context use against the point where automatic compaction starts; put the same expression in `$bar(...)` to draw that share. `$compactions` counts the compactions on the current branch rather than the whole session across branches, and reads `0` when there are none.

The limit has no value when pi reports no context usage, automatic compaction is off, or pi refuses a compaction setting. An instrument naming it then renders nothing, label included, while its neighbours still render. The limit never renders `?` or falls back to the window. When automatic compaction is off or pi refuses a setting, keep an instrument that names `$contextWindow` beside it so a context reading remains. With no context usage the window and the other context variables have no value either, but `$compactions` still reads.

pi does not clamp the reserve to the window. A reserve at or above the window leaves a zero or negative limit, so pi's compaction check passes every time; the limit shows why, and a ratio against it means nothing there. At zero the ratio renders `?` and a bar draws an empty track. A negative limit gives a negative ratio and an empty bar. Immediately after a compaction, pi has no token estimate until the next response: the limit still renders, the ratio reads `?`, and a bar of it draws an empty track with its label.

A `/tree` move can change `$compactions`. `$timed(compactions, 8)` shows the count for eight seconds when the count changes, including at the session's first render and after a branch move. A `/tree` move that leaves the count equal does not restart the piece.

`/jefferson` is the live reference: it opens over the transcript on **Variables** (`v`), with Jefferson's own tab first and then a tab for each extension that provides variables, showing every variable a format may name, the text each one shows now, the number behind it and a one-line meaning. A variable's meaning is drawn in that `meaning` column rather than restated here, so a name a format writes has one description and it is the one the overlay shows.

From the menu bar, press `i` for **Instruments** (tabs for Jefferson's shipped instruments, `Configuration` for instruments your file defines, and each extension that provides instruments, with each instrument's row name, whether and where it sits in your footer, default label and default format), `r` for **Rows** (one page showing your live footer picture row by row, pointing from the picked instrument to a detail card with its origin or reason for rendering `blank`, its row and side, why it draws nothing when past a row's tenth or squeezed, and its format in force, with the configuration file state beneath the card), or `m` for **Modifiers** (one page listing modifiers, a calculation, the running theme's foreground colours and visuals with live examples and one-line meanings; see [Formats](formats.md#modifiers)).

An earlier release gave these names to the instrument that showed them, and nine of them have new spellings. [Upgrading from an earlier release](formats.md#upgrading-from-an-earlier-release) has the table.

## Options

Every instrument takes three options, set in the `instruments` block ([Configuration](configuration.md#the-instruments-block)):

| Option | Value |
| --- | --- |
| `format` | The text the instrument renders. See [Formats](formats.md). |
| `label` | Text in front of the format. See [The label](#the-label). |
| `style` | Colours and attributes for the whole text. See [Formats](formats.md#styles). |

Five more options depend on what the instrument's formats name. Any instrument's format may write `$bar(...)`, name a composed variable or name a flag, so any instrument may take them:

| Option | Value | The instrument takes it when |
| --- | --- | --- |
| `thresholds` | Where the bar changes, and what each state sets | a format of it draws a bar |
| `fill` | What the bar's filled part looks like | a format of it draws a bar |
| `formats` | One text for each kind of a composed variable | its formats name a composed variable, as `notice`'s do |
| `active` | The text while the flag reports true | its formats name a flag |
| `inactive` | The text while the flag reports false | its formats name a flag |

`active` and `inactive` replace the instrument's whole text while they apply, and a flag that has reported nothing renders `format`. A flag is a variable whose field its extension declares `boolean`, so none of Jefferson's own variables is one; one of Jefferson's instruments takes the two keys once a format written for it names an extension's flag, since no default format does. [Configuration](configuration.md#active-and-inactive) has an example and the faults.

`notice`'s visible time is in its default format, `$timed(notice, 10)`: it takes no `seconds` option ([The timed piece](formats.md#the-timed-piece)).

`context` draws a bar by default, so `thresholds` and `fill` apply to it out of the box ([Configuration](configuration.md#thresholds-and-the-fill) says what they do). An instrument whose formats draw no bar takes neither, and writing one is refused. An instrument from another extension takes these when its extension offers them ([Provide instruments from your extension](extension-authors.md#options)).

Jefferson refuses a setting it cannot use, such as an option the instrument does not take. For one of Jefferson's instruments, a refused setting rejects the whole configuration file ([Configuration](configuration.md#what-a-rejected-configuration-file-renders)), unless its check turns on another extension's variable: then that instrument alone is refused ([Configuration](configuration.md#active-and-inactive) states the channel). For an instrument from another extension, it refuses that instrument alone ([Configuration](configuration.md#an-extensions-instrument)).

## The label

`label` is literal text in front of the format, whether you configure the format or keep the default. Every instrument Jefferson ships except `blank` and `spacer` has a default label, so `model` reads `Model: anthropic/claude-opus-4`; an instrument you define has none unless you write one ([Instruments you define](#instruments-you-define)).

```json
{
  "rows": [[{ "instrument": "thinking" }]],
  "instruments": { "thinking": { "label": "🤔" } }
}
```

That renders `🤔 High`.

`$` means nothing in a label, and `$label` is not a variable, so a format that names `$label` is refused. Jefferson turns each control character in a label into a space, then trims the whitespace from both ends. A label that is not a string is refused.

Jefferson puts one space between a label and its format, so you never write it. The space takes the label's style, counts toward the instrument's width, and comes out of what `$bar(...)` has left.

A label that is empty after the trim, `label: ""` included, shows no label and no space. A format that is empty or only whitespace leaves the label alone, with no space after it.

A configured label replaces the default, so `label: ""` removes it.

[Formats](formats.md#variables) says when an instrument renders nothing, label included. With `"format": ""` the instrument shows its label alone.

## Instruments you define

A configuration file can define instruments of its own, built from the shared variables and the visuals. Write one as a bare key in the `instruments` block, and give it a `format`:

```json
{
  "rows": [[{ "instrument": "llm" }]],
  "instruments": {
    "llm": { "format": "$model via|dim $provider 🤔 $thinking|capitalize" }
  }
}
```

That renders `claude-opus-4 via anthropic 🤔 High`: `via` dim, and the thinking level capitalized and in pi's colour for the level, all in the one instrument.

A definition takes the options every instrument takes, and `thresholds`, `fill`, `formats`, `active` and `inactive` when its formats name a bar, a composed variable or a flag. Its full name is `jefferson.custom.<name>`, so a row may place either spelling, and it carries no default label. It is read with the configuration file and gone with it, so the next file that does not define `llm` has no instrument by that name. [Configuration](configuration.md#instruments-you-define) has the rules and the faults.

## Instruments from other extensions

Another extension can add instruments to the footer. Place one by its full name, such as `taiknr.savings`. Configure it in the `instruments` block as you configure Jefferson's own: `format`, `label` and `style`, plus `formats`, `thresholds`, `fill`, `active` and `inactive` when its extension offers them. Its default format, default label and the variables it declares come from that extension's documentation; its variables are named `$<extension>.<name>`, and any instrument may name them.

[Provide instruments from your extension](extension-authors.md) describes what the extension writes.
