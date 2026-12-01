# Configuration

Jefferson reads one configuration file: `pi-jefferson.json` in pi's agent directory, or `.pi/pi-jefferson.json` in a trusted project. When a trusted project has its own file, Jefferson reads that file alone and ignores the agent's. It never merges the two.

With no configuration file, the footer renders the default row: ten `blank` instruments.

## The configuration file

The configuration file is a JSON object with four keys:

| Key | Value |
| --- | --- |
| `rows` | A list of rows. When it is absent or empty, the footer renders the default row. |
| `instruments` | An object that configures instruments by name. See [The instruments block](#the-instruments-block). |
| `rowGap` | A whole number from 0 to 3: the empty lines between rows. The default is 1. |
| `locale` | Optional. A language tag such as `en-US`, which decides how a number modifier writes a number. See [The locale](#the-locale). |

Jefferson ignores a key it does not know, and it gives no warning. So a misspelt `rowgap` leaves the default gap, and a misspelt `locales` leaves numbers to the machine.

## Rows

`rows` lists the rows in the order they render. Each row is one line of the footer.

A row is a list of instruments. Each instrument in the list is an object with one required key, `instrument`, and one optional key, `align`:

```json
{
  "rows": [
    [
      { "instrument": "model" },
      { "instrument": "context", "align": "right" }
    ],
    [
      { "instrument": "path" }
    ]
  ]
}
```

| Key | Value |
| --- | --- |
| `instrument` | Required. The instrument's name, a non-empty string. |
| `align` | Optional. `left`, `right` or `center`, and `left` when absent. `left` puts the spare space after the text, `right` puts it before, and `center` splits it. |

Any other key is a fault.

Jefferson renders the first ten instruments in a row and drops the rest. It still checks every one, so a fault after the tenth rejects the configuration file, and an unknown name after the tenth still warns.

An empty row rejects the configuration file.

### Names

Every instrument has a full name.

- A name with no dot is one of Jefferson's own, or an instrument this file defines ([Instruments you define](#instruments-you-define)). `"model"` means `jefferson.default.model`, so the two spellings name one instrument, take one configuration and render the same text.
- An instrument from another extension has a name with a dot, such as `taiknr.savings`. Write that full name. It may hold more than one dot.
- Every name that starts with `jefferson.` belongs to Jefferson.

### A name no instrument answers to

A name no instrument answers to does not reject the configuration file. That instrument renders as `blank`, so one typo does not take the footer down.

Jefferson warns about the name once startup completes. It waits because another extension may register the name during startup, and a name registered by then renders with no warning. A name that registers after the warning renders from the next render on, and the warning stays in the transcript.

The warning places the name by its row:

```
pi-jefferson: <path> row 3: "taiknr.savings" is not a known instrument
```

One warning lists every row and name, in row order, joined with `; `. A name written twice in one row is listed once for that row.

## How a row fills the width

By default an instrument takes the columns its text needs, so its neighbours sit against it.

An instrument that fills takes the columns the row leaves instead. `blank` and `spacer` fill, and so does an instrument whose format in force draws a bar, which is the format the threshold in force and the flag's latest report pick. A threshold that adds or drops the bar therefore starts or ends the fill at its own number, and the row reflows there ([Thresholds and the fill](#thresholds-and-the-fill)). An instrument from another extension may also fill. Instruments that fill share the spare columns, and the earliest takes any odd one.

When no instrument fills, the spare columns go to the last left-aligned instrument that has text. If no left-aligned instrument has text, they go to the first instrument that has text, or else to the first instrument, even when it has no text. An instrument with no text, because its data is unknown, takes no columns.

Two neighbours that both have text get one column between them. That column gives way before any text does when the row is too narrow. There is no such column beside an instrument that fills, or where the spare columns land.

`align` places the spare columns an instrument receives, so it changes nothing in an instrument that receives none.

## The gap between rows

`rowGap` sets the number of empty lines between each pair of rows. No empty line sits above row one. The value is a whole number from 0 to 3, and the default is 1.

```json
{ "rowGap": 0, "rows": [[{ "instrument": "model" }], [{ "instrument": "path" }]] }
```

With `rowGap: 0` the rows render with no empty line between them.

## The locale

A number a format writes with a [number modifier](formats.md#number-modifiers) follows the machine's own locale, which the platform resolves from the environment pi started with. A top-level `locale` replaces it for every number in the footer:

```json
{
  "locale": "de-DE",
  "rows": [[{ "instrument": "tokens" }]],
  "instruments": { "tokens": { "format": "$totalTokens|group" } }
}
```

That reads `117.986` for a session of 117986 tokens, whatever the machine's locale is.

The value is a language tag the platform can answer numbers in, and it is used in its canonical form, so `en-us` is accepted and reads as `en-US` does. A value it cannot answer rejects the configuration file: `en_US.UTF-8`, `xx`, `""` and `5` each reject it rather than fall back to the machine in silence, with the fault `locale must be a language tag such as "en-US": "en_US.UTF-8"`.

A trusted project's configuration file replaces the agent's whole, so a project's `locale` replaces the agent's.

Jefferson reads no locale variable of the environment itself. `LC_NUMERIC` reaches nothing, because the platform reads none of it, and no value Jefferson does read is ever passed back to the platform: a machine whose own locale cannot be written as a tag still renders numbers, in the locale that machine resolves.

The key is read before any instrument binds, so a document wrong in both `rowGap` and `locale` is rejected for `rowGap`.

## The instruments block

`instruments` configures an instrument once, by name, wherever a row names it. Each value is an object of that instrument's options, which [Instruments](instruments.md#options) lists:

```json
{
  "rows": [[{ "instrument": "model" }]],
  "instruments": {
    "model": {
      "format": "🧠: $model from $provider",
      "style": { "fg": "accent", "bold": true }
    }
  }
}
```

The block follows the same naming rule as a row. Configure an instrument under one spelling only: once that instrument has registered, a block that configures both `"model"` and `"jefferson.default.model"` rejects the configuration file, and the warning quotes both keys as you wrote them.

A key with a dot for an instrument that never registers draws no warning, whatever it holds. Jefferson checks it only when that instrument registers. A key with no dot that is no shipped instrument's name is not a setting at all: it defines an instrument ([Instruments you define](#instruments-you-define)).

An instrument the block does not configure renders its defaults.

### Instruments you define

A bare key that is no shipped instrument's name defines an instrument. Its value must write a `format`, and that format is what the instrument renders:

```json
{
  "rows": [[{ "instrument": "llm" }]],
  "instruments": {
    "llm": { "format": "$model via|dim $provider 🤔 $thinking|capitalize" }
  }
}
```

That renders `claude-opus-4 via anthropic 🤔 High`, with `via` dim and the thinking level in pi's colour. The format may name any shared variable and write a bar or a timed piece ([Instruments](instruments.md#instruments-you-define)).

Its full name is `jefferson.custom.<name>`, and a row may place either spelling: `"llm"` and `"jefferson.custom.llm"` are one instrument, so they render the same text and take one configuration, and configuring both in the block rejects the configuration file.

A definition takes `format`, `label` and `style`, and `thresholds`, `fill`, `formats`, `active` and `inactive` when its formats draw a bar, name a composed variable or name a flag, exactly as Jefferson's own do ([Instruments](instruments.md#options)). It carries no default label. It is read with the configuration file and gone with it: nothing of it survives the read, and a later file that does not define the name has no instrument by it.

A key that names an instrument Jefferson ships configures that instrument and defines nothing. A name you define today may ship later, and then the shipped instrument wins: the key configures it, with its own defaults ([ADR 0026](adr/0026-a-document-defines-the-instruments-its-rows-place.md)).

Three faults reject the whole configuration file: a definition that is not an object, a `format` that is not a string, and a definition that writes no `format`, whose warning reads `instrument "llm" writes no format, and Jefferson ships no instrument by that name`. A fault that depends on another extension's registration refuses that definition alone, and its rows render `blank` ([An extension's instrument](#an-extensions-instrument)).

### Thresholds and the fill

`fill` and `thresholds` belong to a bar rather than to an instrument: any instrument whose formats draw one takes them, because any format may write `$bar(name)` ([The bar](formats.md#the-bar)). `context` draws a bar by default, so both apply to it out of the box. An instrument from another extension takes them when its extension offers them ([Provide instruments from your extension](extension-authors.md#thresholds-and-fill)).

`fill` styles the bar's filled part and nothing else. It takes `style`'s shape, so it carries `fg`, `bg` and the six boolean attributes. `style` still covers the whole instrument, `fill` overrides the keys it names on the filled part, and the unfilled track takes `style` plus `dim` whatever the fill says.

```json
{
  "rows": [[{ "instrument": "context" }]],
  "instruments": {
    "context": { "format": "$contextPercent $bar(contextPercent)", "fill": { "fg": "accent" } }
  }
}
```

`thresholds` is a list. Each threshold carries an integer `activeAt` and any option the instrument takes, `thresholds` excepted, so a threshold can set a `format`, a `label`, a `style`, a `fill`, one kind of a composed `formats`, or `active` and `inactive`. The threshold with the highest `activeAt` at or below the bar's reading sets the instrument's state for that render, and the top-level settings apply when none does.

```json
{
  "rows": [[{ "instrument": "context" }]],
  "instruments": {
    "context": {
      "format": "$contextPercent $bar(contextPercent)",
      "thresholds": [
        { "activeAt": 50, "fill": { "fg": "accent" } },
        { "activeAt": 80, "label": "Tight:", "format": "$contextPercent/$contextWindow $bar(contextPercent)", "fill": { "fg": "error" } }
      ]
    }
  }
}
```

A threshold applies at its own percentage, so the threshold at 50 applies at exactly 50% and above. The percentage compared is the number the bar's variable carries, not the rounded text `$contextPercent` prints, so a reading of 69.99 does not reach a threshold at 70 although the text shows `70.0%`. A bar whose usage the host has not reported counts as 0, so a threshold at 0 applies while nothing is known.

A threshold depends on the top level and on no other threshold. A key it leaves out comes from the top-level settings, or else from the instrument's default. `style`, `fill` and `formats` layer key by key, a `formats` kind included, so a threshold that sets one kind keeps the top level's others; `format`, `label`, `active` and `inactive` replace whole.

The state decides how the instrument is sized, so a threshold whose format adds or drops the bar reflows the row at that percentage. A threshold's `format`, `active` and `inactive` and its `label` reach their own text and their own gap, and a threshold that changes a composed `formats` changes that kind's text alone.

With no `thresholds` written, two defaults colour the filled part: the theme's `warning` from 70% and its `error` from 90%. They are thresholds like any other, so they layer on your top-level `fill` and change no other key, and they reach every instrument that draws a bar, wherever it comes from. A list of your own replaces them whole, and `"thresholds": []` sets none, so nothing colours the fill at any percentage.

At most four thresholds decide the state. More than four load with one warning, and the four lowest `activeAt` values apply:

```
pi-jefferson: instrument "context" defines 5 thresholds, more than the maximum of 4; those beyond the 4 lowest are ignored
```

A threshold above 100 applies at no percentage, and it drops without a warning. Every threshold is checked, honoured or not, so one written past the fourth, or above 100, rejects the file when it is malformed.

`activeAt` must be a whole number at or above 0, and two thresholds must not share one. A malformed threshold rejects the configuration file, and so do a `thresholds` value that is not a list, a threshold that is not an object, and a key inside a threshold that the instrument does not take.

`format`, `label` and `style` are the options every instrument takes. An instrument none of whose formats draws a bar takes neither `fill` nor `thresholds`, and one whose formats name no flag takes neither `active` nor `inactive`, so such a key is refused: the configuration file is rejected for one of Jefferson's instruments, and that instrument alone is refused for an extension's.

A flag is another extension's variable, so a refusal of `active` or `inactive` takes the channel every check on a named variable takes. For one of Jefferson's instruments whose formats name no extension's variable, the configuration file is rejected; where they name one, that instrument alone is refused, its rows render `blank`, and one warning names it and the key, or the second flag.

### Active and inactive

`active` and `inactive` are formats for an instrument whose formats name a flag: a variable whose field its extension declares `boolean`. The most recent value the provider reported picks which of them renders — `active` while it is true, `inactive` while it is false — and the instrument renders its `format` until the provider reports a value.

taiknr declares `recallRunning` boolean and words it `deciding` and `idle`. You write your own words instead:

```json
{
  "rows": [[{ "instrument": "recallState" }]],
  "instruments": {
    "recallState": {
      "label": "Recall:",
      "format": "$taiknr.recallRunning",
      "active": "on call",
      "inactive": "at rest"
    }
  }
}
```

That reads `Recall: on call` while recall runs and `Recall: at rest` while it does not, and nothing, label included, before taiknr's first report, because its `format` names only the flag. No provider changes for this, and any extension's boolean field works the same way.

Each key is a format string, read by every rule a `format` is read by: modifiers and colours, `$bar(name)`, `$timed(name, seconds)`, and the trimming ([Formats](formats.md#the-formats-a-flag-picks)).

Either key alone is enough. Write only `active`, and the instrument renders `format` while the flag is false; the document loads, and no warning names the key you left out.

The format the flag picks is the instrument's whole text: no part of `format` renders beside it, so anything you want in both states is written in both, or kept in `format` for a state whose key you do not write. `label` and `style` cover it as they cover `format`. A threshold may set either key, and one it leaves out comes from the top level.

An instrument answers to one flag. A key written for an instrument whose formats name no flag is refused, and so is a key beside two boolean variables its formats name; the warning names the instrument and the key, or the second flag.

### An extension's instrument

Jefferson checks the settings of an instrument from another extension once it has both the configuration file and that instrument's registration, whichever arrives second. A fault refuses that instrument alone: it renders as `blank` wherever a row names it, and one warning names it and the fault. The rest of the configuration file renders as configured.

Jefferson reports the first fault it finds, once per session, after startup completes. The warnings are:

| What you wrote | The warning |
| --- | --- |
| A value that is not an object | `pi-jefferson: "taiknr.savings" is configured with a value that is not an object; it renders blank` |
| A format that is not a string | `pi-jefferson: "taiknr.savings" is configured with a format that is not a string; it renders blank` |
| A label that is not a string | `pi-jefferson: "taiknr.savings" is configured with a label that is not a string; it renders blank` |
| An option the instrument does not take | `pi-jefferson: "taiknr.savings" is configured with "width", which the instrument does not declare; it renders blank` |
| A format naming a variable the extension does not provide | `pi-jefferson: "taiknr.savings"'s format names $spent, which taiknr does not provide; it renders blank` |
| A format naming two composed variables | `pi-jefferson: "taiknr.savings" names two composed variables: $notice` |
| `thresholds` or `fill` where no format draws a bar | `pi-jefferson: "taiknr.savings"'s thresholds need a bar; it renders blank` |
| Two different variables named by bars | `pi-jefferson: "taiknr.savings" draws two bars: $bar(total)` |
| An `active` or `inactive` that is not a string | `pi-jefferson: "taiknr.savings" is configured with an active format that is not a string; it renders blank` |
| An `active` or `inactive` format Jefferson cannot use | `pi-jefferson: "taiknr.savings"'s active format names a variable Jefferson does not provide: "$recallIds"; it renders blank` |
| `active` or `inactive` where no format names a flag | `pi-jefferson: "taiknr.savings"'s active needs a flag, and no variable its formats name is one; it renders blank` |
| Two flags named in one instrument that writes a key | `pi-jefferson: "taiknr.savings" names two flags: $taiknr.archiving` |
| Any other format Jefferson cannot use | `pi-jefferson: "taiknr.savings"'s format names neither a modifier Jefferson implements nor a foreground colour of the theme: "\|acccent"; it renders blank` |
| A style Jefferson cannot use | `pi-jefferson: "taiknr.savings" is configured with a style Jefferson cannot use; it renders blank` |
| A fill Jefferson cannot use | `pi-jefferson: "taiknr.savings" is configured with a fill Jefferson cannot use; it renders blank` |
| `thresholds` that is not a list | `pi-jefferson: "taiknr.savings" is configured with thresholds that is not a list; it renders blank` |
| A threshold that is not an object | `pi-jefferson: "taiknr.savings", thresholds 2: is not an object; it renders blank` |
| An `activeAt` that is missing, not whole or negative | `pi-jefferson: "taiknr.savings", thresholds 1: has an activeAt that is not a whole number at or above 0; it renders blank` |
| Two thresholds at one number | `pi-jefferson: "taiknr.savings", thresholds 3: repeats the threshold at 70; it renders blank` |
| A key inside a threshold that the instrument does not take | `pi-jefferson: "taiknr.savings", thresholds 1: is configured with "width", which the instrument does not declare; it renders blank` |
| `formats` that is not an object | `pi-jefferson: "taiknr.savings" is configured with formats that is not an object; it renders blank` |
| `formats` on an instrument whose written format names no composed variable | `pi-jefferson: "taiknr.savings"'s formats need a composed variable; it renders blank` |
| A kind the composed variable does not have | `pi-jefferson: "taiknr.savings"'s formats names a kind $state does not carry: "sleepy"; it renders blank` |
| A kind whose text is not a string | `pi-jefferson: "taiknr.savings" is configured with a formats kind "busy" whose format is not a string; it renders blank` |
| A kind whose text Jefferson cannot parse | `pi-jefferson: "taiknr.savings"'s formats.busy names a value its composed variable does not carry: "$x"; it renders blank` |

When several warnings are due at once, they print as one line, joined with `; `. A configuration file that is rejected for another reason reports none of these.

A fault inside a threshold names its place: the instrument, the key `thresholds` and the threshold's position in the list as you wrote it, counted from 1. The threshold written third reads `thresholds 3:`, whether or not one before it applies at any percentage. A fault in a `fill` names `fill` and never `style`.

## What a rejected configuration file renders

Apart from the two cases above, an unknown name and an extension's instrument, Jefferson reads the configuration file as one thing. One fault rejects all of it: the footer renders the default row, and one warning names the fault:

```
pi-jefferson: <path> was rejected (<fault>); rendering the default row
```

The warning places a fault in a row:

- `row 2:` places it in the second row as a whole.
- `row 2, instrument 3:` places it in the third instrument of the second row.

Both numbers count from 1.

These faults reject the configuration file:

- The configuration file is not an object.
- `instruments` is not an object, or it gives one of Jefferson's instruments a value that is not an object.
- A retired top-level key is present. See [Upgrading](#upgrading). The warning shows the form to write instead:

  ```
  a row at the top level is retired; declare rows as {"rows": [[{"instrument": "model"}]]} and drop any top-level id or distribution
  ```

- `rows` is not a list.
- A row is not a list.
- A row is empty.
- An instrument in a row is not an object.
- An instrument in a row has a key other than `instrument` and `align`.
- An instrument in a row has no `instrument` key.
- `instrument` is not a non-empty string.
- `align` is not `left`, `right` or `center`.
- `rowGap` is not a whole number from 0 to 3.
- `locale` is not a language tag the platform can answer numbers in.
- One of Jefferson's instruments is configured with a `format` or a `label` that is not a string, an option it does not take, a format Jefferson cannot parse, a style or a `fill` Jefferson cannot use, or a `formats` kind it cannot use.
- One of Jefferson's instruments is configured with a `thresholds` value that is malformed: not a list, a threshold that is not an object, an `activeAt` that is missing or not a whole number at or above 0, two thresholds at one number, or a key inside a threshold that the instrument does not take.
- One of Jefferson's instruments is configured with formats that name two different bar variables, or two composed variables.
- One of Jefferson's instruments is configured with an `active` or `inactive` that is not a string or that Jefferson cannot parse, or writes one of the two keys for an instrument whose formats name no extension's variable.
- A definition is not an object, has a `format` that is not a string, or writes no `format`.
- The `instruments` block configures one instrument under two spellings, `"llm"` and `"jefferson.custom.llm"` included.

A file that is not valid JSON renders the default row too, and its warning says the file could not be read or parsed.

## Upgrading

0.13 makes a row a list of instruments. A configuration file written for an earlier version needs three changes.

The current release renames nine variables and writes a bar as `$bar(name)`. [Formats](formats.md#upgrading-from-an-earlier-release) has that table; a file that keeps an old spelling is refused at its first one. The `notice` instrument's visible time is in its format, and its `seconds` option is gone: `"seconds": 20` becomes `"format": "$timed(notice, 20)"`, and a `notice` format that wrote `$notice` alone takes `$timed(notice, 10)` to keep hiding after ten seconds ([Notices](notices.md#how-long-it-shows)).

**1. Write a row as a list.** Earlier versions wrote a row as an object that held a list of instruments. Write the list itself:

```json
{ "rows": [[{ "instrument": "model" }, { "instrument": "path" }]] }
```

A row written as an object rejects the configuration file, and the warning shows the form to write. A row written as `{}` used to render ten `blank` placeholders. To keep them, write a list of ten `{"instrument": "blank"}` objects.

**2. Declare rows only in `rows`.** Earlier versions accepted one row at the top level of the configuration file. Now `rows` is the only place for a row, and a row at the top level rejects the configuration file. The warning shows the form to write:

```json
{ "rows": [[{ "instrument": "model" }]] }
```

**3. Drop the keys that placed a row.** A top-level `id` or `distribution`, or the key that earlier versions held a row's list in, rejects the configuration file. No key replaces them:

- A row no longer has an identifier. Its position in `rows` places it.
- Equal shares are no longer configurable. Every row sizes each instrument by the width its text needs.

Jefferson ignores `containers`, and it gives no warning.
