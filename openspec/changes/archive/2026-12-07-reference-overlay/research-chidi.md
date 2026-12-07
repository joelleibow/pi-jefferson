# Research: pi platform facts for the `/jefferson` reference overlay

Researcher: Chidi. Read-only investigation; no design is proposed here.

Paths used below (abbreviations):

- **1.4.0** = `/Users/joelleibow/Projects/pi-jefferson/node_modules/@earendil-works/` (`pi-coding-agent`, `pi-tui`; the repo's devDependency).
- **1.7.0** = `/Users/joelleibow/.pi/agent/install/releases/1.7.0/node_modules/@earendil-works/` (what Joel runs).
- `CA` = `pi-coding-agent/dist`, `TUI` = `pi-tui/dist`. Line numbers are from the unbundled `dist/*.js` files. 1.7.0 also ships a minified `dist/bundle/`, which I did not read; I assumed the unbundled files match what runs.
- Where I say "tested", I ran `matchesKey` from each package's built code in Node.

## Short answer

The overlay surface Jefferson needs exists in both versions with the same shape. These differences matter:

1. **The overlay is told only a width, never a height.** `render(width)` is the only input. `maxHeight` truncates the bottom of what you return. A tall table has to scroll itself and read `tui.terminal.rows`.
2. **Nothing redraws on a timer.** Frames come from keyboard input, resize and `tui.requestRender()`. Live values need the overlay's own timer or event, cleared in `dispose()`.
3. **`copyToClipboard` is exported from the package root in both versions, and it is async and throws on failure.**
4. **Theme foreground names have no public list.** `THEME_TOKENS` is not exported. The running theme's `colors` getter gives all 56 token names, foreground and background mixed (49 foreground, 7 background). Both versions are identical here.
5. **`ctx.mode` and `ctx.hasUI` exist in both versions.** In RPC mode `hasUI` is true, `notify()` is forwarded, and `custom()` resolves `undefined`.
6. **1.7.0 changes `render()`'s return type to `readonly string[]`**, which matters for type-checking against the pinned 1.4.0.

## 1. `ctx.ui.custom(factory, { overlay: true, overlayOptions })`

**Signature (both).** `custom<T>(factory, options?): Promise<T>`.
- 1.4.0: `CA/core/extensions/types.d.ts:121-131`.
- 1.7.0: `CA/core/extensions/types.d.ts:137-156`.

Factory arguments: `(tui: TUI, theme: Theme, keybindings: KeybindingsManager, done: (result: T) => void)`. It returns a `Component & { dispose?(): void }`, or a promise of one.

Options:
- `overlay?: boolean`.
- `overlayOptions?: OverlayOptions | (() => OverlayOptions)`. The function form is re-evaluated by `resolveOptions()` in `showExtensionCustom`, and the result is passed to `showOverlay` once at show time (1.4.0 `CA/modes/interactive/interactive-mode.js:2312-2327`; 1.7.0 `:2497-2515`).
- `onHandle?(handle: OverlayHandle)`.
- 1.7.0 only: `blocked?: { kind, message }` (program-status reporting; see section 8).

**Component interface** (`TUI/tui.d.ts`, 1.4.0 `:68-89`, 1.7.0 `:68-94`):
- `render(width: number): string[]` in 1.4.0, and `readonly string[]` in 1.7.0.
- `handleInput?(data: string)`.
- `handleMouse?`.
- `wantsKeyRelease?`.
- `invalidate(): void` is required.
- 1.7.0 adds `capturesViewportInput?`.
- `dispose?()` is added by the `custom()` return type, not by `Component`.

**Closing.** Call `done(result)`.
- It resolves the `custom()` promise, hides the overlay (`overlayHandle.hide()`), and then calls `component.dispose?.()` inside a try/catch (1.4.0 `interactive-mode.js:2299-2316`; 1.7.0 `:2494-2530`).
- A second `done()` is ignored (`closed` flag).
- `docs/tui.md` (1.4.0 and 1.7.0, "Use custom screens and overlays") says: do not call `OverlayHandle.hide()` on an overlay made by `custom()`.
- In 1.7.0, `/reload` and session switches also remove and dispose all extension overlays (changelog 1.5.1, `CHANGELOG.md:265`), so `dispose()` should be idempotent.

**`OverlayOptions`** (identical in both; 1.4.0 `TUI/tui.d.ts:139-166`, 1.7.0 `:144-171`):
- `width` (columns or `"50%"`).
- `minWidth`.
- `maxHeight` (rows or `"%"`).
- `anchor`: `top-left`, `top-center`, `top-right`, `left-center`, `center`, `right-center`, `bottom-left`, `bottom-center`, `bottom-right`.
- `offsetX`, `offsetY`.
- `row`, `col` (absolute, or `"%"`).
- `margin` (number or `{top,right,bottom,left}`).
- `visible(termWidth, termHeight)`.
- `nonCapturing`.

**Layout rules** (`resolveOverlayLayout`; 1.4.0 `TUI/tui.js:861-949`, 1.7.0 `:955-1043`):
- Width defaults to `min(80, availWidth)`, where `availWidth = termWidth - left/right margin`.
- `minWidth` raises the width, then the result is clamped to `availWidth`. So `minWidth` cannot exceed the available terminal width.
- `maxHeight` is clamped to `1..availHeight`.
- Row and column are clamped inside the margins.

**Re-render.** `compositeOverlays` calls `component.render(width)` for every visible overlay on every frame (1.4.0 `TUI/tui.js:984-1042`, specifically `:1003`; 1.7.0 `:1078-1137`, `:1098`).
- The component is never told the height. Inside the overlay, `tui.terminal.rows` and `.columns` are readable; `TUI` declares `terminal: Terminal` in both versions.
- When `render` returns more than `maxHeight` lines, the tail is cut with `slice(0, maxHeight)` (`:1005-1007` in 1.4.0, `:1099-1101` in 1.7.0). Anything past the limit is dropped, including a footer or key hints.
- With no `maxHeight` and a very tall overlay, the position is clamped to the top margin and the lines past the bottom of the screen are not shown.

**What triggers a frame** (`TUI/tui.js`, `requestRender` at 1.4.0 `:658-668`, 1.7.0 `:746-756`):
- `requestRender()` is coalesced via `process.nextTick` then a throttle of `MIN_RENDER_INTERVAL_MS = 16`.
- After any input reaches the focused component, pi calls `requestImmediateRender()` (1.4.0 `:781-783`; 1.7.0 `:875-878`).
- A terminal resize also requests a render (`terminal.start(..., () => this.requestRender())`, 1.4.0 `:596`).
- Nothing else does. Live values need the overlay itself to call `tui.requestRender()` from a timer or event, and clear that in `dispose()`. `docs/tui.md` says the same ("invalidate the affected component and call the injected `tui.requestRender()`").
- `render` runs on every frame, so caching by width is the overlay's choice. The existing OpenRouter overlay's per-width cache would have to be keyed on the values too.

**Is the API the same in 1.4.0?** Yes. The factory signature, the `overlay`, `overlayOptions` and `onHandle` options, and `OverlayOptions` are the same. Differences are in section 8.

## 2. Keyboard

`matchesKey(data, keyId)` is exported from `@earendil-works/pi-tui` in both (`TUI/index.d.ts:23`). Key names are in `SpecialKey` (`TUI/keys.d.ts:32`, identical):
- `escape` (alias `esc`), `enter` (`return`), `tab`, `space`, `backspace`, `delete`, `home`, `end`, `pageUp`, `pageDown`, `up`, `down`, `left`, `right`, `f1`..`f12`.
- Modifiers are written `shift+tab`, `ctrl+c`, and so on.
- A single character is its own id, e.g. `"j"`.

**Tested in both versions** (legacy and Kitty-protocol byte forms):

| id | input | result |
|---|---|---|
| `up` | `\x1b[A` | true |
| `down` | `\x1b[B` | true |
| `tab` | `\t` | true |
| `shift+tab` | `\x1b[Z` and `\x1b[9;2u` | true |
| `enter` | `\r` and `\x1b[13u` | true |
| `escape` | `\x1b` and `\x1b[27u` | true |
| `j` | `j` and `\x1b[106u` | true |
| `c` | `c` | true |
| `j` | `J` (shifted) | **false** |
| `c` | `\x03` (Ctrl+C) | false |

Uppercase letters are not matched by the lowercase id. Use `shift+j`, or compare `data` directly, if uppercase should count.

**Do letters reach an overlay unmodified?** Yes.
- `handleTerminalInput` forwards the raw string to the focused component (1.4.0 `TUI/tui.js:781`; 1.7.0 `:875`).
- pi requests Kitty flags 7 (disambiguate, event types, alternate keys), not "report all keys as escape codes" (`DESIRED_KITTY_KEYBOARD_PROTOCOL_FLAGS=7` in `terminal.js`). Plain letters therefore usually arrive as the character, but can arrive as `CSI … u`. Use `matchesKey`, not `data === "j"`.
- Key-release events are dropped unless `wantsKeyRelease` is set. Key-repeat events are delivered, so holding `j` repeats.

**What pi reserves while an overlay has focus:**
- Terminal reply sequences (colour queries, cell-size, program status) are consumed first.
- Extension `onTerminalInput` listeners run before the overlay and may consume input (`addInputListener`).
- `shift+ctrl+d` is the debug key, if `tui.onDebug` is set.
- **Fullscreen mode** is the default in both versions (`docs/settings.md`: `tuiMode` defaults to `"fullscreen"`; 1.4.0 `:97`, 1.7.0 `:100`). Its viewport listener (`TUI/tui-alt-screen.js`, 1.4.0 `:536-541`) consumes `tui.altScreen.search` (default `ctrl+shift+f`) even when an overlay is focused.
- With an overlay focused, the other viewport actions (`pageUp`/`pageDown`, `ctrl+up`/`ctrl+down` prompt jumps, `ctrl+home`/`ctrl+end`, mouse wheel) are deferred to the overlay: `shouldDeferViewportInputToOverlay()` (1.4.0 `tui-alt-screen.js:476-478`).
- The 1.7.0 version of that check also honours `capturesViewportInput` on the focused component (`:486-488`).
- `docs/keybindings.md` (1.7.0, "Fullscreen") says the same.
- I found no app-level key handling (such as `ctrl+c`) in the TUI input path before the focused component; `handleTerminalInput` passes it on ("including Ctrl+C", comment at 1.4.0 `TUI/tui.js:779`). I did not trace pi's own app keybindings in `interactive-mode.js`. The default `tui.select.cancel` is `escape` and `ctrl+c`.
- Default `tui.select.*` bindings: `up`, `down`, `pageUp`, `pageDown`, `enter`, `escape`/`ctrl+c` (`docs/keybindings.md`). `keybindings.matches(data, "tui.select.up")` is the documented way, but `matchesKey` names work too.

**Over SSH:** the standalone-escape wait is 100 ms instead of 10 ms (`resolveEscapeTimeoutMs`, `PI_TUI_ESC_TIMEOUT` overrides). Escape closes a little slower there.

## 3. Scrolling a list taller than the overlay

Facts:
- No component receives its allowed height (section 1). Overlays that scroll keep their own offset and a visible-line budget.
- **`examples/extensions/overlay-qa-tests.ts`** (both versions; the scroll view is at `:464-575`) does this by hand: `scrollOffset`, `maxVisibleLines = 15` (a constant, not derived from the screen), `lines.slice(scrollOffset, scrollOffset + maxVisibleLines)`, padding to a fixed height, and a `↑n | ↓m` indicator. It sets `maxHeight` separately on the overlay options.
- **`SelectList`** (`TUI/components/select-list.js`; exported, `TUI/index.d.ts:14`): `new SelectList(items, maxVisible, theme, layout)`. `maxVisible` is the caller's number. The visible window is `startIndex = clamp(selected - floor(maxVisible/2), 0, n - maxVisible)` (`:140`), and a `(selected/total)` line is added when scrolled. In 1.7.0 it also pages via `getSelectPageIndex` (`pageUp`/`pageDown`). It has no section headings or non-selectable rows.
- **`ScrollView`** (exported, `TUI/components/scroll-view.d.ts`, both versions): `new ScrollView(component, options)`, with `scrollTo`, `scrollBy`, `scrollToStart`, `scrollToEnd`, `follow`, `scrollbar`. Options are the same in both except 1.7.0 adds `overscroll: "chain" | "contain"`. `docs/tui.md` calls it "a bounded scrollable viewport" and ties it to the layout system and fullscreen mouse wheel. I did not verify that it works as a child of an overlay component's own `render()`; treat that as untested (see Gaps).
- **Sizing from the screen:** `tui.terminal.rows` (see section 1). Because `maxHeight` cuts from the bottom, a component that wants its footer shown has to budget its own rows.
- **Wheel and mouse (fullscreen):** a wheel event over an overlay with no `handleMouse` is a hit that yields no result, so it does nothing, and it does not scroll the transcript (`tui-alt-screen.js` wheel branch; 1.4.0 `:518-519`). Wheel scrolling of the overlay would need a `handleMouse`.

## 4. Clipboard: `copyToClipboard`

**Export.** `export { copyToClipboard } from "./utils/clipboard.js"` at `CA/index.js:47` in **both** 1.4.0 and 1.7.0. It is importable as `import { copyToClipboard } from "@earendil-works/pi-coding-agent"`. `readClipboardText` and `readClipboardFilePaths` exist in the file but are not exported from the root.

**Signature.** `async function copyToClipboard(text: string): Promise<void>` (`CA/utils/clipboard.js:87`, both). It resolves with nothing on success and **throws** an `Error` on failure.

**Behaviour** (same code in both except the Wayland line):
- **macOS (local):**
  1. The native helper `getNativeClipboard().setText` from `pi-tui` is tried first.
  2. If that throws or is absent, it runs `pbcopy`.
  3. If either succeeds, `copied = true`. No OSC 52 is written for a plain local session.
- **Over SSH / mosh** (`SSH_CONNECTION`, `SSH_CLIENT`, `MOSH_CONNECTION`), or when `PI_CLIPBOARD_OSC52=1` is set (`isRemoteSession`, `:14-16`): the local write is tried as above, **and** an OSC 52 sequence `ESC ] 52 ; c ; <base64> BEL` is written to stdout (`emitOsc52`, `:17-23`). On a remote machine without a clipboard backend, OSC 52 is the only route and counts as success.
- **Size limit:** base64 over 100,000 characters is not sent (`MAX_OSC52_ENCODED_LENGTH`). If that was the only route, it throws "Clipboard unavailable: text exceeds the OSC 52 size limit".
- **Linux:** the native helper is skipped. It tries `wl-copy` (Wayland), then `xclip`, then `xsel`, then OSC 52 if headless or remote. Termux and WSL have their own paths.
- **tmux and herdr:** there is no tmux-specific or herdr-specific clipboard code in `clipboard.js` or `pi-tui`. The only herdr special case in `pi-tui` is image protocol detection (`TUI/terminal-image.js:53-55`). So:
  - A local macOS session inside tmux or herdr takes the native path and works regardless of the multiplexer.
  - A remote session emits raw OSC 52 (not wrapped in a tmux passthrough DCS, which I confirmed by reading `emitOsc52`). Whether the multiplexer forwards it to the outer terminal is a tmux/herdr configuration matter that I did not test and that pi does not influence.
  - `docs/tmux.md` has nothing on clipboards. `docs/environment-variables.md` (1.7.0 `:93`) documents `PI_CLIPBOARD_OSC52` for multiplexers attached from another machine.
- **Failure mode.** OSC 52 can't be verified, so on a desktop Linux session with a display, a failed native copy is reported as an error rather than assumed successful. The thrown messages: "Clipboard unavailable: text exceeds the OSC 52 size limit"; Termux:API install hint; on Linux, `wl-clipboard` or `xclip`/`xsel` hints; otherwise plain "Clipboard unavailable". Callers must `await` it and catch.

**1.4.0 vs 1.7.0:** the only code difference I found is that 1.7.0 passes `["-t", "text/plain"]` to `wl-copy` (1.7.0 `clipboard.js` Wayland branch; changelog 1.6.1, `CHANGELOG.md:82`). It doesn't affect macOS.

**Callers in pi itself** await it in a try/catch and show a status line (`interactive-mode.js:4714` / `:5524` in 1.4.0).

## 5. Theme: listing the running theme's foreground colour names

- The `theme` argument of the factory is a `Theme` (`CA/modes/interactive/theme/theme.d.ts:36`). `Theme` is exported from the package root as a value and a type, with `ThemeColor`, `ThemeBg` and `ThemeToken` types (`CA/index.d.ts:38`, `index.js:45`).
- Public methods: `fg(color, text)`, `bg`, `style(text, {fg, bg, bold…})`, `getFgAnsi(color)`, `getBgAnsi`, `getColorMode()`, plus `bold/italic/underline/inverse/strikethrough`, a `colors` getter, and `appearance`.
- **`theme.colors`** is `Readonly<Record<ThemeToken, Color>>` (`theme.d.ts:67`). It contains **every** token, foreground and background together, with no marker of which is which.
- `fgAnsi` and `bgAnsi` are `private`.
- **The authoritative list** is `THEME_TOKENS` in `CA/modes/interactive/theme/theme-tokens.js` (`slot: "foreground" | "background"`, plus fallback and description). It is **not exported** from the package root (no match in `index.js`/`index.d.ts`), and `package.json` `exports` only exposes `.` and `./rpc-entry`, so a deep import is blocked.
- Executing the 1.4.0 file directly gave 56 tokens, **49 foreground and 7 background**.
  - Background tokens are: `selectedBg`, `searchMatchBg`, `userMessageBg`, `customMessageBg`, `toolPendingBg`, `toolSuccessBg`, `toolErrorBg`.
  - The foreground set includes: `accent`, `border`, `borderAccent`, `borderMuted`, `success`, `error`, `warning`, `muted`, `dim`, `text`, `thinkingText`, `scrollbarTrack`, `scrollbarThumb`, `searchMatchText`, `userMessageText`, `customMessage*`, `tool*`, `md*`, `syntax*`, `thinking*`, `bashMode`.
- **Schema:** `pi-coding-agent/schemas/theme.schema.json` ships in the package (`files` includes `schemas`) and is published at `https://pi.dev/schemas/theme.schema.json` (`docs/themes.md:61`). Its `colors.properties` keys are the same in 1.4.0 and 1.7.0 (compared with Node). The file does not tell you the slot unless its descriptions or required lists do, and I did not check that.
- **Ways to get foreground names without private imports** (facts only):
  - `Object.keys(theme.colors)` gives all 56 names; the 7 background names would have to be subtracted by hand.
  - The schema file can be read from disk, but its location relative to an extension is an install-layout assumption.
  - `theme.fg(name, text)` goes through `tokenAnsi`. I did not test what it does for an unknown name (the call at `theme.js:202-206`).
- **Dim tokens:** a token set to faint renders with SGR 2, and `fg()` closes with `\x1b[22;39m` instead of `\x1b[39m` (`theme.js:202-206`, `getFgAnsi` at `:234-237`).
- **Terminal-default tokens** (`""` in the theme file) resolve to the terminal's reported or guessed colours in `colors`, and render with the terminal's own colour through `fg()` (`docs/tui.md`, "Apply themes correctly").
- **1.4.0 vs 1.7.0:** `theme-tokens.js` and `theme-tokens.d.ts` are byte-identical (`diff` clean). `theme.js` differs only in code-highlighting additions (`CodeHighlighter`, more languages). The foreground list does not differ.

## 6. Modes

`docs/extensions.md` "Mode Behavior" (1.7.0 `:3270-3279`):

| Mode | `ctx.mode` | `ctx.hasUI` | `custom()` | `notify()` |
|---|---|---|---|---|
| Interactive | `"tui"` | `true` | shows the component | shows a notification |
| RPC (`--mode rpc`) | `"rpc"` | `true` | returns `undefined`, factory ignored | emitted as an `extension_ui_request` with `method: "notify"` |
| JSON (`--mode json`) | `"json"` | `false` | no-op, resolves `undefined` | no-op |
| Print (`-p`) | `"print"` | `false` | no-op | no-op |

Verified in code:
- `noOpUIContext` (`CA/core/extensions/runner.js`, 1.4.0 `:132-147`, 1.7.0 `:133-148`) has `notify: () => {}` and `custom: async () => undefined`. `hasUI()` is `uiContext !== noOpUIContext` (1.4.0 `:404`, 1.7.0 `:410`).
- The RPC UI context's `notify` emits the message with `notifyType` (1.4.0 `CA/modes/rpc/rpc-mode.js:87-96`; 1.7.0 `:92-100`). Its `custom()` returns `undefined` ("Custom UI not supported in RPC mode", 1.4.0 `:152`, 1.7.0 `:157`).
- `ctx.mode` is set as `"tui"` in interactive-mode (1.4.0 `interactive-mode.js:1478`, `:1721`, `:2041`) and `"rpc"` in `rpc-mode.js:232`. Print and JSON modes set it as `mode === "json" ? "json" : "print"` (`print-mode.js:54`). The agent-session default is `"print"` (`agent-session.js:155` in 1.7.0, `:184` in 1.4.0).

**Does `ctx.mode` exist in 1.4.0?** Yes: `ExtensionMode = "tui" | "rpc" | "json" | "print"` and `mode`/`hasUI` on the context (`types.d.ts:212-219` in 1.4.0, `:237-244` in 1.7.0, and again at `:546-547` / `:571-572`). The changelog shows `ctx.mode` was added well before 1.4.0 (`CHANGELOG.md:2341-2349`).

**Docs difference.** The 1.4.0 `docs/extensions.md` has no "Mode Behavior" table. It has only the prose at `:355-366`: RPC forwards supported dialogs and notifications but "not custom terminal components"; JSON and print have no UI; "Guard terminal-only behavior with `ctx.mode === "tui"` and use `ctx.hasUI` for interactions supported by interactive and RPC clients." The code behaviour above is the same in both versions.

**Consequence for the owner's ruling R16**, stated as a fact only: the tui/rpc/json/print split in R16 matches pi's behaviour. In RPC, `hasUI` is `true`, so `hasUI` alone does not tell the two apart; `mode` does.

## 7. Rendering limits

**24-bit colour.**
- Raw `ESC[38;2;R;G;Bm` / `ESC[48;2;R;G;Bm` in overlay lines are accepted. The ANSI tracker in `TUI/utils.js` parses `38;2`/`48;2` (comments at `:524-539`), so slicing and compositing keep them intact.
- Pi does **not** convert raw SGR. Only `Theme` colours are downgraded to 256 or 16 colours by `getColorMode()`. On a terminal without truecolor, hand-written 24-bit SGR is passed through as is. I did not look for a public truecolor-support query. `Theme.getColorMode()` returns the mode pi chose.

**Compositor** (`compositeTuiLine`, exported from `pi-tui`; 1.4.0 `TUI/tui.js:157-177`, 1.7.0 `:182-202`):
1. The base line is split into the text before the overlay's start column, and the text after the overlay's end (`extractSegments`, keeping the active style at the split).
2. The overlay line is sliced to the overlay width (`sliceWithWidth`).
3. The result is `before + padding + RESET + overlay + padding-to-overlay-width + RESET + after + padding`, where `RESET = "\x1b[0m\x1b]8;;\x07"` (SGR reset plus OSC 8 hyperlink close).
4. If the result is still wider than the terminal, it is cut with `sliceByColumn`.

So:
- **Short overlay lines are padded with spaces** to the overlay width (`overlayPad`).
- **Over-long lines are truncated** to the width twice: in `compositeOverlays` (`visibleWidth(line) > w ? sliceByColumn(line, 0, w, true)`, 1.4.0 `:1037`, 1.7.0 `:1132`) and again in `compositeTuiLine`.
- The padding is plain spaces after a reset, so it takes the terminal's default background, not the overlay's. A box with a background needs its own padded cells.
- `compositeTuiLine` returns the base line unchanged if the base line is an image line.
- Tabs are expanded by `normalizeTerminalOutput`, so a tab won't overflow the width (changelog `:2365`).

**Reset rule between lines.** `applyLineResets` appends `SEGMENT_RESET` to **every** non-image line after compositing (1.4.0 `TUI/tui.js:1044-1052`; 1.7.0 `:1139-1148`), and each overlay segment is wrapped in resets by `compositeTuiLine`. The overlay therefore does not inherit a colour from the line above and cannot bleed a colour into the next line. `docs/tui.md` states it: "Pi resets styling and hyperlinks after every line, so reapply styles on each rendered line." The handoff lab already closes every coloured cell with a reset. A line that leaves a style open ends in a reset anyway.

**Width accounting.** `visibleWidth`, `truncateToWidth`, `sliceByColumn` and `wrapTextWithAnsi` are exported from `pi-tui`. Half-block characters (`▀▄█`) are single-width. `docs/tui.md` tells components to use these instead of string length.

**Fullscreen note.** In fullscreen mode overlays are composited over the alt-screen frame (`tui-alt-screen.js:1463` in 1.4.0, `:1480` in 1.7.0); in regular mode over the main-screen lines (`tui-main-screen.js:236`). The same `compositeOverlays` is used for both.

## 8. Differences between 1.4.0 and 1.7.0 that matter here

Facts verified in code or `CHANGELOG.md` (1.7.0 `CHANGELOG.md`; sections 1.5.0 `:322`, 1.5.1 `:206`, 1.6.0 `:109`, 1.6.1 `:44`):

| Difference | Version | Matters because |
|---|---|---|
| `Component.render` returns `readonly string[]`; `Container` caches and returns the same array (`CHANGELOG.md:117`, 1.6.0) | 1.6.0 | 1.4.0's types say `string[]`. Returning a `readonly` array fails type-check against 1.4.0. At runtime, do not mutate arrays returned by child components. |
| `custom()` option `blocked: { kind, message }` for overlays (OSC 7501 program status) (`CHANGELOG.md:228`, 343) | 1.5.0 (inline), 1.5.1 (overlay) | Not in 1.4.0's `custom()` type, so using it fails type-check against the pinned version. It's optional. |
| `/reload` and session switches remove and dispose all extension overlays (`CHANGELOG.md:265`) | 1.5.1 | The changelog describes the earlier behaviour as only the topmost overlay being removed on `/reload`. I did not test 1.4.0's behaviour. |
| `TuiAltScreen`'s `capturesViewportInput` on `Component` | 1.7.0 (in 1.4.0 the overlay case is covered by `isOverlayFocused()` alone) | Only relevant for non-overlay components. |
| `SelectList` page keys (`getSelectPageIndex`) | 1.7.0 | Not relevant unless `SelectList` is used. |
| `ScrollView` `overscroll` option | 1.7.0 | |
| `compositeOverlays` calls `hideImagesUnderOverlay` before compositing (`CHANGELOG.md:184`) | 1.6.0 | Kitty/iTerm2 images no longer cover overlays. In 1.4.0 an inline image under the overlay could show through. |
| `wl-copy` gets `-t text/plain` | 1.6.1 | Linux/Wayland only. |
| `TUI` gains `setSuspendSignalHandler` | 1.7.0 | Not relevant. |

Unchanged between the two versions: the `custom()` factory arguments, `OverlayOptions`, `compositeTuiLine` and `applyLineResets` logic, `matchesKey` and key names, the `ctx.mode`/`hasUI` behaviour, `copyToClipboard` (macOS and OSC 52 paths), `THEME_TOKENS`, and the theme schema's colour keys.

## Differences from the supplied assumptions

- The brief and plan say `copyToClipboard` is in `dist/utils/clipboard.js`; that holds, and it is also re-exported from the package root in both versions.
- The brief asks whether the overlay "is told" a height. It is not told one. It is only given a width.
- `plan-context.md` says `startup.ts:133` calls `ctx.ui.notify(...)`. In RPC mode that call is forwarded as a `notify` request and works; in JSON and print it is a no-op. That matches the owner's R16 and needs no further work to be true. I did not read `startup.ts` itself.

## Gaps and unverified points

- I did not run an interactive pi session, so overlay behaviour is from reading code, not from observation. That includes terminal-specific behaviour on macOS, in tmux or in herdr.
- **tmux/herdr OSC 52 forwarding:** pi's side is clear (raw OSC 52, no passthrough wrapper). Whether tmux or herdr relays it is untested and configuration-dependent.
- **`ScrollView` inside an overlay's `render()`:** not tested. It is documented for the layout and fullscreen system.
- **Theme:** `theme.fg(unknownName, …)`'s result and the schema's marking of foreground versus background keys were not checked. `docs/themes.md` has a "groups" table at `:104-118` that I did not read in full.
- **Truecolor detection:** I did not locate a public function for "does this terminal support 24-bit colour"; `Theme.getColorMode()` is the closest I saw.
- **1.7.0 minified bundle:** I read the unbundled `dist/*.js`. I assumed it's the code that runs. Spot checks of the bundle (the `TuiAltScreen` class and `copyToClipboard`) were consistent with it.
- **Mouse input in fullscreen:** an overlay without `handleMouse` swallows wheel events over it. I did not check click handling.

## Addendum, 2026-12-03: pi 1.8.0

Joel upgraded his pi to 1.8.0 during Plan (the repository still pins 1.4.0). The conductor diffed 1.7.0 against 1.8.0 for every file this research cites (paths under `/Users/joelleibow/.pi/agent/install/releases/<version>/node_modules/@earendil-works/`):

- Identical: `pi-tui/dist/tui.js`, `pi-tui/dist/tui.d.ts` (overlay options, compositor, render), `pi-coding-agent/dist/modes/interactive/theme/theme.d.ts`, `pi-coding-agent/dist/core/cache-stats.js`.
- `pi-tui/dist/keys.js`: printable-key decoding now drops C1 control codepoints (0x80-0x9f) and DEL as well as C0. No named key (`up`, `down`, `tab`, `shift+tab`, `enter`, `escape`) and no letter changes.
- `pi-coding-agent/dist/utils/clipboard.js`: the WSL check moved; macOS and OSC 52 behaviour unchanged. `copyToClipboard` is still exported from the package root (`dist/index.d.ts:39`).
- `pi-coding-agent/dist/core/extensions/types.d.ts`: adds `pi.appendUsage(record)` and the `UsageRecord` type (usage a session's own messages do not carry, such as a subagent run). Nothing this change uses moves.

Every finding above holds for 1.8.0 as it did for 1.7.0.
