# Research: prior art and platform for custom instruments

Read-only research. No design is proposed. Owner rulings (`owner-rulings.md`) bind; they are only used here to say where prior art agrees or differs.

## 1. Prior art: user-composed segments from shared, namespaced variables

| Tool | How a segment is defined | Variable naming / namespacing | How a bar/gauge takes its value | Unknown variable |
|---|---|---|---|---|
| **Starship** | A module (`[name]` table) has a `format` string. User-defined modules are `[custom.<name>]` with `command`, `when`, `format`, `style`, `symbol`. Top-level `format` composes modules via `$module`. | `$name`, letters/digits/`_` only. Module-local variables (`$output`, `$symbol`, `$version`) are not shared between modules. Namespace by dot only for custom modules, and referencing one needs `${custom.foo}` because a bare `$` name cannot contain a dot. | No bar/gauge in the format language. Only `style` strings and `[text](style)` groups. | The formatter calls a per-module closure; unmapped names return `None`, which is empty. A `(...)` group whose variables are all empty drops entirely. `custom.rs` has `_ => None`. |
| **tmux** | `status-left`, `status-right`, `status-format[]` are format strings. | `#{var}`; flat namespace of built-ins plus user options (`@name`) and env vars. `#S` style short aliases. | No gauge. Numeric tools: `#{e|*|f|4:5.5,3}` arithmetic, `#{=5:var}` truncate. | `format_find` returns NULL, logged as "format '…' not found", and the value becomes the empty string (`format.c`). Conditional `#{?var,a,b}` treats a missing or zero variable as false. |
| **Oh My Posh** | A segment has `type`, `style`, `foreground`, and a `template` (Go `text/template` plus sprig). | `.Prop`; global props (`.Folder`, `.Code`), `.Env.X`, user `.Var.X` from the config's `var` block, and cross-segment `.Segments.Git.HEAD`. Segments get an `alias` to disambiguate. A segment must be in the config for its properties to be populated. | No gauge in the template language. Pipes and functions (`{{ trunc 5 .Text }}`) exist; style via `<b>…</b>`/`<d>dimmed</d>` tags. | Go template semantics. A field missing on a struct is a template error (the tests have `ShouldError` cases). Missing map keys render `<no value>` by default. I did not verify OMP's exact error rendering; treat this cell as unconfirmed. |
| **zentui 0.34.0** (`~/.pi/agent/npm/node_modules/pi-zentui`, `docs/footer-format.md`) | `components.footer.styles.starship.format` / `compactFormat` template strings. | `$name` or `${name}`, flat, built-ins such as `$model`, `$context`, `$git_branch`. Third-party publisher values are mapped by the user in `variables: { "quota": "@scope/usage:quota" }`. These are aliases to a local simple name, and cannot shadow built-ins. | None in templates. A context gauge exists but only as a built-in option (`[█░░░░] 11%/372k`). | "Unknown variables render empty"; "Missing values are empty; conditional groups remove associated optional text." Conditional groups `( … )` as in Starship. |

Notes:
- Starship, zentui and tmux all resolve unknown names to empty, not an error. None of the four rejects an unknown name at settings load (OMP's behaviour is unconfirmed). This is a difference from the ruling that a nonexistent name rejects.
- Namespacing: only Starship (`custom.<name>`) and zentui (publisher key behind a local alias) have it, and both keep provider values behind a different spelling from built-ins. Starship needs `${…}` for the dotted form. zentui avoids the dot by aliasing. The ruling's `$taiknr.tokensWithheld` is a direct dotted form with no braces and no alias, which neither tool does.
- Modifiers: no tool uses a `|modifier` chain. In zentui, `|` is literal text. In i3status-rust (below), `|` means fallback alternatives. tmux uses prefixes (`#{=5:var}`), OMP uses Go pipes.

## 2. Prior art: parameterised placeholders (`$bar(x)`)

- **i3status-rust**, the closest match: formatter call syntax `<variable>.<formatter>(<args>)`, e.g. `$title.str(min_w:10, max_w:20)`, `$percentage.bar(width:8)`. Defaults: bar width 5, `max_value` 100, `vertical` false. The variable comes first and the call is applied to it. Docs: <https://docs.rs/i3status-rs/latest/i3status_rs/formatting/index.html>. Source behaviour (`bar.rs`): the value is `(val / max_value).clamp(0,1)`. So **out-of-range clamps**, like the ruling. A non-number gives `FormatError::IncompatibleFormatter`, an error that fails that block, not "draws 0". A missing placeholder gives `PlaceholderNotFound`, handled by `|` fallbacks (`$percentage|N/A`).
- **tmux**: modifiers inside the braces, before the variable: `#{=5:pane_title}`, `#{=/5/...:pane_title}`, `#{e|*|f|4:5.5,3}`, `#{?cond,a,b}`, `#{m:*foo*,#{host}}`. This is parameterised but prefix-style, with `:` and `,` separators, and `#,` and `#}` escapes.
- **Oh My Posh / Go templates**: function-call syntax inside `{{ }}`: `{{ trunc 5 .Text }}`, `{{ secondsRound 3600 }}`.
- **Starship**: no call syntax. `[text](style)` is the only parameterised construct, and its `( )` holds a style, not an argument. Because `( )` is also its conditional group delimiter, a `$name(` form would collide with conditionals there. zentui inherits the same `( … )` conditional grouping, so the same collision applies to `$bar(contextPercent)` in a zentui-like grammar. Jefferson's own grammar for conditionals is not covered by this research.
- **Waybar** (format `{percent}` with a separate `format-icons` array) and **Polybar** were not checked.

## 3. pi 1.4.0 API: session data beyond what Jefferson already reads

Package: `node_modules/@earendil-works/pi-coding-agent` 1.4.0 (`dist/core/extensions/types.d.ts`, `session-manager.d.ts`, `footer-data-provider.d.ts`, `agent-session.d.ts`).

Jefferson currently reads (grep of `extensions/`): `ctx.cwd`, `ctx.mode`, `ctx.model`, `ctx.thinkingLevel`, `ctx.getContextUsage()`, `ctx.isProjectTrusted()`, `ctx.modelRegistry.find`, `ctx.sessionManager.{getBranch,getEntries,getLeafId,getSessionId,getSessionName}`, `footerData.{getGitBranch,getExtensionStatuses,onBranchChange}`.

Exposed by pi 1.4.0 but not read by Jefferson:
- `footerData.getAvailableProviderCount()`: the number of providers with available models (`ReadonlyFooterDataProvider` picks `getGitBranch | getExtensionStatuses | getAvailableProviderCount | onBranchChange`).
- `ctx.scopedModels`: a read-only list of scoped models (`--models` / `enabledModels`).
- `ctx.isIdle()`, `ctx.hasPendingMessages()`, `ctx.signal`: agent state (streaming or idle, queued messages).
- `ctx.getSystemPrompt()`.
- `ContextUsage` fields: `tokens` (nullable), `contextWindow`, `percent` (nullable). Jefferson's `$contextTokens/$contextWindow/$contextPercent` map to these.
- `ReadonlySessionManager` also offers `getCwd`, `getSessionDir`, `getSessionFile`, `getLeafEntry`, `getEntry`, `getLabel`, `buildContextEntries`, `buildSessionProjection`, `getHeader`, `getTree`. Of these, `getSessionFile`/`getSessionDir`, `getHeader` and `getTree` could source new variables (file path, session start time and parent session, branch structure). I did not check what `getHeader` contains.
- `ExtensionAPI` (`pi.*`): `getSessionName()`, `getThinkingLevel()`, `getActiveTools()`, `getAllTools()`, `getCommands()`, `getSettings()`, `getFlag()`, `getMcpServers()`.
- Events with useful payloads: `model_select`, `thinking_level_select`, `turn_end`, `message_end`, `agent_start/end/settled`, `tool_execution_*`. Turn and tool counts and timing are derivable by event subscription.

Not exposed to extensions:
- `AgentSession.getSessionStats()` (`SessionStats`: `userMessages`, `assistantMessages`, `toolCalls`, `toolResults`, `totalMessages`, `tokens.{input,output,cacheRead,cacheWrite,total}`, `cost`) is on the internal `AgentSession` class only. The footer provider doc comment says to compute token stats from `ctx.sessionManager.getEntries()`, which is what Jefferson does. Message and tool-call counts are derivable from entries too.
- `FooterDataProvider` internals (`setExtensionStatus`, etc.) are marked internal and are excluded from the read-only type.

Conclusion: the tokens, cost, context, model, thinking, name, git and statuses set is complete against what pi exposes. The unread leftovers are small: provider count, scoped models, idle/pending state, session file path, tool/command lists, and session header/tree data.

## Gaps and unverified
- Oh My Posh's behaviour for an unknown template field was not confirmed from source.
- The Waybar and Polybar format languages were not examined.
- zentui version read is 0.34.0 (the installed copy); its README/docs are the source, and I did not read its source code.
- `SessionHeader` field contents were not inspected.
- Starship `string_formatter.rs` was fetched, but the unknown-variable conclusion rests on `custom.rs` as shown in search results plus the documented "all variables empty ⇒ group hidden" rule, not on running Starship.

## Sources
- Starship config (format strings, custom commands): <https://starship.rs/config/>, <https://github.com/starship/starship/blob/master/docs/config/README.md>
- Starship `custom.rs`: <https://github.com/starship/starship/blob/e4d218f0/src/modules/custom.rs>; `string_formatter.rs`: <https://docs.rs/starship/latest/src/starship/formatter/string_formatter.rs.html>
- tmux `tmux.1` FORMATS and `format.c`: <https://github.com/tmux/tmux>
- Oh My Posh templates: <https://ohmyposh.dev/docs/configuration/templates>
- i3status-rust formatting: <https://docs.rs/i3status-rs/latest/i3status_rs/formatting/index.html>; `bar.rs`: <https://github.com/greshake/i3status-rust/blob/master/src/formatting/formatter/bar.rs>
- zentui: `~/.pi/agent/npm/node_modules/pi-zentui/docs/footer-format.md`, `README.md`
- pi 1.4.0 typings under `node_modules/@earendil-works/pi-coding-agent/dist/core/`
