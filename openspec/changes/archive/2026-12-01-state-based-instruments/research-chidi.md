# Research (Chidi): prior art for Boolean / state-conditional statusline segments

Change: `state-based-instruments`. Binding context: `owner-rulings.md` R1 (user writes `active` and `inactive` formats; the most recent provider value picks one) and R2 (no provider changes). This report records prior art only. It does not propose a design.

Method: I read current official docs and man pages (links at the end). Statements marked **[inferred]** are my reading and are not stated in the docs. Where a docs page did not answer a point, it is listed under Gaps.

## 1. Per-tool findings

| Tool | Keys / mechanism | Shown before state is known | Must both states be written? | Missing state |
|---|---|---|---|---|
| **Starship** | There is no generic conditional format. Modules ship paired per-state options. `character` has `success_symbol` and `error_symbol` (format strings, with defaults), plus `vimcmd_symbol` and others. `status` has `symbol` and `success_symbol`. `battery` has `charging_symbol`, `discharging_symbol`, `full_symbol`, `unknown_symbol` and `empty_symbol`. `nix_shell` has `impure_msg`, `pure_msg` and `unknown_msg`. A `(...)` group in `format` renders nothing if all variables inside are empty. `disabled` is a module-level on/off switch, not a state switch. | Some modules have an explicit unknown option: `battery.unknown_symbol` and `nix_shell.unknown_msg`. `character` and `status` have none. | No. Every state option has a built-in default. | The default is used. `status.success_symbol` defaults to `''`, so success shows nothing. |
| **Oh My Posh** | A segment has a `template`, which uses Go `text/template`: `{{ if .X }}A{{ else }}B{{ end }}`. `if` tests for non-empty. `with` skips the block if the variable is absent. A segment is hidden when its template renders an empty string. | Nothing special. An absent value is empty, so it counts as false and takes the `else` branch. `with` or a `.Segments.Contains` check can tell "absent" from "false". | The user writes both branches in one template. Writing only `if` gives an implicit empty `else`, so the segment hides. | Renders empty, which hides the segment. |
| **tmux** | `#{?cond,a,b}`. Either branch may be empty. A multi-condition form takes an optional final default (3.6+). `0` and the empty string are false. | Docs: "an unknown or missing variable is replaced with nothing". That is empty, so false, so the `b` branch. Unknown and false are indistinguishable. | Both branches are positional. Either can be empty, so the user must write at least the comma. | An empty branch renders nothing. |
| **Powerlevel10k** | Segments have per-state parameters in the form `POWERLEVEL9K_<SEGMENT>_<STATE>_<PROPERTY>`. Examples seen: `POWERLEVEL9K_VCS_{LOADING,CLEAN,UNTRACKED,MODIFIED}_PREFIX` and `POWERLEVEL9K_CONTEXT_{DEFAULT,ROOT,REMOTE_SUDO,REMOTE,SUDO}_PREFIX`. Content can be replaced with `POWERLEVEL9K_*_CONTENT_EXPANSION`. | VCS has an explicit `LOADING` state while the status is pending. | No. Each state is configured independently. | **[inferred]** Falls back to the segment-level or global parameter. I did not find an authoritative statement of the precedence order. |
| **Waybar** | The base key is `format`. State keys are `format-<state>`. The network module has `format-ethernet`, `format-wifi`, `format-linked`, `format-disconnected` and `format-disabled`. `tooltip-format-<state>` mirrors them. `format-alt` is not a state key: a click toggles between it and `format`. A CSS class `#network.disconnected` is applied per state. | Not documented for network. | No. | Docs: `format` "is used when other formats aren't specified", so the base `format` is the fallback. An empty string hides the module ("An empty format will hide the module"). |
| **i3status** | `format_up` and `format_down` (wireless, ethernet, ipv6). Battery has `format` and `format_down`, plus `status_chr`, `status_bat`, `status_unk` and `status_full`. `run_watch` and `path_exists` have `format` and `format_down`. Some modules have `format_degraded`, `format_above_threshold` and `format_bad`. | Battery has `status_unk` (UNK). Other modules: not documented. | No. | Battery: "If any of these special status strings are omitted, the default (CHR, BAT, UNK, FULL) is used." `format_down=""` hides the output. |
| **i3blocks** | A block runs a command and prints text. Per-state output is the script's job: stdout lines give full text, short text, colour and so on, and the exit code is used for status. The config has no declarative state formats. I did not fetch the relevant man section. | n/a | n/a | n/a |
| **Polybar** | `format-<name>` is a layout of tags and `label-<name>` is the text. The network module has `format-connected`, `format-disconnected` and `format-packetloss`, with `label-connected`, `label-disconnected` and `label-packetloss`. The mpd module has `format-online` and `format-offline`. | Not documented. | No. | Each `format-<state>` has a documented default tag, for example `<label-connected> (default)`. `label-connected` defaults to `%ifname% %local_ip%`. `label-disconnected` has "Default: (none)", so it shows nothing. |
| **lualine** | There is no per-state format. A component has a `cond` function: it loads only when `cond` returns true. The `color` option may be a function, and the docs say "color functions can be used to have different colors based on state". | n/a. Nothing renders when `cond` is false. | n/a. A component is shown or hidden. An inverse state means writing a second component with the negated `cond`. | Hidden. `draw_empty = false` is the default. |

## 2. Naming conventions for the two states

- Starship: `success` / `error`, with `charging` / `discharging` / `full` / `unknown` for battery. Also `pure` / `impure` / `unknown`.
- Waybar and Polybar: `connected` / `disconnected` (Waybar also uses `disabled`, `linked`, `wifi`, `ethernet`). These are domain words attached to a single noun.
- i3status: `up` / `down`, with `degraded` / `bad` for severity.
- Polybar mpd: `online` / `offline`.
- tmux and Oh My Posh: positional or `if`/`else`, with no names for the states.
- Powerlevel10k: upper-case domain states such as `CLEAN`, `MODIFIED`, `LOADING`, `ROOT`.
- No tool in this sample uses `active` / `inactive`. Closest cases: lualine's `active` / `inactive` are about window focus, not a Boolean value. Waybar's `format-alt` is a toggle. `active` and `inactive` are Joel's names (R1), so this is only a note that they have no direct precedent here.
- On which reads clearest: the tools that name their states pair them with a domain noun (`connected` / `disconnected`, `up` / `down`). The domain-neutral pair `active` / `inactive` is paired like `online` / `offline` and `up` / `down`, so each word is the other's plain negation. **[inferred]** Ambiguity could arise in the second form, because `inactive` could be read as "not yet known" or "stale" as well as "false". Waybar and i3status avoid this by naming unknown separately (see section 3).

## 3. Unknown (no value yet) and stale

- **Explicit unknown state.** Starship has `battery.unknown_symbol` and `nix_shell.unknown_msg`. i3status battery has `status_unk`. Powerlevel10k VCS has `LOADING`. Polybar has an experimental `format-packetloss` for "connected but unreachable", and `unknown-as-up` for treating an `UNKNOWN` interface state as up.
- **Collapsed into false.** tmux treats a missing variable as empty, so false. Oh My Posh treats an absent value as empty, so the `else` branch. Waybar network and Polybar network do not document an unknown state. **[inferred]** They show a base or default format until the first poll.
- **Hidden.** An empty format hides the segment in Waybar and i3status (`format_down=""`), and in Oh My Posh (empty template). lualine hides when `cond` is false.
- **Stale values.** None of the docs I read describes marking a value as stale. The tools refresh on an interval: Waybar `interval` (default 60), Polybar `interval`, i3status `interval` and tmux `status-interval`. Starship and Oh My Posh recompute on each prompt. Stale handling is a gap in the prior art and no tool offers a staleness-triggered format in the pages I read. Powerlevel10k `LOADING` is the nearest case: it applies while an update is pending.

## 4. Do per-state keys change label or style, and how do they layer?

- **Polybar** is the clearest example. Each `format-<name>` carries its own layout and its own prefix and suffix and their colours (`format-NAME-prefix`, `format-NAME-prefix-foreground`). Each `label-<name>` has its own text and its own foreground (`label-connected-foreground`, `label-disconnected-foreground`). Unset properties fall back to defaults.
- **Waybar**: `format-<state>` changes the text. Styling is by CSS class per state (`#network.disconnected`). Shared settings (`max-length`, `tooltip`) are not per-state and stay on the base. The base `format` is the fallback.
- **Starship**: the per-state value is a format string and can embed its own style: `success_symbol = '[➜](bold green)'`, `error_symbol = '[✗](bold red)'`. So one key changes symbol and style together. `style` is also available as a base option. `battery.display` entries layer a per-threshold `style` and optional `charging_symbol` / `discharging_symbol` over the module-level symbols ("defaults to battery's `charging_symbol` option"). Other examples are `username.style_root` / `style_user`, and `kubernetes.contexts` entries that override `style` and `symbol`.
- **Oh My Posh**: the template changes text. Colour is separate and uses lists such as `foreground_templates` and `background_templates`, evaluated in order. The base `foreground` / `background` apply when no template yields a value. **[inferred]** The listed-order rule is from the sample config and I did not find its wording in the prose docs.
- **Powerlevel10k**: per-state `_FOREGROUND`, `_BACKGROUND`, `_PREFIX`, `_SUFFIX` and `_CONTENT_EXPANSION` parameters. The state-specific one wins and the unspecified ones fall back to segment-level settings (**[inferred]**, see above).
- **i3status**: per-state `format_*`, with shared colour `color_good` / `color_degraded` / `color_bad` applied by state. Labels can be changed per state (`status_chr`, and so on).
- **lualine**: `color` can be a function returning different colours per state. Text is changed by a `fmt` function. Neither is declarative per-state.
- **tmux**: a branch can contain `#[style]` directives, so text and style are written together in each branch.

Pattern across tools: the base key is the fallback and the per-state key overrides only what it names. Style is either embedded in the per-state string (Starship, tmux) or set by a separate per-state key (Polybar, Waybar CSS, Powerlevel10k). I saw no tool that makes the per-state value a bare label and requires styling elsewhere.

## 5. Differences from the assumptions in the rulings

- R1's `active` / `inactive` naming has no direct precedent in this set (section 2).
- The common precedent is a base format plus optional per-state overrides (Waybar, Polybar, Powerlevel10k, i3status). Only tmux and Oh My Posh require both branches to be written, and there it is by construction. R1 does not say whether one of the two may be omitted. See Gaps.
- Most tools do not separate "no value yet" from "false" (tmux, Oh My Posh, and apparently Waybar and Polybar). Tools that do (Starship, i3status, Powerlevel10k) name it as a third state. R1 says only that the most recent value decides, so the pre-value case is not covered by it.

## Gaps

- Waybar and Polybar: I found no documentation of what shows before the first value arrives. My statement that the base format shows is an inference.
- Powerlevel10k: I found no authoritative statement of the per-state to segment-level fallback order. Findings come from config files and an issue thread.
- i3blocks: the man page was not read in depth; the row is partial.
- Staleness: no tool in the sample documents a stale-value format.
- User-perception ("reads clearest") is my judgement. I found no usability study.

## Sources

- Starship configuration: https://starship.rs/config/
- Waybar network man page (waybar-network(5)): https://raw.githubusercontent.com/Alexays/Waybar/master/man/waybar-network.5.scd
- Polybar network module: https://github.com/polybar/polybar/wiki/Module:-network
- Polybar formatting: https://github.com/polybar/polybar/wiki/Formatting
- i3status(1): https://i3wm.org/docs/i3status.html
- i3blocks(1): https://vivien.github.io/i3blocks/i3blocks.1.html
- tmux Formats wiki: https://github.com/tmux/tmux/wiki/Formats
- Oh My Posh templates: https://ohmyposh.dev/docs/configuration/templates
- Oh My Posh segment (hiding): https://ohmyposh.dev/docs/configuration/segment
- Oh My Posh sample config: https://ohmyposh.dev/docs/configuration/sample
- lualine README: https://raw.githubusercontent.com/nvim-lualine/lualine.nvim/master/README.md
- Powerlevel10k classic config: https://github.com/romkatv/powerlevel10k/blob/master/config/p10k-classic.zsh
- Powerlevel10k prefix/suffix per state (issue 105): https://github.com/romkatv/powerlevel10k/issues/105
- Powerlevel10k parameter reference (DeepWiki, secondary): https://deepwiki.com/romkatv/powerlevel10k/4.3-parameter-reference
