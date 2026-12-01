# Research: state-based instruments

Repository `/Users/joelleibow/.herdr/worktrees/pi-jefferson/state-based-instruments`, branch `state-based-instruments`, stacked on `number-modifiers` (78ce638). Research is read-only; this report is the only intended write. Read: brief, current change's owner rulings and plan context, `AGENTS.md`, `ARCHITECTURE.md`, number-modifiers owner rulings/design, `package.json`, taiknr declaration, Joel's live config. `CLAUDE.md` is absent from repository listing. TypeScript ESM, pnpm 12.17, direct Node type stripping, `pnpm typecheck`/`pnpm test`, no build step.

## Binding evidence

`openspec/changes/state-based-instruments/owner-rulings.md` R1: provider value representing Boolean state supports user-provided `active` and `inactive` formats, chosen by latest true/false provider value; applies to every provider value of this kind. R2 carries number-modifiers R13/R4: providers need not change; a Boolean is identified from its field declaration type `boolean`. `plan-context.md` places this atop number-modifiers and points to bar-thresholds, shared-variables, custom-instruments and ADR 0012. Number-modifiers design D4 makes Boolean classification a live query against provider field declarations, so a later registration can change classification of an existing variable.

## Findings

### 1. Boolean recognition, initial and later values

The adapter is `extensions/jefferson/components/instruments/instrument-binding.ts`; `registration-listener.ts:308-309` supplies a closure to the field store (`data/provider-fields.ts`). The format resolver uses `variable.isBoolean?.(readings)` before the number (`format.ts:683`). This tests the declared field type, not text or a numeric 0/1. Before first provider report, text/number are absent (`undefined`), hence there is no known true/false; unknown must not be conflated with false. The exact `active`/`inactive`-missing-value rendering is not stated in the owner ruling. Fields declared by later registrations are visible on next render through the live closure; registration merges declarations and conflicts are refused.

### 2. Current selection mechanisms

**Thresholds:** `thresholds.ts` owns `readThresholds`, called from both settings routes. User keys are `thresholds: [{activeAt, ...settings}]`. It validates list, entry shape, `activeAt`, ordering/range and limit; maximum four lowest honored (`thresholds.ts:10,77-120`), excess warns. The bound instrument selects state from the bar variable's percentage/number. Top-level settings are layered with state-specific settings key-wise; `format`, `label`, `style` replace as wholes (not recursively layered from another threshold); `fill` is state-specific. ADR 0022 documents boundary semantics. Missing bar number means no threshold-based state reading; exact fallback is in binding/threshold code and merits checking against desired unknown-state semantics.

**Composed variables:** `ComposedSet` (`instrument-contract.ts:26-30`) carries `select(readings)`, `values`, and `formats`. User keys `formats: { kind: "..." }`. `configuration.ts:350-361` validates object/string structure. `inspectFormats` locates composed variable; config rejects `formats` without one, unknown kind keys, and invalid plain formats; values are parsed as allowed names (`configuration.ts:490-505`). `composeSelected` in `format.ts:582+` performs selection. `/jefferson` display calls it too (`variables-report.ts:38-44`). Unknown selected kind yields undefined text; a named variable with unavailable text makes instrument blank per ADR 0020.

**Forms:** each variable declares its own forms; syntax `$variable|form`. Parse-time validation uses the variable's declared form names. Ordering is forms first, Jefferson modifier names second, theme foreground colours third (`AGENTS.md`, `docs/formats.md`, ADR 0010). Unknown format/provider names use configuration's warning/refusal paths; unavailable value/resolver yields unknown text and a named unknown variable can blank the instrument (ADR 0020).

**Forms are not global state choices:** these mechanisms choose at different layers: threshold changes a bound instrument state, composed selection chooses text attached to a composed variable, forms choose a variable resolver.

### 3. Instrument options

`components/instruments/instrument.ts` has `OFFERED_OPTIONS`; `instrument-contract.ts:57-58` types declaration options as `formats | thresholds | fill`. Shipped declarations offer keys; providers can register their own option list. `configuration.ts:404+` parses formats/inspects them before checking user settings at `:432-458`; keys must be offered. `thresholds`/`fill` require a bar-drawing format; `formats` needs a composed variable; nested thresholds are refused. Shared thresholds validation stays in `thresholds.ts`. A new key spans contract union, offered list/declarations, configuration parsing/validation and normalized/bound behavior, tests/docs. User-defined definitions in `configuration.ts:159-176` are assigned `OFFERED_OPTIONS`; they can use that offered set, not arbitrary custom option keys.

### 4. `inspectFormats` and mixed variables

`inspectFormats` in `format.ts:757+` scans each instrument state format (default/top-level and threshold-specific) for all names, the bar name, and composed name; it faults on more than one bar/composed candidate. `configuration.ts:404-457` uses the aggregate for option checks. Instruments may name multiple ordinary variables. There is no analogous existing Boolean selector constraint or mapping. Formats naming two Boolean variables leave ambiguous which state supplies `active`/`inactive`; Boolean plus bar is possible as normal names but state selection needs a declared target. Specification should define these cases rather than assume one.

### 5. Provider values at render

Provider values travel through `data/provider-fields.ts` and `ReadingsView`, into adapter-backed variable functions. `resolveFormat` sees the variable's text and optional number via lookup; it does not directly see raw field storage (`format.ts:623+, 682-700`). `data/provider-fields.ts` holds the latest report; before a report it is absent, and later it can remain stale until another update. Adapter guards convert invalid/throwing provider reads into unavailable values and report faults (number-modifiers design D3). For state choice, prefer the Boolean reading represented by variable text/value path; exact raw-boolean exposure requires checking `field-value.ts` and field-store API before implementation.

### 6. Jefferson variables

No Jefferson-owned variable in `components/variables/` was found to be Boolean state. The classification path is for provider fields, notably taiknr's flag.

### 7. taiknr and Joel's live config

Sibling `taiknr/src/infra/adapters/jefferson-instruments-declaration.ts` declares 19 fields: `recallRunning: "boolean"`; all others are number. The matching variable maps true to `deciding`, false to `idle`, unknown to undefined; its numeric member maps true/false to 1/0. This is the only Boolean variable declared in the file. Joel's `/Users/joelleibow/.pi/agent/pi-jefferson.json` has instrument `recallState` with `format: "$taiknr.recallRunning"`; no `active` or `inactive` format is present. The live config's other formats include bars/thresholds on context, but do not affect recallState.

### 8. Documentation and test inventory to update/check

Test files in repository: `tests/thresholds.test.ts`, `tests/format.test.ts`, `tests/configuration.test.ts`, `tests/registration.test.ts`, `tests/instrument.test.ts`, `tests/variables-report.test.ts`, `tests/notice.test.ts`, `tests/jefferson.test.ts`, `tests/number-format.test.ts`, `tests/timed.test.ts`, `tests/row-renderer.test.ts`, `tests/width-plan.test.ts`, `tests/session-data-store.test.ts`, `tests/session-data-feed.test.ts`, `tests/footer-setup.test.ts`. Directly relevant: thresholds, format/configuration validation and render, registration field declaration timing, plus variable report/instrument where behavior surfaces.

Docs most directly implicated: `docs/formats.md`, `docs/configuration.md`, `docs/instruments.md`, `docs/extension-authors.md`; architecture and ADRs include `docs/adr/0010-a-variable-declares-the-forms-it-accepts.md`, `0012-a-composed-format-is-chosen-by-a-reading.md`, `0020-only-a-variable-the-format-names-can-blank-an-instrument.md`, `0022-a-threshold-applies-at-its-own-percentage.md`, `0023-variables-are-one-shared-set.md`, `0024-bar-draws-the-variable-it-names.md`, `0026-a-document-defines-the-instruments-its-rows-place.md`, and `0028-a-format-formats-a-number.md`. ADR 0003 also contains the older rule that format language does not format numbers, retired by number-modifiers design; check whether it describes any of these current selection mechanisms. Broader instruments/options docs include `docs/adr/0019-a-block-entry-is-checked-once-its-instrument-registers.md` and `docs/adr/0025-an-extension-declares-its-variables-once.md`. This inventory is a targeted search/map, not a claim every listed artifact needs edits.

## Repository map / path

Relevant directories: `extensions/jefferson/components/{instruments,variables,visuals,row}`, `extensions/jefferson/data`, `tests`, `docs/adr`, `openspec/changes/{number-modifiers,state-based-instruments}`. Entry is `extensions/jefferson.ts`; startup -> registration listener/configuration -> provider field store and registry -> instrument binding -> format parsing/resolution -> row renderer. Main files: `components/instruments/instrument-binding.ts`, `format.ts`, `thresholds.ts`, `configuration.ts`, `registration-listener.ts`, `registration.ts`, `data/provider-fields.ts`, `data/field-value.ts`, `instrument-contract.ts`.

## Unknowns and residual risks

- Exact display on a Boolean provider field with no first report, and behavior if field later disappears or changes value to invalid, is not resolved by R1. Unknown should remain distinct from false.
- Whether Boolean state selection is available per variable in an instrument naming multiple Booleans, and how it coexists with composed selection, bars, thresholds and forms, is unspecified.
- This research did not read every referenced test/doc/ADR in full, nor inspect exact implementation details in provider-fields/binding/threshold code; above pointers and line anchors identify follow-up verification points. No platform research was performed.
- No source or configuration was changed; report path only was written.
