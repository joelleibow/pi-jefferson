# Provide instruments from your extension

Your extension supplies the data: its fields, the variables they resolve to, and its instruments. The user decides where an instrument goes and can change its format in `pi-jefferson.json`. Jefferson draws it.

This needs Jefferson 0.17.0 or later. Earlier releases accept a registration of a different shape, where each instrument carried its own variables; this page describes the shape that replaces it, and [A refused registration](#a-refused-registration) lists what Jefferson refuses from the old one.

## Fields and variables

This page uses two words for two different things.

- **Fields** are the values your extension posts, and Jefferson stores them.
- **Variables** are what a user's format can print, such as `$taiknr.saved`. Each variable is declared once, for your whole extension, and reads your fields.

A variable is written `$<extension>.<name>`: your extension's name, a dot, and the variable's own name. **A bare name is Jefferson's**, so your default formats spell your variables in full — `$taiknr.saved`, never `$saved` — and so does a user's format.

A user reads your variables, your instruments and how the footer puts them together with `/jefferson`. The reference opens over the transcript on **Variables** (`v`), where every extension that published a variable gets a tab labelled with its registered name — `taiknr`, not `$taiknr`. That tab opens with one sentence saying how your names are written, then lists one line per variable: the name in full, the text it shows now, the number behind it, and the meaning you gave it. An extension that published no variable gets no tab there.

Pressing `i` switches to **Instruments**, where every extension that registered at least one instrument gets a tab under its registered name (listing `<extension>.<name>` as placed in a row, whether and where it sits in your footer, its `defaultLabel` and its `defaultFormat`, with no opening sentence); an extension that registered variables only gets no tab there. Pressing `r` switches to **Rows**, one page showing your live footer picture row by row (rendered with its own styling, contained per extension like the footer's render without arming timers) and pointing from the picked instrument to a detail card with its origin (`<extension> provides it`, or why it renders `blank` when settings were refused or a referenced namespace is pending), its row and side, why it is not drawn past a row's tenth or when squeezed, and its format in force, with the configuration file state beneath the card. Pressing `m` switches to **Modifiers**, one page listing Jefferson's format modifiers, a calculation, the running theme's foreground colours and visuals with live examples over Jefferson's own variables (never a provider's). `v`, `i`, `r` and `m` switch sections, `j`, `k` and the arrows move, `enter` or `c` copies the name you are on, `tab` and `shift+tab` switch source in Variables and Instruments, and `esc` closes.

## The contract

The contract is a set of TypeScript types in the `pi-jefferson` package. Install the package as a development dependency:

```bash
pnpm add --save-dev pi-jefferson
```

The types live at `pi-jefferson/instruments`, the only path the package exports. That path holds types only, so an `import type` of it leaves nothing behind when your extension builds, and your extension needs no copy of Jefferson at runtime.

## Two messages

Your extension posts two messages on pi's event bus, `pi.events`:

| Channel | What you post |
| --- | --- |
| `jefferson:registration` | A registration: your variables, your instruments and the fields they read. |
| `jefferson:update` | An update: the new value of one field. |

Jefferson replies on neither channel. The contract names the two channels' types `RegistrationChannel` and `UpdateChannel`.

Post your registration from your `session_start` handler, before its first `await`. The bus keeps no history, so a registration posted earlier is lost when your extension loads before Jefferson. A registration that arrives after startup still works, but a user whose row names your instrument sees a "not a known instrument" warning first.

At `session_shutdown`, Jefferson drops your registration and your fields' values. Your next `session_start` handler registers again, and each field has no value until you post one. An update posted between the shutdown and that registration is refused with a warning.

```ts
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { Registration, Report } from "pi-jefferson/instruments";

const registration: Registration<"taiknr"> = {
  extension: "taiknr",
  fields: { saved: "number" },
  variables: {
    saved: {
      text: (readings) => {
        const value = readings["saved"];
        return typeof value === "number" ? `$${value.toFixed(2)}` : undefined;
      },
    },
  },
  instruments: [{ name: "savings", defaultFormat: "$taiknr.saved", defaultLabel: "Saved:" }],
};

export default function taiknr(pi: ExtensionAPI): void {
  let saved = 0;

  pi.on("session_start", () => {
    pi.events.emit("jefferson:registration", registration);
  });

  pi.on("turn_end", () => {
    saved += 0.25;
    const update: Report = { extension: "taiknr", field: "saved", value: saved };
    pi.events.emit("jefferson:update", update);
  });
}
```

After the first turn, a row that names `taiknr.savings` shows `Saved: $0.25`.

## The registration

A registration has four parts:

- `extension`, your extension's name.
- `fields`, the name and type of each value you post. It is optional.
- `variables`, your variables, by their own names. It is optional.
- `instruments`, the instruments you provide. An empty list is allowed, so a registration can declare fields or variables alone.

Jefferson ignores a key it does not know, in a registration and in an update.

### Names

Each instrument is named `<extension>.<name>`, so taiknr's `savings` is `taiknr.savings`. The instrument's own name may be any string. Names that start with `jefferson.` belong to Jefferson: a registration that claims one is refused, and the contract's types reject it at compile time.

Your extension's name, and each variable's and form's own name, is a run of letters, digits and underscores: `taiknr`, `sample_provider`, `tokensWithheld`. A name a format cannot spell — `taiknr-pro`, `Taiknr Pro`, `tokens.withheld` — is refused at registration with one warning, because a variable nothing can write is dead on arrival. `__proto__` is refused too: the grammar spells it, and no map can hold it as an entry.

`Registration` takes your extension's name as its type parameter, as in `Registration<"taiknr">`. When that name is `jefferson`, or starts with `jefferson.`, `tsc` fails with error TS2344 and the text `a name under jefferson. belongs to Jefferson`. A name outside the grammar fails the same check. A name that arrives as a plain `string` compiles, and the runtime refusal is its only check.

Users place your instrument by its full name, `taiknr.savings`.

### Fields

Jefferson stores the values of the fields you declare. Your extension posts them, and your variables read them. Every variable your extension declares reads all of your extension's fields. No extension reads another extension's fields, or pi's session data.

A field takes one of three types:

| Type | The value |
| --- | --- |
| `"string"` | Text. |
| `"number"` | A finite number. |
| `"boolean"` | `true` or `false`. |

You may post more than one registration. Each must claim instrument names that no earlier registration took. Its fields merge into the ones you already declared:

- A new field is added.
- A field declared again with the same type keeps the value it holds.
- A field declared again with another type refuses the later registration, and the earlier one stays as it was.

### Variables

`variables` maps a name to the variable a user writes. Each variable hands out one of two things: a text, or a composed set. It is one or the other, never both.

```ts
import type { Registration } from "pi-jefferson/instruments";

const dollars = (value: number): string => `$${value.toFixed(2)}`;

export const registration: Registration<"taiknr"> = {
  extension: "taiknr",
  fields: { saved: "number", working: "boolean" },
  variables: {
    saved: {
      text: (readings) => {
        const value = readings["saved"];
        return typeof value === "number" ? dollars(value) : undefined;
      },
      forms: {
        cents: (readings) => {
          const value = readings["saved"];
          return typeof value === "number" ? `${Math.round(value * 100)}¢` : undefined;
        },
      },
      number: (readings) => {
        const value = readings["saved"];
        return typeof value === "number" ? value : undefined;
      },
    },
    state: {
      foreground: (value) => (value.startsWith("Saving") ? "accent" : undefined),
      composed: {
        select: (readings) => {
          const working = readings["working"];
          return working === true ? "busy" : working === false ? "idle" : undefined;
        },
        values: {
          saved: (readings) => {
            const value = readings["saved"];
            return typeof value === "number" ? dollars(value) : undefined;
          },
        },
        formats: { busy: "Saving $saved", idle: "Idle" },
      },
    },
  },
  instruments: [
    {
      name: "budget",
      defaultFormat: "$taiknr.saved $bar(taiknr.saved)",
      defaultLabel: "taiknr:",
      options: ["thresholds", "fill"],
    },
  ],
};
```

A text variable's members:

| Member | What it is |
| --- | --- |
| `text` | Required. A function of your fields returning text, or `undefined` when it has no value yet. |
| `forms` | Optional. Named renderings of the same datum, keyed by the name a user writes after `\|` ([`forms`](#forms)). |
| `number` | Optional. The variable's reading as a number, which a `$bar(...)` or `$calc(...)` reads and a number modifier formats ([`number`](#number)). |
| `foreground` | Optional. The name of a theme colour token, chosen from the variable's text ([`foreground`](#foreground)). |
| `group` | Optional. The heading `/jefferson` lists the variable under ([`group` and `meaning`](#group-and-meaning)). |
| `meaning` | Optional. One line saying what the variable shows ([`group` and `meaning`](#group-and-meaning)). |

A composed variable carries `composed` instead of `text`, and neither `forms` nor `number`; `foreground`, `group` and `meaning` may sit on either kind ([`composed`](#composed)).

A function returns `undefined` when it has no value yet. A function that returns something other than text — `text`, a form, `select`, or one of a composed set's values — is a fault, and so is a `number` that returns anything but a finite number, `null` or `undefined` ([A fault costs one instrument](#a-fault-costs-one-instrument)).

On each render, Jefferson calls only the functions a format names. When one of them returns `undefined`, the instrument renders nothing, label included. A variable a format does not name is never called, so it cannot blank the instrument.

#### Declaring your variables once

An extension's variables are fixed by its first accepted registration in a session. A later registration that carries `variables` is refused whole, with one warning naming your extension; one without them may still add instruments and fields, and its default formats may name the variables you declared. At `session_shutdown` Jefferson drops them with the rest of your extension's data, so your next session's first registration carries them again.

#### `forms`

A form is another rendering of a variable's value. `forms` maps a name to a function that receives your fields and returns text or `undefined`, as `text` does. Above, `saved` has the form `cents`, so a user who writes `$taiknr.saved|cents` sees `412¢`, and a bare `$taiknr.saved` still renders `$4.12`.

A form comes directly after its variable, before any modifier ([Formats](formats.md#forms)). When a form returns `undefined`, the instrument renders nothing. A form is read before the theme's colours, so a form called `accent` renders its own text on the variable that declares it; written anywhere else, that name is the theme's colour. A form's own name must be a run of letters, digits and underscores, as a variable's is.

#### `number`

`number` is the variable's reading as a number, and it is what a bar or [calculation](formats.md#calculations) reads and what a number modifier formats. A user draws it with `$bar(taiknr.saved)`, calculates with `taiknr.saved` inside `$calc(...)`, and formats it with any [number modifier](formats.md#number-modifiers): the reading above, 4.10, reads `4.1` under `|group` and `4.10` under `|decimal`, where the variable's own text is `$4.10`.

- A finite number is available to calculations and number modifiers: a bar draws it as a percentage of the track, with below 0 filling nothing and above 100 filling it after the clamp.
- `null`, or `undefined`, is no number: a calculation renders `?`, a bar draws 0 and chooses thresholds at 0, the instrument keeps its text and label, and no fault is recorded.
- A value that is no finite number, or a promise, is no number too: a calculation renders `?`, a bar draws 0, the instrument keeps its text and label, and one fault is recorded.
- A throw is no number as well: a calculation renders `?`, a number modifier leaves the variable's own text, a bar draws 0 and chooses thresholds at 0, and the instrument keeps its text and label. It records one fault, not a blank instrument.

An operand whose text is unknown still blanks an instrument whose format in force writes that calculation or bar, label included. The outcomes above cover a known text whose numeric reading cannot produce a number.

A variable with no `number` draws an empty track when a format puts it in a bar: `$bar(taiknr.saved)` on a text-only variable is an unfilled track, not a refusal.

**A Boolean is no number.** A variable whose name is a field you declared `"boolean"` counts as a Boolean: a number modifier never formats its 1 or 0, so a flag whose text is `deciding` and whose reading is 1 reads `deciding` under `|round`. A calculation with that operand renders `?`, and a bar of it draws an empty track and chooses thresholds at 0. Jefferson reads the field types you declare, so no provider has to change to keep a flag out of number formatting and arithmetic, and a boolean field a later registration declares applies from the next render.

Some of Jefferson's own variables carry a number; [Instruments](instruments.md#the-shared-variables) says which. A bar of one of yours draws in as many instruments as a user cares to put it in, because a variable is shared.

#### A boolean field and the two state formats

A field you declare `"boolean"` does one thing more: a user may write `active` and `inactive` formats for an instrument that names its variable, and Jefferson renders one of them in place of the instrument's `format`, from the latest value you reported — `active` while it is `true`, `inactive` while it is `false`, and `format` before you report one. [Configuration](configuration.md#active-and-inactive) shows it.

Nothing of your extension changes for this. Your variable keeps its own text, and the reference's `shows` column shows that text. The latest field report picks the format independently of that text and of the variable's numeric reading. An instrument of yours takes the two keys only when your declaration offers them ([`options`](#options)), and either key alone is enough. An instrument answers to one flag, so it is refused, alone, when a key is written and its formats name two of your boolean variables.

#### `foreground`

`foreground` chooses the variable's foreground colour. The function receives the variable's text, before any modifier changed it, and returns the name of a theme colour token, or `undefined` for no colour of its own.

That colour replaces the `fg` of the user's `style` on that variable's text only, unless the user's format names a colour for that variable: the format's colour is the stronger one, and your function is not called for that piece. The user's `bg` and attributes still apply, and the rest of the text keeps the user's `fg`. Above, `$taiknr.state` turns `accent` while taiknr is saving. A token the theme does not have is a fault, and the variable keeps the user's style.

#### `composed`

A composed variable gives the instrument one text for each kind of thing it shows, and your fields choose which one shows. It has three parts:

- `select`, a function that receives your fields and returns the key of the kind to show, or `undefined` for none.
- `values`, the values a kind's text may name, as functions in the same shape as `text`.
- `formats`, the default text for each kind.

A kind's text is plain: it takes no modifier and no form ([Formats](formats.md#composed-formats)). A value it names that returns `undefined` renders as nothing in its place. When `select` returns `undefined`, or the chosen text comes out empty, the variable has no value, so a format that names it renders nothing, label included, and a format that leaves it out is not affected.

Above, while `working` is `true` the instrument reads `taiknr: $4.12` and a bar. While it is `false` it reads `taiknr: Idle` and a bar. Before `working` has a value it shows nothing.

A variable name in a kind's text must be one of that set's `values`: a shared name such as `$model`, or the variable itself, is refused.

#### `group` and `meaning`

Two optional strings say how `/jefferson`'s reference lists a variable. `group` is the heading it is listed under, and `meaning` is one line saying what it shows, drawn in the reference's `meaning` column. They sit on either half of a declaration, so a composed variable takes them too. Jefferson infers neither: a variable that carries no group is listed in registration order under no heading, and a variable with no meaning has a blank `meaning`.

A tab whose variables are only partly grouped lists the ungrouped ones first, in registration order, and then each heading once, where its first member would have been, gathering its members in registration order.

Both are drawn as one line of plain text. Jefferson turns each control character into a space and trims the whitespace from both ends, so no escape sequence reaches the terminal, and a value that is empty or only spaces counts as absent: no heading, and a blank `meaning`. A `meaning` belongs to the variable and not to a form, so a form's line has a blank `meaning`.

A value that is no string refuses the registration whole, as every member of the wrong shape does, and a `null` is refused rather than read as absent: `pi-jefferson: taiknr's variable saved carries group Jefferson cannot use`. A release that does not know the two keys ignores them, and your variables register as they did.

### An instrument

Each instrument in `instruments` has two required parts and three optional ones:

- `name`, the instrument's own name, without your extension's.
- `defaultFormat`, the format the instrument renders until the user configures one. It is written in Jefferson's [format language](formats.md), it spells your variables in full, and it may name any of Jefferson's own bare names. It may time the notice with `$timed(notice, n)`; `$timed` over one of your own variables is refused, because a provider's variable carries no last change to count from. It may write a number modifier from Jefferson 0.19.0, and an earlier release refuses such a default format as a name it does not implement. It may also write `$calc(...)`, with your variables named in full without `$` inside the calculation; a release that does not implement calculations refuses that default format too.
- `defaultLabel`, optional: the text in front of the format until the user configures a label. [The label](instruments.md#the-label) says how Jefferson trims it and spaces it.
- `fills`, optional: whether the instrument takes the row's spare columns at every reading, as Jefferson's `blank` does ([`fills`](#fills)).
- `options`, optional: which keys the user may configure beyond `format`, `label` and `style` ([`options`](#options)).

**A declaration carries no variables.** A declaration with `variables`, `variableForms`, `variableFg` or `composed` is refused with one warning naming the instrument and the member, because your extension's variables carry them now. `bar` is refused the same way: a bar's number comes from the numeric readings its argument uses.

### `fills`

`fills: true` makes the instrument take the row's spare columns, as `blank` does, whatever its format, so a user's thresholds cannot take that away. Without it, the instrument fills only when the format in force draws a bar, which a threshold's own format or a flag's latest report can add or drop. [Configuration](configuration.md#how-a-row-fills-the-width) says how instruments that fill share the columns.

### `options`

`options` lists what the user may configure beyond `format`, `label` and `style`, set in the `instruments` block. Jefferson offers five keys:

| Option name | What the user may write |
| --- | --- |
| `"thresholds"` | A `thresholds` list against the instrument ([`thresholds` and `fill`](#thresholds-and-fill)). |
| `"fill"` | A `fill`, at the top level and inside a threshold. |
| `"formats"` | One kind's text at a time, for an instrument whose formats name a composed variable. |
| `"active"` | The format to render while a flag the instrument names reports `true` ([A boolean field and the two state formats](#a-boolean-field-and-the-two-state-formats)). |
| `"inactive"` | The format to render while that flag reports `false`. |

Name the ones you want. Whether a key is usable follows the formats in force rather than your default: a user who writes a format drawing `$bar(...)` may then set `thresholds` and `fill` even where your default draws no bar, and a `formats` on an instrument whose written format names no composed variable is refused then, with that instrument alone refused. The two state formats turn on something else: some format in force must name a variable that is a flag, which needs a field of that name you declared `"boolean"`.

An option name Jefferson does not implement refuses the registration. `format`, `label` and `style` are options every instrument takes, so they need not be listed. The refusal takes the whole registration: none of its variables registers and none of its instruments does. An extension offering `"active"` or `"inactive"` therefore needs a release of Jefferson that implements them, because an earlier one refuses the registration with `declares the option "active", which Jefferson does not implement`.

### `thresholds` and `fill`

A bar is a `$bar(...)` in a format. Its argument may be one variable or a [calculation](formats.md#calculations), and the number it draws comes from the numeric readings involved. The user sets where it changes colour, and what its filled part looks like:

- `"thresholds"` lets the user write a `thresholds` list against your instrument. Each threshold carries an `activeAt` percentage and any option the instrument takes: `format`, `label` and `style` among them, a kind of a composed `formats` when you offered it, `fill` when you offered that, and `active` or `inactive` when you offered them.
- `"fill"` lets the user write a `fill` that styles your bar's filled part and nothing else.

Jefferson applies what the user writes exactly as it applies `context`'s, because one set of threshold rules serves every bar, so [Thresholds and the fill](configuration.md#thresholds-and-the-fill) documents your instrument too. Every bar takes the default colours, the theme's `warning` from 70% and `error` from 90%, whether or not you offered the options; `"thresholds": []` is how a user keeps a colour of their own at every percentage, and an instrument that offered `thresholds` is the only place they can write it.

## Updates

Post an update on `jefferson:update` whenever a field's value changes. An update carries your extension's name, the field, and its new value. The contract names its type `Report`.

Jefferson keeps the latest value of each field. An update that changes the value repaints the footer. An update that repeats the value the field already holds costs nothing.

## What the user writes

The user places your instrument in a row and configures it in the `instruments` block, as for any instrument:

```json
{
  "rows": [[{ "instrument": "taiknr.savings", "align": "right" }]],
  "instruments": {
    "taiknr.savings": { "format": "Saved $taiknr.saved", "label": "🏦" }
  }
}
```

A user's format may name any shared variable, yours and Jefferson's alike: `"format": "🧠 $model $taiknr.saved"` renders both in one instrument. A setting your instrument cannot take refuses that instrument alone, and the rest of the user's footer renders as configured. [Configuration](configuration.md#an-extensions-instrument) lists those warnings.

## A fault costs one instrument

Jefferson contains a fault in your functions to the variable or the instrument that has it:

- A function that throws makes its variable unknown, so an instrument whose format names it renders nothing.
- A function that returns a promise does the same. Jefferson observes the promise's rejection, so pi keeps running.
- A function that returns a value of the wrong kind does the same.
- A `number` that throws is no number: a calculation renders `?`, a bar draws 0, and the instrument keeps its text and label.
- A `number` that returns no number is no number: a calculation renders `?`, a bar draws 0, and the instrument keeps its text and label.
- A composed `select` or value that faults composes nothing, as its `undefined` does.
- A `foreground` function that faults costs only its colour, and the instrument still renders.

The rest of the row renders, and so does every other row. The next render calls your function again. One fault is one warning per session for the variable, naming your extension and the variable, however many instruments name it: no warning names an instrument for a variable's fault.

## A refused registration

Jefferson checks a whole registration before it accepts any of it. The first fault refuses the registration: none of its variables registers, none of its instruments registers, and none of its fields is declared. [Warnings](#warnings) lists every fault, in the order Jefferson checks for them.

A declaration member this release retired is refused before the default format is read, so the warning names the cause rather than a fault in a format: `variables`, `variableForms`, `variableFg`, `composed` and `bar` are checked in that order, and the first one present decides.

## Warnings

Jefferson prints warnings in pi's transcript, and none before startup completes. Warnings found together print as one line, joined with `; `, after the "not a known instrument" warning when there is one. Jefferson prints each warning once per session, so a function that throws on every render warns once.

Warnings about your registration and your updates carry no file path, because the fault is not in the user's configuration file.

| What went wrong | The warning |
| --- | --- |
| The registration is not an object | `pi-jefferson: a registration is not an object` |
| It has no extension name | `pi-jefferson: a registration carries no extension name` |
| The extension is `jefferson` or starts with `jefferson.` | `pi-jefferson: a registration claims "jefferson.custom", which belongs to Jefferson` |
| The extension name cannot be written as a namespace | `pi-jefferson: "Taiknr Pro" cannot be written as a namespace` |
| `instruments` is missing or not a list | `pi-jefferson: registration from "taiknr" carries no instruments` |
| A later registration carries `variables` | `pi-jefferson: "taiknr"'s variables come only with its first registration this session` |
| `variables` is not a map | `pi-jefferson: registration from "taiknr" carries variables Jefferson cannot use` |
| A variable's name a format cannot write | `pi-jefferson: taiknr's variable tokens.withheld cannot be written in a format` |
| A form's name a format cannot write | `pi-jefferson: taiknr's form tokens.withheld cannot be written in a format` |
| A variable that is not an object | `pi-jefferson: taiknr's variable saved carries a value Jefferson cannot use` |
| A variable member of the wrong shape | `pi-jefferson: taiknr's variable saved carries text Jefferson cannot use`, with `number`, `foreground`, `group`, `meaning`, `forms`, `composed`, `select`, `values` or `formats` in place of `text` |
| A variable with both halves, or neither | `pi-jefferson: taiknr's variable state must carry exactly one of text and composed, and a composed variable carries no forms or number` |
| A composed kind text Jefferson cannot parse | `pi-jefferson: taiknr's variable state carries a kind text "busy" Jefferson cannot parse` |
| An instrument is not an object | `pi-jefferson: registration from "taiknr" carries an instrument that is not a declaration` |
| An instrument has no name | `pi-jefferson: registration from "taiknr" carries a declaration with no name` |
| The name is already registered | `pi-jefferson: "taiknr.savings" is already registered, so this registration is refused` |
| The registration lists a name twice | `pi-jefferson: registration from "taiknr" carries "savings" twice` |
| A declaration carries a retired member | `pi-jefferson: "taiknr.savings" carries variables, which a declaration no longer has` |
| No `defaultFormat` | `pi-jefferson: "taiknr.savings" carries no default format` |
| An optional member of the wrong shape | `pi-jefferson: "taiknr.savings" carries fills Jefferson cannot use`, with `options` in place of `fills` |
| An option Jefferson does not offer | `pi-jefferson: "taiknr.savings" declares the option "border", which Jefferson does not implement` |
| A `defaultLabel` that is not a string | `pi-jefferson: "taiknr.savings" carries a default label that is not a string` |
| A default format Jefferson cannot use | `pi-jefferson: "taiknr.savings"'s default format names neither a modifier Jefferson implements nor a foreground colour of the theme: "\|notacolour"`, or `pi-jefferson: "taiknr.savings"'s default format names a variable Jefferson does not provide: "$saved"` |
| A default format naming a variable you do not declare | `pi-jefferson: "taiknr.savings"'s default format names $taiknr.spent, which taiknr does not provide` |
| A default format naming another extension's variable | `pi-jefferson: "taiknr.savings"'s default format names $other.x; a default format names only taiknr's variables and Jefferson's` |
| A default format naming two composed variables | `pi-jefferson: "taiknr.savings"'s default format names two composed variables: $notice` |
| A default format timing one of your variables | `pi-jefferson: "taiknr.savings"'s default format times an extension's variable, which carries no change to count from: "$timed(taiknr.saved, 5)"` |
| A field type outside the three | `pi-jefferson: registration from "taiknr" declares "saved" as "array", which is not string, number or boolean` |
| A field declared again with another type | `pi-jefferson: registration from "taiknr" declares "saved" as both string and number` |
| An update that is not an object | `pi-jefferson: a report is not an object` |
| An update with no extension name | `pi-jefferson: a report carries no extension name` |
| An update with no field name | `pi-jefferson: a report carries no field name` |
| An update before any registration | `pi-jefferson: taiknr reports "saved" without a registration` |
| An update for a field you did not declare | `pi-jefferson: taiknr reports "spent", which it did not declare` |
| An update of the wrong type | `pi-jefferson: taiknr reports "saved" as a string, and it declared number` |
| An update of NaN or an infinity | `pi-jefferson: taiknr reports "saved" as a number that is not finite` |
| A function that threw | `pi-jefferson: taiknr's variable saved threw` |
| A function that returned a promise | `pi-jefferson: taiknr's variable saved returned a promise` |
| A function that returned the wrong kind of value | `pi-jefferson: taiknr's variable saved returned a number, where text is declared` |
| A numeric reading that returned a value that is no number | `pi-jefferson: taiknr's variable saved's number returned "50", where a finite number or null is declared` |
| A colour token the theme does not have | `pi-jefferson: taiknr's variable saved's foreground named "nope", which the theme does not have` |
| A render that failed past the guard | `pi-jefferson: an instrument naming taiknr's variables failed to render` |

A fault in a variable names the member it happened in, after the variable: `'s form cents` for a form, `'s select` or `'s value busy` for a composed set, `'s number` for a numeric reading, `'s foreground` for a colour. The wrong-kind warning names what was declared: `text` for a text, a form, a select and a value, `a finite number or null` for a number, and `a theme colour` for a colour.

The wrong-type and wrong-value warnings name a value with one of these: `a string`, `a number`, `a boolean`, `a bigint`, `a symbol`, `a function`, `an object` (arrays included), `null`, or `nothing` when an update has no value.

## Module resolution

- `nodenext`, `node16` and `bundler` module resolution all find `pi-jefferson/instruments`.
- `node10` resolution ignores the package's `exports`, so it finds nothing.

## The sample provider

[`tests/fixtures/sample-provider/`](https://github.com/joelleibow/pi-jefferson/tree/main/tests/fixtures/sample-provider) holds a sample provider. It compiles against the packed contract on every pull request and push. The npm package does not ship it.
