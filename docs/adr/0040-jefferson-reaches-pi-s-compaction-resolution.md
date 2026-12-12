# 40. Jefferson reaches pi's compaction resolution

Date: 2026-12-11
Status: Accepted. The rulings are Joel's of 2026-12-10 (R1–R5) and Michael's in the `compaction-variables` change's `michael-council-rulings.md`, and the decisions are that change's `design.md` (C4 and S11).

## Context

Jefferson publishes the token count above which pi compacts automatically. pi derives that point from the context window it reports and a reserve it resolves for the selected model: the model's override, then the ordinary setting, then pi's default. The same resolution validates the ordinary and per-model token settings, including `keepRecentTokens`, which the subtraction does not use. A refusal stops pi's own compaction check.

A second resolution in Jefferson would have to reproduce that precedence and validation. It could drift while continuing to show a limit, including one for a setting pi refuses to act on. pi exports the resolver its own trigger calls, and its extension API exposes the live merged settings, so Jefferson can ask pi for the answer instead.

## Decision

- **Jefferson resolves the reserve through pi, over pi's live settings.** Each render reads the merged compaction settings from `pi.getSettings()`. A derivation calls `SettingsManager.inMemory(...).getCompactionSettings(model)` with the selected model's provider and id. The in-memory manager performs no file reads, and constructing it with only the compaction settings resolves the same values as constructing it with the full settings. Jefferson keeps no second resolution, precedence table or validation of its own.
- **pi's refusal leaves the limit unknown.** Jefferson neither substitutes the whole window nor warns about a setting pi already reports. Using the full compaction resolution matters here: an invalid `keepRecentTokens` also leaves no limit, because pi's own trigger refuses that setting before checking the reserve.
- **Only the trigger arithmetic is copied.** A falsy resolved `enabled` means there is no limit; otherwise the limit is the reported window minus the resolved reserve, without clamping. The copy retains pi's strict `contextTokens > window - reserveTokens` comparison in its `shortcut:` comment, which names pi's source file, lines and version. pi's exported `shouldCompact` cannot supply the published number: it answers whether a supplied token count crosses the threshold, not what that threshold is.
- **A pin bump re-checks the whole borrowed contract.** It checks that `pi.getSettings()` still exposes the live merged view, that `SettingsManager.inMemory` still performs no file I/O and resolves a compaction-only settings object as it resolves the full one, and that `getCompactionSettings(model)` keeps its signature, precedence, defaults and validation. It also checks the copied `shouldCompact` gate and arithmetic against pi's source, then moves the source file, lines and version in the `shortcut:` comment. The two manager methods are the boundary that keeps a second resolution out of Jefferson.

## Alternatives weighed and not taken

- **Copy pi's settings resolution.** This would duplicate the model-override precedence, defaults and validation, including fields the limit does not display. A copy could show a trigger pi never applies after the two implementations drift.
- **Create a second, file-backed settings manager.** `SettingsManager.create` would read the settings files again rather than use the session's live merged view. It would miss an in-memory `/settings` change until pi saved it, and would repeat validation Jefferson can leave to pi.
- **Resolve only the reserve.** `getCompactionReserveTokens(model)` would avoid validation of `keepRecentTokens`, but pi's trigger calls the full compaction resolution. The narrower answer would let Jefferson show a limit in a case where pi refuses to check compaction at all.
- **Call the exported trigger predicate.** `shouldCompact` returns a Boolean for a token count the caller supplies. Deriving a threshold from it would still require the arithmetic this record copies, without providing the resolved reserve.

## Consequences

- Jefferson follows pi's answer even when that answer changes with the host: a `/settings` toggle reaches the next render, and a setting pi refuses produces no guessed limit.
- A resolver rename or removal fails typechecking when the development pin moves to it. On an unreviewed host where `getCompactionSettings` is missing, the limit reads unknown rather than falling back to a second implementation.
- One small rule remains copied, so the pin review cannot stop at the manager API. Drift in a user's global pi between pin bumps remains invisible; the `shortcut:` comment records exactly what to compare.
- Reversing this decision means accepting a second resolution or a second settings manager, with the drift or staleness those alternatives carry.
