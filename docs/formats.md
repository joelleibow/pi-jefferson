# Formats

An instrument's `format` is plain text with variables placed in it. It is not Markdown. Jefferson replaces each variable with its value, already formatted, and renders the text. A `$calc(...)` piece derives a number from numeric variables and literals ([Calculations](#calculations)).

```json
{
  "rows": [[{ "instrument": "model" }]],
  "instruments": {
    "model": { "format": "🧠 $model via|dim $provider|capitalize" }
  }
}
```

[Instruments](instruments.md#the-shared-variables) lists the variables Jefferson provides. Without a `format`, the instrument renders its default.

Jefferson refuses a format it cannot use. For one of Jefferson's instruments that rejects the whole configuration file. For an instrument from another extension it refuses that instrument alone. [What Jefferson refuses](#what-jefferson-refuses) lists the faults.

## Variables

A variable is `$` and a name, such as `$model`. A name is a run of letters, digits and underscores, and it may carry one dot and a second run after it.

Every variable is shared. Jefferson's data and each extension's are one set, and any instrument may name any of them: a format on `model` can name the context window's percentage, and a format on `thinking` can name a value another extension provides. **An instrument has no variables of its own.**

- A bare name such as `$model` is Jefferson's. [Instruments](instruments.md#the-shared-variables) lists the names it provides.
- A name with one dot is an extension's: `$taiknr.saved` is the variable `saved` of the extension named `taiknr`. That extension's documentation lists its names.

A dot joins a name only when a letter or a digit follows it, so the dot is text when nothing nameable comes after. `on $model.` renders the model and a full stop, and `$model\.x` renders the model and `.x`. A second dot and a name after it is a second namespace, and Jefferson refuses it: a variable carries at most one. `$jefferson.x` is refused too, because a bare name is the only spelling of Jefferson's own.

When a variable the format names has no value yet, the instrument renders nothing, label included. A variable the format does not name has no effect. A variable named only inside `$timed(...)` is the exception: that piece renders nothing and the rest of the instrument renders ([The timed piece](#the-timed-piece)).

An extension may register after your footer first renders. Until it does, an instrument whose format names one of its variables is held: it renders as `blank`'s placeholder, and one warning after startup reads `pi-jefferson: <path> "model" names v2, which has not registered`. It renders its own text from the next render on once the extension registers. Once that extension has registered, a name it does not provide is refused like any unknown name.

### The names

[Instruments](instruments.md#the-shared-variables) lists Jefferson's own variables with the datum each one shows. Those that carry a number are what a [bar](#the-bar) or [calculation](#calculations) reads and what a [number modifier](#number-modifiers) formats; the rest show text alone.

### Upgrading from an earlier release

Nine names were renamed, and their old spellings are refused. Jefferson keeps no alias, so a configuration file that writes one is refused at its first old name.

| Retired | Now |
| --- | --- |
| `$level` | `$thinking` |
| `$tokens`, `$window`, `$percent` | `$contextTokens`, `$contextWindow`, `$contextPercent` |
| `$input`, `$output`, `$cacheRead`, `$cacheWrite` | `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens` |
| `$name` | `$sessionName` |
| `$bar` | `$bar(name)` ([The bar](#the-bar)) |

The other eight names kept their spelling. A notice kind's text still writes `$tokens`, `$cost`, `$idle` and `$blocks`, and those are the notice's own values rather than shared names ([Notices](notices.md#the-words-are-yours)). The `notice` instrument's `seconds` option is retired, and its visible time is the format's `$timed(notice, n)` ([Notices](notices.md#how-long-it-shows)).

## Special characters

`$` and `|` are the format's two special characters. `$` begins a variable, `$bar`, `$timed` or `$calc`; `|` begins a modifier when a name follows it. `+`, `-`, `*` and `/` are operators only inside `$calc(...)` or `$bar(...)`. In ordinary text outside those pieces they are literal text, so `$contextTokens / $contextWindow * 100` renders the two values and the characters around them without calculating.

In ordinary text, a backslash makes the character after it plain text: `\$`, `\|` and `\m` render `$`, `|` and `m`. A backslash with nothing after it stays a backslash. So `a\b` renders `ab`, and `$idle\m` in a notice kind's text renders the minutes with an `m` straight after them. A calculation has no escape syntax: a backslash inside `$calc(...)` or `$bar(...)` is refused.

Jefferson turns each control character in a format into a space, then removes the whitespace at the start and the end. Whitespace inside the format is text.

## Forms

Some variables have named forms. A form gives you a different piece of the same value, and it comes directly after its variable, before any modifier. A form belongs to its variable, so a variable another extension provides may declare forms of its own:

| Path form | Renders |
| --- | --- |
| `$path` or `$path\|base` | The directory's own name: `pi-jefferson` |
| `$path\|absolute` | The whole directory: `/Users/joelleibow/Projects/pi-jefferson` |
| `$path\|relative` | The directory under your home directory: `~` for home itself and `~/Projects/pi-jefferson` below it, and the whole directory anywhere outside home |

A form is not a modifier: it picks which text arrives. Jefferson applies the form first and the modifiers after it, so `$path|relative|capitalize` capitalizes the relative text, and `$path|bold` renders the directory's own name in bold.

A form and a number modifier compose, in that order: the modifier formats the number, so `$taiknr.saved|short|decimal` reads the number as `4.10` where the form's own text is `$4`, and `$path|relative|round` renders the relative path, because `path` carries no number. Written the other way round, `$taiknr.saved|compact|short` is refused: a form still goes first.

A form may follow only a variable that has it, once, and before anything else. `$model|base` is refused, because `model` has no forms. So is a form written anywhere else.

## Modifiers

A `|name` after a variable, a `$calc(...)` piece or plain text modifies that text. Modifiers chain, and each kind of modifier has its own rule: the string modifiers apply in the order the format writes them, a chain's number modifiers become one formatting of the number and run before any of them ([Number modifiers](#number-modifiers)), and an attribute or a colour takes effect wherever it is written. After plain text, a modifier covers the run of non-whitespace characters directly before it, so each word of a phrase takes its own modifier:

```
🧠 $model via|dim $provider|capitalize
```

Here `via` renders dim, and the provider's value is capitalized.

Run `/jefferson` and press `m` for **Modifiers**, the live reference for every modifier (`String`, `Text attributes`, `Number`), `Calculations`, the running theme's foreground `Colours`, and `Visuals`. Each modifier's one-line meaning lives there rather than restated here, alongside a live example over Jefferson's variables in your configured `locale`, and each line copies ready to paste. The tables below keep concrete multi-locale and scale examples that the single-locale overlay omits.

| String modifier | Effect |
| --- | --- |
| `capitalize` | `high` becomes `High` (leaves the rest alone: `hIGH` becomes `HIGH`) |
| `upper` | `high` becomes `HIGH` |
| `lower` | `HIGH` becomes `high` |

Six more modifiers set pi's text attributes: `bold`, `dim`, `italic`, `underline`, `inverse` and `strikethrough`. An attribute modifier only adds: `$model|bold` renders bold even where the instrument's `style` sets `bold: false`, and nothing in a format switches an attribute off. A colour is the other kind of modifier, and it sets the foreground of the text it attaches to ([Colours](#colours)).

### Number modifiers

Eleven modifiers format a number rather than text, and a number modifier never formats the text a variable prints and never parses a number out of text. Each formats the number the variable or calculation before it produces, so `$taiknr.contextTokens|group` reads `117,986` for 117986 and `$taiknr.rewriteDollars|decimal` reads `-0.10` for -0.0973, whatever those variables print as text.

| Number modifier | Effect |
| --- | --- |
| `group` | `$taiknr.contextTokens\|group` reads `117,986` for 117986 in en-US and `117.986` in de-DE. No other modifier writes a separator of its own. |
| `compact` | `$taiknr.contextTokens\|compact` reads `118K` and `$contextWindow\|compact` reads `1M` for a million in en-US; de-DE writes `1 Mio.`. |
| `long` | `$totalTokens\|long` reads `118 thousand` for 117986 in en-US. |
| `currency` | `$cost\|currency` reads `$0.42` in en-US and `0,42 $` in de-DE. |
| `percent` | 43.2 reads `43.2%` and 0.5 reads `0.5%`, so a variable that already writes a percentage reads the same. |
| `decimal` | 5 reads `5.00` and -0.0973 reads `-0.10`. Takes no argument, so `\|decimal2` is refused. |
| `round` | 43.2 reads `43` and 0.5 reads `1` (half rounds away from zero). |
| `sign` | 5 reads `+5` and 0 reads `0` (nothing on zero). |
| `accounting` | -0.0973 reads `(0.10)` in en-US and `-0,10` in de-DE. Writes no currency symbol of its own, and beside `currency` reads `($0.10)`. |
| `duration` | 66 reads `1m 6s`, 3725 `1h 2m 5s`, 66.75 `1m 6.75s` and 90000 `1d 1h`. |
| `bytes` | 1337 reads `1.34 kB`, 1200000 `1.2 MB` and 512 `512 byte`. |

A number shows at most two of its decimals and drops a trailing zero, so `group` on 0.0973 reads `0.1`. Money writes both of its own decimals, a written digit count replaces the count exactly, and a notation keeps its own rounding: `decimal` writes two and `round` none, so `$cost|round|currency` reads `$0`. No number reads as `-0`, so a value that rounds to zero renders with no sign whatever modifier wrote it.

A number modifier may stand anywhere in a variable's chain, and the order of two of them never shows: `$contextPercent|percent|sign` and `$contextPercent|sign|percent` both read `+43.2%`. The number is formatted before any string modifier runs, so `$totalTokens|long|upper` reads `118 THOUSAND`, and an attribute or a colour written before a number modifier takes effect as it does after it. A chain that asks for two number formattings that cannot both apply is refused ([What Jefferson refuses](#what-jefferson-refuses)).

A number modifier changes only the text it renders. The variable's own colour still reads the text the variable handed out, and a bar and a threshold still read the number they read before ([The bar](#the-bar)), so the number a format prints never decides where a fill changes colour.

A number modifier does nothing where there is no number. `$model|group` renders the model, `via|round` renders `via`, `1234|group` renders `1234` because no number is parsed out of text, `$path|relative|round` renders the relative path, and a variable whose number the host has not reported renders its own text. The configuration file loads and nothing warns. A Boolean is no number either: a variable named for a field its extension declared `boolean` keeps its text, so a flag whose text is `deciding` and whose number is 1 reads `deciding` ([Provide instruments from your extension](extension-authors.md#number)). A calculation or bar reads a Boolean as no number too, with the result [Calculations](#calculations) describes.

A number modifier written after `$timed(...)` formats that variable's number as it would directly after the variable, and the piece still hides at its own instant: `$timed(contextPercent, 5)|round` reads `43` while it shows.

Numbers follow the machine's locale, which the platform resolves from the environment pi started with, and a top-level `locale` in the configuration file replaces it ([Configuration](configuration.md#the-locale)). Jefferson's own default texts keep their own rules and are no part of this. A number modifier needs Jefferson 0.19.0 or later, and an earlier release refuses the format that names one.

### Colours

A `|name` may also be a foreground colour of the theme you are running. `$model via|muted $provider|toolDiffRemoved` renders the model in `toolDiffRemoved` and the word `via` in `muted`.

The names belong to pi, not to Jefferson. A colour is a name of the theme's foreground slot, spelled as pi spells it, so `|Accent` is not `|accent`. Jefferson keeps no list of the names: it asks the theme you are running, so a name is whatever that theme carries. Press `m` in `/jefferson` for **Modifiers**, where `Colours` lists the running theme's foreground names (minus modifier names such as `dim`), draws each name beside a live example in that colour, and copies `|<name>` ready to paste. A colour renders as its theme draws it, and Jefferson adds nothing. So a colour a theme draws faint looks faint here too: `|muted` does on pi's system theme.

Only a foreground colour is a modifier. A background colour, such as `selectedBg`, is refused, and so is a name the theme does not have.

A name after the pipe is read in one order. Directly after a variable, the first name may be one of that variable's forms ([Forms](#forms)). After that come the modifiers Jefferson implements, and then the theme's foreground colours. So `|dim` is the faint attribute, never the theme's `dim` colour, which is reached through the instrument's `style`. And `$path|relative|accent` renders the relative path in `accent`, because the form comes first.

A colour stacks with the rest of its chain: `$provider|accent|bold` and `$provider|bold|accent` both render the value in `accent` and bold. When one text carries two colours, the later one wins.

A colour is the strongest colour there is. It beats both the instrument's `style` foreground and the colour the variable owns ([Styles](#styles)). A label has no format, so only `style` colours it. `$bar(...)` takes no modifier, so it takes no colour, and a kind's text in `formats` is plain, so a colour in one is refused.

A colour needs Jefferson 0.15.0 or later. An earlier release refuses the format that names one, as it refuses any name it does not implement.

## When a pipe is a modifier

A `|` begins a modifier only when a name follows it directly. So `10|20` and `$model|_x` both begin a modifier, and a name that is neither a modifier Jefferson implements nor a foreground colour of the theme is refused.

Followed by anything else, the pipe is just a pipe: a space, the end of the format, `$`, another `|`, or other punctuation. So `$model | $provider` renders `claude-opus-4 | anthropic`.

To put a pipe directly before a name, write `\|`.

The escape changed meaning in an earlier release. A format written `\|` used to render `\|`, because a backslash before anything except `$` was a literal backslash. It renders `|` now.

## Calculations

`$calc(...)` calculates a number from numeric variables and number literals. Write variable names without `$`, a form or a modifier. One operand is a calculation on its own, and binary `+`, `-`, `*` and `/` join operands. Whitespace between tokens is optional.

```
$calc(contextTokens / contextWindow * 100)|percent $bar(contextTokens / contextWindow * 100)
```

With 86,400 tokens in use and a 200,000-token window, the expression evaluates to 43.2. In `en-US`, the text reads `43.2%` and the bar fills 43.2% of its track. [The bar](#the-bar) explains the track and its thresholds.

`*` and `/` bind before `+` and `-`, and operators at the same level run left to right:

| Calculation | Result |
| --- | --- |
| `$calc(2 + 3 * 4)` | `14` |
| `$calc(10 - 3 - 2)` | `5` |
| `$calc(8 / 4 / 2)` | `1` |
| `$calc(contextTokens)` with 86,400 tokens | `86400` |

There is no unary operator, exponent, remainder or grouping parentheses. Write `$calc(0 - 1)` rather than `$calc(-1)`. The first `)` closes the piece, so another `)` after it is literal text.

A number literal is digits with an optional decimal part, such as `5` or `1.5`. The decimal mark is always `.`, whatever the display locale is. There is no exponent, hexadecimal, digit grouping or leading decimal point: `1e3`, `0x10`, `1,000`, `.5` and `5.` are not literals. A token that is not a literal by that rule is a variable name under the same grammar as a variable elsewhere in the format. This means `1.5x` is a provider's name, while `1.5` is always a number. A provider variable whose extension name and variable name are both all digits cannot be an operand or a bar argument; `$1.5` still names that variable as an ordinary variable outside a calculation.

A calculation piece requires `(` directly after `calc`. `$calc.x` still names a provider's variable. `$calc` alone is read as a variable name, and `$calc (2 + 2)` is refused for the space before its parenthesis. An operand joins the same shared set and registration checks as a variable elsewhere: a provider's pending name holds the instrument until that provider registers.

A calculation reads each variable operand's numeric reading, never the number its text happens to print. An operand whose text is unknown blanks an instrument whose format in force writes that calculation or bar, label included, just as an unknown variable does. Once every operand's text is known, three cases leave the calculation with no number:

- an operand has no finite numeric reading, because it is missing, `null`, a Boolean, a non-number or a numeric reading that throws;
- a divisor reads 0, including `0 / 0`;
- the result is not finite, such as an overflow.

`$calc(...)` then renders `?`, any number modifier on it is ignored, and the rest of the instrument renders. A bar with no number draws an empty track and chooses thresholds at 0. Missing numbers, runtime zero divisors and overflows record no fault; a provider's throwing reading reports its one fault as usual. A literal zero divisor, such as `$calc(contextTokens / 0)` or `$calc(contextTokens / 0.0)`, is different: Jefferson refuses it when the configuration loads because it can never produce a number. A literal too large to represent as a finite number is refused then too.

A finite result with no number modifier follows the active locale, writes no group separators, shows at most two decimals and never writes `-0`. Thus `$calc(10 / 3)` reads `3.33` in `en-US` and `3,33` in `de-DE`, and `$calc(0 - 0.001)` reads `0`.

A modifier after `)` works as it does after a variable, except that no form applies to a calculation. Number modifiers format the calculated result, and string mutations, attributes and colours apply to the resulting text: `$calc(contextTokens / contextWindow * 100)|percent` reads `43.2%` for the readings above, and `$calc(2 + 2)|accent|bold` renders `4` in the theme's `accent` foreground and bold.

A calculation works in every state's `format`, `active` and `inactive`, and in a provider's default format. A label stays literal, so `$calc(...)` in one renders as written. A composed variable's plain kind text refuses a calculation, as it refuses a visual, and `$timed(...)` keeps accepting only one variable name and its seconds.

## The bar

`$bar(...)` draws a bar from a variable or a calculation. Its argument uses the grammar and numeric rules in [Calculations](#calculations); a lone variable name is a calculation of one operand, so `$bar(contextPercent)` keeps its meaning. `$bar(50)` fills half its track, and `$bar(contextTokens / contextWindow * 100)` fills from the calculated percentage. Any instrument may draw one. A bar is a visual rather than a variable: it is not in [the shared set](instruments.md#the-shared-variables), and it carries neither a form nor a modifier.

The number comes from the argument's numeric result, never from its text, so `$bar(contextPercent)` fills to the reading behind the `43.2%` the format prints and not to that rounded text. A number modifier elsewhere in the format changes the text and never this number: in `$contextPercent|round $bar(contextPercent)` the text reads `43` and the bar still fills 43.2% of its track.

A result with no number draws 0: `$bar(model)` draws its whole track unfilled, in `dim`, and the rest of the instrument renders. A result below 0 fills nothing and one above 100 fills the track, because the result is clamped to 0–100 before anything reads it. The drawing and the threshold that picks the state read the same clamped number. An unknown operand's text instead renders nothing, label included, when the format of the state in force draws that bar.

The bar takes the width the rest of the format leaves, and it shrinks to nothing when none is left. An instrument whose format in force holds a bar fills the row, and the bar can come and go: a threshold whose own format adds or drops it starts or ends that fill at that percentage, and so does the `active` a flag picks while it reports true ([Configuration](configuration.md#how-a-row-fills-the-width) says how instruments that fill share the spare columns).

An instrument draws at most one bar. Its argument must have one identity across the top level and every threshold, including each state's `format`, `active` and `inactive`. Whitespace between tokens does not change that identity, so `$bar( contextPercent )` is the same bar as `$bar(contextPercent)`. Otherwise the tokens' spellings and order decide it: reordered calculations are different even when algebra would make them equal, and `100` differs from `100.0`. A different argument in another state is refused, and a second bar in one format is refused whatever it calculates. A space before the opening parenthesis, as in `$bar (contextPercent)`, is refused too, as is a modifier directly after a bar.

The filled part takes the colour your settings give the fill: the theme's `warning` from 70% and its `error` from 90% unless you write a `thresholds` list of your own, and whatever colour you name for the percentages you choose ([Thresholds and the fill](configuration.md#thresholds-and-the-fill)). The bar's track is the instrument's `style` plus `dim`, and nothing you set for a fill reaches it.

## The timed piece

`$timed(name, seconds)` shows the variable it names for `seconds`, counted from the moment that variable's value changed, and then hides it. `$timed(notice, 8)` shows the notice for eight seconds; `$timed(model, 5)` shows the model for five seconds after you switch model. Any of [Jefferson's variables](instruments.md#the-shared-variables) may be timed, and any instrument may write one.

The seconds are a whole number from 1 to 60, written with no leading zero, after one comma and one space. Nothing else goes between the parentheses: no second name, no second number, and no `|` inside them.

The piece hides alone. The rest of the format and the label stay, so an instrument labelled `LLM:` with the format `$model $timed(notice, 8)` reads `LLM: claude-opus-4` once the notice's eight seconds are up. Two things at the edges belong to the format: the whitespace a hidden piece leaves at the start or the end of the text does not render, as a format's own outer whitespace does not, and when everything a format writes is a timed piece that hid, the whole instrument renders nothing — label and gap included.

A value that changes restarts the count, so a newer notice shows for its own seconds from its own arrival. One format may hold more than one timed piece, and each counts from the variable it names. A value the session has not changed since it started counts from the moment the footer was installed, so a piece timed over such a value hides shortly after startup.

A chain after `)` is read as one written after the variable the piece names: `$timed(notice, 8)|accent` colours the piece, and `$timed(path, 5)|relative` shows the relative form. The names are read in the one order [Colours](#colours) gives.

A bar is the other visual a format may write, and the two sit in one format together: while the piece shows, the bar takes the columns the piece leaves, and once the piece has hidden at the format's edge the bar takes them all.

## Styles

`style` uses pi's `ThemeStyle`. `fg` takes a foreground theme colour token, `bg` takes a background one, and either can take a colour that pi's parser accepts. The six boolean attributes are `bold`, `dim`, `italic`, `underline`, `inverse` and `strikethrough`, and each is also a modifier.

`bg` is not a modifier: a background colour belongs to `style`. A foreground colour may be one ([Colours](#colours)), and it replaces the `fg` of the text it attaches to while everything else `style` sets stays. An attribute modifier only adds to what `style` sets.

A variable can own a foreground colour, and that colour replaces a configured `fg` on that variable's text only. A configured `bg` and the boolean attributes stay, and the label and the rest of the text keep the instrument's `fg`. A colour the format names for that variable beats the variable's own colour, and then the variable's is not asked for ([Colours](#colours)). `$thinking` owns one: it takes the foreground pi gives the thinking rules on the input box for the current level, the theme's `thinkingOff` through `thinkingMax` token, read when the footer renders, in whatever instrument writes `$thinking`. `$notice` owns `warning`. An extension's variable can own one too.

## Composed formats

A variable can be composed. Rather than one text, it has a set of formats, one for each kind of thing it shows, and the reading that picks the kind hands the chosen text to the variable. `$notice` is one, and an extension may declare its own. When there is nothing to compose, the variable has no value, so a format that names it renders nothing, label included, and a format that leaves it out renders as usual.

Any instrument may name `$notice`, as it may name any shared variable. A format that writes `$notice` alone shows the notice until a newer one replaces it, and `$timed(notice, 8)` hides it after eight seconds ([The timed piece](#the-timed-piece)). The `notice` instrument is only the one that shows it by default.

A kind's format is plain. It names the values that belong to the set, and it takes no modifier, form, visual or calculation — a colour included. Styling belongs to the instrument: `style` styles the composed variable as it styles any other, and the instrument's own format colours it like any other text.

The two sets of variables do not mix. A kind's format names the set's values, such as `$tokens`. The instrument's format names the composed variable, such as `$notice`. Each is refused in the other's place. The values belong to that one composed variable and are no shared name: `$tokens` in a notice kind's text is the notice's own count, and no shared variable is called `$tokens` ([Notices](notices.md#the-words-are-yours)).

The `formats` option rewrites the text of one kind at a time. [Notices](notices.md) lists the kinds of `notice`. An instrument from another extension offers `formats` only when its extension says so.

## The formats a flag picks

An instrument whose formats name a provider's flag takes two more formats, `active` and `inactive`, and the latest value the provider reported picks between them ([Configuration](configuration.md#active-and-inactive)). They are formats in everything the rest of this page says: a modifier, a colour, a form, `$bar(...)`, `$timed(...)` and `$calc(...)` all work in them as they work in `format`. A state's colour belongs in that state's own format, because one `style` covers both:

```json
{
  "instruments": {
    "recallState": { "format": "$taiknr.recallRunning", "active": "deciding|warning", "inactive": "idle" }
  }
}
```

While the flag is true the instrument renders `deciding` in the theme's `warning` foreground, and `idle` keeps the instrument's own style.

## What Jefferson refuses

Jefferson refuses a format with:

- a bare `$` (write `\$` for a literal dollar);
- a name after the pipe that is neither a modifier Jefferson implements nor a foreground colour of the theme;
- two number formattings that cannot both apply: two of `currency`, `percent`, `bytes` and `duration`, two of `compact` and `long`, two of `round` and `decimal`, `compact` or `long` beside `bytes` or `duration`, and `accounting` beside another style or beside `compact` or `long`;
- a form on a variable that has none, or in a place where a form cannot go;
- a second dot and a name after it, because a variable carries at most one namespace;
- `$jefferson.x`, because a bare name is the only spelling of Jefferson's own;
- a `$name` nothing provides, or a name in an extension's namespace that extension does not provide;
- a calculation Jefferson cannot read: an empty or unclosed `$calc(...)`, a space before its `(`, an unsupported operator or nested parentheses, a unary or misplaced operator, two operands with no operator, a dollar sign, backslash, pipe or comma inside it, a malformed decimal or name, a literal with no finite value, or a literal zero divisor;
- a bar that is not `$bar(...)` holding one calculation: a bare `$bar`, an empty or unclosed argument, a space before its `(`, a malformed calculation, or a modifier directly after it;
- a second bar in one format, or a different bar argument across an instrument's states, compared by token spelling and order with whitespace ignored;
- a timed piece that is not `$timed(name, seconds)`: a bare `$timed`, an empty or unclosed argument, a space before the comma or none after it, a second argument, seconds outside 1 to 60, or seconds written with a leading zero;
- `$timed(...)` over a variable another extension provides, because such a variable carries no last change to count from;
- a modifier with nothing before it;
- a modifier, visual or calculation inside a kind's format, `$timed(...)`, `$bar(...)` and `$calc(...)` alike.

For one of Jefferson's instruments, the footer then renders the default row, and one warning names the fault ([Configuration](configuration.md#what-a-rejected-configuration-file-renders)). For an instrument from another extension, only that instrument is refused ([Configuration](configuration.md#an-extensions-instrument)).
