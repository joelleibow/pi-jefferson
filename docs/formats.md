# Formats

An instrument's `format` is plain text with variables placed in it. It is not Markdown. Jefferson replaces each variable with its value, already formatted, and renders the text.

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

- A bare name such as `$model` is Jefferson's. [Instruments](instruments.md#the-shared-variables) lists the seventeen names it provides.
- A name with one dot is an extension's: `$taiknr.saved` is the variable `saved` of the extension named `taiknr`. That extension's documentation lists its names.

A dot joins a name only when a letter or a digit follows it, so the dot is text when nothing nameable comes after. `on $model.` renders the model and a full stop, and `$model\.x` renders the model and `.x`. A second dot and a name after it is a second namespace, and Jefferson refuses it: a variable carries at most one. `$jefferson.x` is refused too, because a bare name is the only spelling of Jefferson's own.

When a variable the format names has no value yet, the instrument renders nothing, label included. A variable the format does not name has no effect.

An extension may register after your footer first renders. Until it does, an instrument whose format names one of its variables is held: it renders as `blank`'s placeholder, and one warning after startup reads `pi-jefferson: <path> "model" names v2, which has not registered`. It renders its own text from the next render on once the extension registers. Once that extension has registered, a name it does not provide is refused like any unknown name.

### The names

Seventeen variables are Jefferson's, and [Instruments](instruments.md#the-shared-variables) lists them with the datum each one shows. Nine of them also carry a number, which is what a [bar](#the-bar) draws; the other eight show text alone.

### Upgrading from an earlier release

Nine names were renamed, and their old spellings are refused. Jefferson keeps no alias, so a configuration file that writes one is refused at its first old name.

| Retired | Now |
| --- | --- |
| `$level` | `$thinking` |
| `$tokens`, `$window`, `$percent` | `$contextTokens`, `$contextWindow`, `$contextPercent` |
| `$input`, `$output`, `$cacheRead`, `$cacheWrite` | `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens` |
| `$name` | `$sessionName` |
| `$bar` | `$bar(name)` ([The bar](#the-bar)) |

The other eight names kept their spelling. A notice kind's text still writes `$tokens`, `$cost`, `$idle` and `$blocks`, and those are the notice's own values rather than shared names ([Notices](notices.md#the-words-are-yours)).

## Special characters

`$` and `|` are the format's two special characters. A backslash makes the character after it plain text: `\$`, `\|` and `\m` render `$`, `|` and `m`. A backslash with nothing after it stays a backslash. So `a\b` renders `ab`, and `$idle\m` in a notice kind's text renders the minutes with an `m` straight after them.

Jefferson turns each control character in a format into a space, then removes the whitespace at the start and the end. Whitespace inside the format is text.

## Forms

Some variables have named forms. A form gives you a different piece of the same value, and it comes directly after its variable, before any modifier. A form belongs to its variable, so a variable another extension provides may declare forms of its own:

| Path form | Renders |
| --- | --- |
| `$path` or `$path\|base` | The directory's own name: `pi-jefferson` |
| `$path\|absolute` | The whole directory: `/Users/joelleibow/Projects/pi-jefferson` |
| `$path\|relative` | The directory under your home directory: `~` for home itself and `~/Projects/pi-jefferson` below it, and the whole directory anywhere outside home |

A form is not a modifier: it picks which text arrives. Jefferson applies the form first and the modifiers after it, so `$path|relative|capitalize` capitalizes the relative text, and `$path|bold` renders the directory's own name in bold.

A form may follow only a variable that has it, once, and before anything else. `$model|base` is refused, because `model` has no forms. So is a form written anywhere else.

## Modifiers

A `|name` after a variable, or after plain text, modifies that text. Modifiers chain, and they apply in the order the format writes them. After plain text, a modifier covers the run of non-whitespace characters directly before it, so each word of a phrase takes its own modifier:

```
🧠 $model via|dim $provider|capitalize
```

Here `via` renders dim, and the provider's value is capitalized.

| String modifier | Effect |
| --- | --- |
| `capitalize` | Upper-cases the first character and leaves the rest alone: `high` becomes `High` |
| `upper` | Upper-cases the whole value: `high` becomes `HIGH` |
| `lower` | Lower-cases the whole value: `HIGH` becomes `high` |

Six more modifiers set pi's text attributes: `bold`, `dim`, `italic`, `underline`, `inverse` and `strikethrough`. An attribute modifier only adds: `$model|bold` renders bold even where the instrument's `style` sets `bold: false`, and nothing in a format switches an attribute off. A colour is the other kind of modifier, and it sets the foreground of the text it attaches to ([Colours](#colours)).

### Colours

A `|name` may also be a foreground colour of the theme you are running. `$model via|muted $provider|toolDiffRemoved` renders the model in `toolDiffRemoved` and the word `via` in `muted`.

The names belong to pi, not to Jefferson. A colour is a name of the theme's foreground slot, spelled as pi spells it, so `|Accent` is not `|accent`. Jefferson keeps no list of the names: it asks the theme you are running, so a name is whatever that theme carries, and pi's own documentation is where it names them. A colour renders as its theme draws it, and Jefferson adds nothing. So a colour a theme draws faint looks faint here too: `|muted` does on pi's system theme.

Only a foreground colour is a modifier. A background colour, such as `selectedBg`, is refused, and so is a name the theme does not have.

A name after the pipe is read in one order. Directly after a variable, the first name may be one of that variable's forms ([Forms](#forms)). After that come the modifiers Jefferson implements, and then the theme's foreground colours. So `|dim` is the faint attribute, never the theme's `dim` colour, which is reached through the instrument's `style`. And `$path|relative|accent` renders the relative path in `accent`, because the form comes first.

A colour stacks with the rest of its chain: `$provider|accent|bold` and `$provider|bold|accent` both render the value in `accent` and bold. When one text carries two colours, the later one wins.

A colour is the strongest colour there is. It beats both the instrument's `style` foreground and the colour the variable owns ([Styles](#styles)). A label has no format, so only `style` colours it. `$bar(name)` takes no modifier, so it takes no colour, and a kind's text in `formats` is plain, so a colour in one is refused.

A colour needs Jefferson 0.15.0 or later. An earlier release refuses the format that names one, as it refuses any name it does not implement.

## When a pipe is a modifier

A `|` begins a modifier only when a name follows it directly. So `10|20` and `$model|_x` both begin a modifier, and a name that is neither a modifier Jefferson implements nor a foreground colour of the theme is refused.

Followed by anything else, the pipe is just a pipe: a space, the end of the format, `$`, another `|`, or other punctuation. So `$model | $provider` renders `claude-opus-4 | anthropic`.

To put a pipe directly before a name, write `\|`.

The escape changed meaning in an earlier release. A format written `\|` used to render `\|`, because a backslash before anything except `$` was a literal backslash. It renders `|` now.

## The bar

`$bar(name)` draws a bar of the variable it names. `$bar(contextPercent)` fills the track as far as the context window is used, and `$bar(cost)` fills it as far as the session's dollars go. Any variable may be named, and any instrument may draw one. A bar is a visual rather than a variable: it is not in [the shared set](instruments.md#the-shared-variables), and it carries neither a form nor a modifier.

The number comes from the variable itself, never from its text, so `$bar(contextPercent)` fills to the reading behind the `43.2%` the format prints and not to that rounded text. A value that is no number draws 0: `$bar(model)` draws its whole track unfilled, in `dim`, and the rest of the instrument renders. A value below 0 fills nothing and a value above 100 fills the track, because the number is clamped to 0–100 before anything reads it, and the drawing and the threshold that picks the state read the same clamped number.

The bar takes the width the rest of the format leaves, and it shrinks to nothing when none is left. An instrument whose format in force holds a bar fills the row, and the bar can come and go with the percentage: a threshold whose own format adds or drops it starts or ends that fill there ([Configuration](configuration.md#how-a-row-fills-the-width) says how instruments that fill share the spare columns).

An instrument draws at most one bar, and every format of it names the same variable — the top level's and each threshold's own. Two different names are refused. One variable name goes between the parentheses and nothing else: no space, no comma, no second name. A bare `$bar` is refused, and so is a modifier directly after a bar.

The filled part takes the colour your settings give the fill: the theme's `warning` from 70% and its `error` from 90% unless you write a `thresholds` list of your own, and whatever colour you name for the percentages you choose ([Thresholds and the fill](configuration.md#thresholds-and-the-fill)). The bar's track is the instrument's `style` plus `dim`, and nothing you set for a fill reaches it. A known variable with no number to draw, such as `$contextPercent` with no estimate from the host, draws the unfilled, dim track. A variable whose text is unknown renders nothing, label included, as any name the format writes does.

## Styles

`style` uses pi's `ThemeStyle`. `fg` takes a foreground theme colour token, `bg` takes a background one, and either can take a colour that pi's parser accepts. The six boolean attributes are `bold`, `dim`, `italic`, `underline`, `inverse` and `strikethrough`, and each is also a modifier.

`bg` is not a modifier: a background colour belongs to `style`. A foreground colour may be one ([Colours](#colours)), and it replaces the `fg` of the text it attaches to while everything else `style` sets stays. An attribute modifier only adds to what `style` sets.

A variable can own a foreground colour, and that colour replaces a configured `fg` on that variable's text only. A configured `bg` and the boolean attributes stay, and the label and the rest of the text keep the instrument's `fg`. A colour the format names for that variable beats the variable's own colour, and then the variable's is not asked for ([Colours](#colours)). `$thinking` owns one: it takes the foreground pi gives the thinking rules on the input box for the current level, the theme's `thinkingOff` through `thinkingMax` token, read when the footer renders, in whatever instrument writes `$thinking`. `$notice` owns `warning`. An extension's variable can own one too.

## Composed formats

A variable can be composed. Rather than one text, it has a set of formats, one for each kind of thing it shows, and the reading that picks the kind hands the chosen text to the variable. `$notice` is one, and an extension may declare its own. When there is nothing to compose, the variable has no value, so a format that names it renders nothing, label included, and a format that leaves it out renders as usual.

`$notice` is shown by the `notice` instrument alone for this release, because the notice's visible time is wired to that instrument: another instrument whose format names `$notice` is refused rather than left unable to show it.

A kind's format is plain. It names the values that belong to the set, and it takes no modifier and no form — a colour included. Styling belongs to the instrument: `style` styles the composed variable as it styles any other, and the instrument's own format colours it like any other text.

The two sets of variables do not mix. A kind's format names the set's values, such as `$tokens`. The instrument's format names the composed variable, such as `$notice`. Each is refused in the other's place. The values belong to that one composed variable and are no shared name: `$tokens` in a notice kind's text is the notice's own count, and no shared variable is called `$tokens` ([Notices](notices.md#the-words-are-yours)).

The `formats` option rewrites the text of one kind at a time. [Notices](notices.md) lists the kinds of `notice`. An instrument from another extension offers `formats` only when its extension says so.

## What Jefferson refuses

Jefferson refuses a format with:

- a bare `$` (write `\$` for a literal dollar);
- a name after the pipe that is neither a modifier Jefferson implements nor a foreground colour of the theme;
- a form on a variable that has none, or in a place where a form cannot go;
- a second dot and a name after it, because a variable carries at most one namespace;
- `$jefferson.x`, because a bare name is the only spelling of Jefferson's own;
- a `$name` nothing provides, or a name in an extension's namespace that extension does not provide;
- a bar that is not `$bar(name)`: a bare `$bar`, an empty or unclosed argument, a space or a second name inside it, or a modifier directly after it;
- a second bar, or two different variables named by bars in one instrument;
- a modifier with nothing before it;
- a modifier inside a kind's format;
- `$notice` in any instrument but `notice`.

For one of Jefferson's instruments, the footer then renders the default row, and one warning names the fault ([Configuration](configuration.md#what-a-rejected-configuration-file-renders)). For an instrument from another extension, only that instrument is refused ([Configuration](configuration.md#an-extensions-instrument)).
