{
  "mode": "review",
  "lens": "council-catalyst",
  "paraphrase_proposes": "Add `$calc(...)` and calculated `$bar(...)` arguments to instrument formats, with shared operands and arithmetic rules and no change to operator characters outside those constructs. Calculated bars drive thresholds, while unavailable results render as `?` in text or read as `0` in a bar unless an operand's text is unknown. The reference overlay gains a teal, copyable live calculation example.",
  "paraphrase_existing": "Formats currently substitute named variables and treat arithmetic punctuation outside constructs as literal text. A bar takes a single variable, and the instrument binds its threshold input from all state formats rather than only the current state. The proposal describes a legacy split in which a plain bar draws `1` for a true Boolean while number modifiers do not treat Booleans as numbers. The reference overlay currently has five Modifiers groups.",
  "recommendation": "Keep one arithmetic implementation, but specify the legacy bar boundary, whitespace-insensitive bar identity, and the fallback for throwing numeric readers before implementation.",
  "findings": [
    {
      "id": "CAT-1",
      "severity": "major",
      "location": "proposal.md, O4 and Trap 3; specs/statusline/spec.md, '$bar draws a variable or a calculation' and 'A calculation’s variable operands read numeric values'",
      "finding": "One parser does not require plain legacy bars and arithmetic operands to use the same numeric coercion or token precedence. The delta leaves the legacy single-name branch ambiguous.",
      "rationale": "The proposal's O4 would change an existing true flag from `1` to `0` if the arithmetic numeric policy were applied indiscriminately. The numeric-literal/name overlap has the same boundary: applying arithmetic lexing to every bar can reinterpret an otherwise valid legacy provider reference as a constant.",
      "concrete_case": "For a known true flag, compare `$bar(taiknr.recallRunning)` with `$bar( taiknr.recallRunning )` and `$bar(taiknr.recallRunning * 100)`. If `1.5` is a valid legacy qualified name as contemplated in Trap 3, compare `$bar(1.5)` with `$bar(1.5 + 0)` before and after provider registration.",
      "recommendation": "Classify the whole argument once: if it matches a legacy single-variable bar name after trimming inside the parentheses, retain the legacy binding and coercion. Otherwise use the shared calculation parser with deterministic numeric-literal precedence, independent of registration state. Pin both cases in the delta. The trade-off is a documented distinction between a bare bar name and an arithmetic operand: use an explicit operation such as `$bar(1.5 + 0)` for an overlapping numeric constant, and digit-only qualified names remain unavailable as arithmetic operands where literals take precedence."
    },
    {
      "id": "CAT-2",
      "severity": "major",
      "location": "proposal.md, O2–O3; specs/statusline/spec.md, 'A bar’s name is the one its thresholds watch'",
      "finding": "The delta requires at most one distinct bar argument but does not define equivalence for whitespace variants or separate that identity from diagnostic text.",
      "rationale": "Comparing source strings rejects harmless spacing differences; normalizing the source before validation can accidentally merge tokens, and retaining only normalized text makes refusals harder to match to the user's format.",
      "concrete_case": "A top-level `$bar(contextTokens/contextWindow*100)` and a threshold's `$bar( contextTokens / contextWindow * 100 )` should bind one threshold input. `$bar(context Tokens/contextWindow*100)` must still reject rather than turning into the valid name `contextTokens`.",
      "recommendation": "After parsing and validating, compare an ordered key derived from the parsed tokens, excluding only whitespace, and keep the source spelling or span separately for refusals. Derive operand names from that same parsed representation. The cost is a canonical key plus source provenance at bind time; deliberately avoid algebraic equivalence or numeric-spelling normalization unless separately specified."
    },
    {
      "id": "CAT-3",
      "severity": "major",
      "location": "proposal.md, O5; specs/statusline/spec.md, 'A number modifier cannot make known what the text leaves unknown' and 'A calculation with no number renders ? and draws 0'",
      "finding": "O5 still offers blanking when a provider's numeric read throws, even though the delta says calculations must not introduce blanking when operand text is known.",
      "rationale": "Preserving the distinction between text knownness and numeric availability lets text, bar fill, and thresholds agree on a failed reading without changing whether the instrument is visible.",
      "concrete_case": "`taiknr.saved` supplies known text but throws from its numeric reader. `$calc(taiknr.saved * 2)` should show `?`; `$bar(taiknr.saved * 2)` should draw an empty track and feed `0` to thresholds. An unknown operand text should still blank the instrument.",
      "recommendation": "Specify a narrow error boundary around provider numeric acquisition for calculations. Return an unavailable numeric result to both consumers without changing text knownness; don't catch the entire renderer or change legacy single-variable bars as a side effect. The trade-off is reduced visibility into provider faults if exceptions become ordinary fallbacks, so use existing diagnostics if available without logging repeatedly on the render path."
    }
  ],
  "assumptions": [
    {
      "assumption": "Whitespace-only differences are intended not to create distinct bars; proposal O3 explicitly says so.",
      "status": "verified"
    },
    {
      "assumption": "The existing plain-bar Boolean behavior is as described in proposal O4; implementation was not inspected.",
      "status": "unverified"
    },
    {
      "assumption": "An existing provider name can overlap a decimal spelling such as `1.5`; proposal Trap 3 raises the case, but the underlying grammar was not inspected.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Implementation code, baseline specs, referenced rulings and ADRs, and tests were outside the authorized artifact set.",
    "The available file reader could not enumerate the specs directory; the review covers the delta files for both capabilities named in the proposal."
  ]
}