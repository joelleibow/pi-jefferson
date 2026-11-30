# Owner Rulings

Joel's rulings for this change, quoted and dated. They bind, and they are newer than every other artifact in this change directory.

## 2026-11-07: The card

*"the ability to create custom instruments from all variables and visualizations like $bar would be an added benefit"*. His example, refused at the time: an instrument named `llm` with the format `$model via|dim $provider 🤔 $thinking|capitalize`.

## 2026-11-30: The Explore session

- **The goal.** *"I think that the next valuable feature is to allow variable usage across instruments so folks can build custom instruments. This may actually alleviate the need for our defaults but they also may still be nice to have for folks who don't want to muck with the lower level abilities."*
- **The model: data, rows, instruments.** *"That is a custom instrument. An instrument, defined in the config that doesn't collide with any others that uses data from anywhere. Thinking of it as jefferson provides a few things. Data, variables holding information about the current pi session, available for display and instruments. Footer rows, rows that act responsive-ish for displaying data jefferson provides. Finally, instruments, composable items that can be used to compose multiple pieces of data into an something that the foorter rows can display."*
- **Variables are namespaced by who provides them.** *"Exactly the same way we did the instruments that taiknr is providing to jefferson. namespacing for where it's coming from."*
- **Everything after the name stays.** *"Remember that $model can have modifiers added via `|`. `$model|dim|modelColor|capitalize`. We have built something that extensive for users thus far. Now we're just shifting it to allow `$taiknr.tokensWithheld|warning` and the like."*
- **A dot joins the name only when a letter or digit follows it.** Offered: `$taiknr.tokensWithheld|warning` is the variable `taiknr.tokensWithheld`; `on $model.` is `model` then a full stop; `$model\.x` is `model` then the text `.x`. Joel: *"Yep. That's great!!!"*
- **One level; no `pi` namespace.** *"Let's also say that we aren't going to have variables any deeper than 1 level for this. Also, there's no `pi` namespace. That's just the default. stick to jefferson and whatever a provider declares as their name."* **`$name` is Jefferson's own data; `$provider.name` is a provider's.**
- **Provider namespacing, not grouping; simplest for users first.** After comparing `$taiknr.tokensWithheld` with `$context.taiknr.tokensWithheld`: *"I'd like to keep as simple as possible for users first, providers second. Based on that I think we go with provider namespacing, right?"* Confirmed.
- **Jefferson's shared names.** Offered the list below and that a notice kind's own values (`$tokens`, `$cost`, `$idle`, `$blocks`, describing one event) stay local to the kind's formats. Joel: *"That's perfect!"*

  | Instrument | Today | Shared name |
  |---|---|---|
  | `model` | `$provider`, `$model` | unchanged |
  | `thinking` | `$level` | `$thinking` |
  | `context` | `$tokens`, `$window`, `$percent` | `$contextTokens`, `$contextWindow`, `$contextPercent` |
  | `tokens` | `$input`, `$output`, `$cacheRead`, `$cacheWrite` | `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens` |
  | `tokens` | `$totalTokens` | unchanged |
  | `cost` | `$cost` | unchanged |
  | `session` | `$name` | `$sessionName` |
  | `path`, `branch`, `status`, `notice` | `$path` (forms `base`, `absolute`, `relative`), `$branch`, `$status`, `$notice` | unchanged |

  `$bar` is a visual, not data.
- **A clean break.** Asked whether old names reject or keep working for a while: *"No one is using this and we're pre 1.0.0. Breaking changes allowed."*
- **`$bar(x)` names what the bar draws.** *"How awful would it be if I said that `$bar` gets changed to `$bar(percentConsumed)` so that anyone can make a bar show any amount of "fullness" of whatever they desire?"* Then: *"should the argument to bar be required to be a number that's less than 100? Yes."*
- **A value that isn't a number draws 0.** *"If the value isn't a number it's 0"* (typed "09", then *"err... 0"*).
- **`$bar` of a variable that is never a number draws empty.** Asked whether `$bar(model)` rejects the settings at load or draws an empty bar: *"That's an empty bar"*. A name that does not exist at all is still an unknown variable and rejects like any other.
- **Out of range clamps.** Asked whether a value above 100 keeps drawing full and below 0 empty: *"yeah"*. Thresholds compare against the number the bar draws.
- **The shipped instruments stay, built like custom ones.** Asked whether they stay, written the same way a user's custom instrument would be: *"Yes. I think that's the right decision"*.

## 2026-11-30: Michael's orientation questions

- **Q1: Jefferson alone; taiknr later.** Offered (a) update taiknr and Joel's own settings in this work, (b) Jefferson alone, with taiknr updated later on its own card and its rows showing placeholders until then, (c) Jefferson accepts taiknr's old shape for a while. Michael recommended (a). Joel: *"B for 1."* **This change touches Jefferson only. Taiknr's move to the new shape is a separate card; until it ships, taiknr's instruments do not register and its rows show placeholders. Joel's live check uses Jefferson's own instruments.**
- **Q2: any instrument that draws `$bar(x)` takes thresholds, and they watch `x`.** Offered (1) any instrument drawing `$bar(x)` takes thresholds and they watch `x`; thresholds on an instrument with no bar reject the settings, (2) the same plus a setting naming what thresholds watch, (3) keep the 2026-11-25 rule (context only, plus providers that opt in). Michael recommended (1). Joel: *"2 is 1."* **This retires the 2026-11-25 sentence "If someone sticks a bar into an instrument besides any that are context-specific then it is just the default bar."**

## 2026-11-30: The council's one owner question

- **A timed visual, not a notice setting.** Michael's council ruling asked where a notice's visible `seconds` live once any instrument can show `$notice` (only `notice`; any instrument, one value per file; each its own). Joel set all three aside: *"Really what was should have here is another visual that has the ability to show and hide itself based on a configured number of seconds. That visual can be used for $notice or anything else the user wants to use it for. It should act just like `$bar(percentConsumed)`. `$showAndHide(8)`. This is probably a refactor but it's far more flexible and aligned with a vision already out there."* Offered the shape `$showAndHide(notice, 8)`: shows the named variable's text for 8 seconds after its value changes, then hides it. **`seconds` leaves the `notice` instrument; the timed visual takes a variable and a number of seconds.**
- **Only that piece hides.** Asked whether the whole instrument (label included) hides when the time runs out, or only that piece, so `$model $showAndHide(notice, 8)` keeps showing the model: *"#2"*. **When the time runs out, only the `$showAndHide(...)` piece renders nothing; the rest of the format, and the label, stay.**
- **The visual keeps its existing name.** Asked *"Isn't $showAndHide the timed visual?"* and told yes (`components/visuals/timed.ts`, function `timed`), Joel: *"Then use whatever name exists, so long as it's comprehendable."* **The format spells it `$timed(variable, seconds)`, e.g. `$timed(notice, 8)`.**

## 2026-11-30: The split

- **Split the change, and see each part through.** After the task list's readiness review reached five rounds with no clean round (findings 30, 28, 19, 18; ten serious in round 5), the conductor recommended splitting the change into (1) shared variables, the renames, the namespaced names and the provider contract, and (2) custom instruments, `$bar(x)` and `$timed`, built on part 1. Joel: *"split it as you see fit. See each split through to completion"*. **The conductor decides the cut. Each part is its own OpenSpec change with its own readiness review, build, validation, release and live check; part 1 merges first.**

## 2026-11-30: A command that lists the variables

- **Add it to this change.** Asked whether any way exists to see every variable, and offered a `/jefferson` command that prints them: *"Let's do that as part of this change. A quick command added as you described. If they could be grouped by namespace that would be perfect."*
- **The second column is each variable's current text.** Told the extension contract carries no description, and offered the current value for every variable: *"Yeah. That makes perfect sense. We should go with that."*
- **One table per namespace.** *"Maybe instead of a single table we should have one per provider's namespace and include the provider's variable in the header and then the header row with Variable... Shows?"* So: a "Jefferson" table first; then one table per extension, headed with its namespace (e.g. `$taiknr`), each with a `Variable` / `Shows` header row; extensions in registration order.
- **Instructions are for extensions' variables only.** *"No no. Those instructions should be for the provider variables and how to use those properly. The defaults are sort of self explanatory"*. Approved text (*"Perfect!"*), shown between Jefferson's table and the first extension's, and only when some extension registered variables:

  ```
  Variables from other extensions
  Write an extension's variable with its name in front, as each table shows: $taiknr.contextTokens.
  Modifiers and theme colours follow it like any other variable: $taiknr.savingDollars|warning.
  $bar(...) draws any of them that holds a number: $bar(taiknr.contextPercent).
  An instrument that names one waits until that extension loads, and shows nothing until then.
  ```

  The command is `/jefferson variables`.
- **`/jefferson` itself shows the variables.** Told that plain `/jefferson` only reports whether the footer is installed and how many rows it has: *"That one line isn't all that useful to anyone 🤷 I'd make the default without args show the variables. It can include the status line if it is helpful somehow"*. **`/jefferson` prints the variable tables; the one-line row report retires. When no footer is installed, it gives the existing "no statusline footer is installed" message instead, the only part of the old line worth keeping.**
