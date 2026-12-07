# Plan context: reference-overlay

No plan document or Linear project holds this change. It is one explore session with Joel on 2026-12-03 (see `owner-rulings.md`). The sources below are what it builds on.

## The approved wordmark: `handoff/`

Copied into this change from the throwaway lab at `~/.pi/agent/dragon-lab/` (untracked, outside every repository):

- `handoff/wordmark.py`: the source. `GLYPHS` holds each letter as a pixel grid; `ASC, XH, DESC = 3, 7, 2`; `STOPS = ["#fd3064", "#f41cb0", "#a41eff"]` at `STOP_AT = [0.0, 0.41, 1.0]` (the magenta stop sits where the second "e" begins); `KERN = {"fe": 0, "ff": 0}`, one-column gap otherwise. `render()` colours each column along the gradient. It imports `cells` and `sgr` from `handoff/blocks.py`.
- `handoff/wordmark.txt`: the 72 x 12 pixel grid it produces ("#" ink, "." clear).
- `handoff/wordmark-half.json` and `.ans`: the approved art, 72 columns x 6 rows of half blocks. JSON shape `{ width, height, rows: [[char, fg "#rrggbb" | null, bg "#rrggbb" | null], ...] }`. A cell with both colours null is clear.
- `handoff/wordmark-sextant.json`: the same grid as 36 x 4 sextants (a narrower option; R4 targets laptop and monitor, so the half-block art is the header).
- `handoff/dragon-lab.ts.txt`: the lab extension (renamed so nothing loads it). It shows the gradient frame Joel approved (R2): the top and bottom edges run the stops across the width, the left edge takes the first stop, the right edge the last. It closes every coloured cell with a reset.

Joel's words on the art are in `owner-rulings.md` R3. The art is approved as it stands.

## The first overlay: the OpenRouter console

`~/dotfiles/home/dot_pi/private_agent/extensions/openrouter-console.ts` (deployed by chezmoi as a symlink to `~/.pi/agent/extensions/openrouter-console.ts`). Built 2026-12-01 with `ctx.ui.custom(factory, { overlay: true, overlayOptions })`. Patterns Joel liked: screens switched with tab ("I really like the multi-screen <tab> thing you did in the openrouter overlay"), a key-hint footer, panels with titles, OSC 8 links. It caches its drawn lines per width, which this change must not do for live values (R13).

## The text report it replaces

- `extensions/jefferson/variables-report.ts`: `variablesReport(readings, sets)`, two columns (Variable, Shows), Jefferson's table, the instruction lines (`:27-31`, naming `$taiknr`), then one table per extension titled `$<extension>`. That report was set by `openspec/changes/archive/2026-11-29-custom-instruments/` (design D21 and its owner rulings).
- `extensions/jefferson/startup.ts:133`: the `/jefferson` command, `ctx.ui.notify(variablesReport(readings, registry.variableSets()), "info")`.

## Where Jefferson's configuration comes from

`extensions/jefferson/configuration.ts:972-990` (`readConfiguration`): one document per session, never merged. A trusted project's `.pi/pi-jefferson.json` replaces the agent's `~/.pi/agent/pi-jefferson.json` whole; with neither, the default row.

## Brain notes

The explore's working note in Joel's brain vault: `🤖 Knowledge/projects/pi-jefferson-notes/report-commands-as-overlays.md` (overlay lessons for Jefferson and taiknr, the lab's history, every measurement behind the wordmark).

## Earlier changes this sits beside

- `openspec/changes/archive/2026-12-03-session-report-variables/`: the eleven /session variables, Jefferson's variable set at 33 names; ADR 0032 (a variable's own requirement holds its name and number).
- `openspec/changes/archive/2026-12-01-turn-token-variables/`, `2026-12-01-number-modifiers/`, `2026-11-29-shared-variables/`, `2026-11-16-extensions-provide-instruments/`: the variable set, number modifiers, and the provider contract.
