{
  "mode": "council",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Keep the change focused on the approved look and reuse the existing section builders, shared view, expiry-free drawn read, and footer layout. Resolve the oversized-content contract before design; also specify a minimal active-source visibility rule. Do not introduce a generic UI framework, parallel footer allocator, cache, or new dependency. Footer-layout reuse remains conditional on recorded P1 evidence, which was not present in the supplied artifacts.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/reference-look/specs/reference-overlay/spec.md:470–474, 1231–1254 — highlighted-item visibility and Rows card scrolling",
      "finding": "The new visibility guarantees cannot be satisfied by scrolling when a single wrapped item or detail card is taller than the available body.",
      "rationale": "The spec permits arbitrary provider meanings and arbitrarily long card formats, requires wrapping, and then requires every physical line of the selected item—or the picked footer row and detail card together—to stay in view. Changing the scroll calculation cannot make an oversized selection fit. The existing view has one bounded body window (extensions/jefferson/components/reference/reference-view.ts:345–360); fixing this at that boundary is simpler than adding nested scrolling or multiple independently scrolling panes to chase an impossible contract.",
      "concrete_case": "At a 76-column render, a provider supplies a 1,000-word meaning. The meaning column wraps it into far more physical rows than a 24-row terminal can hold, even after omitting the header band. Likewise, a selected placement with a long written format can produce a detail card taller than the entire body. No body offset can show every required line alongside the hints.",
      "recommendation": "Define a bounded oversized-selection fallback in the delta: keep the selected item's identifying line and hints visible, and explicitly permit partial continuation visibility when the item exceeds the viewport. Define the equivalent priority for Rows when its picked row plus card cannot fit. Leave the exact rendering policy to design, but do not promise simultaneous visibility of unbounded content or require a new nested scrolling mechanism."
    },
    {
      "id": "ZO-2",
      "severity": "minor",
      "location": "openspec/changes/reference-look/specs/reference-overlay/spec.md:1101–1118 — Source tabs show markers over an underline",
      "finding": "The new tab-strip requirement changes decoration but leaves the active source and the source-cycling cue able to disappear beyond the right edge.",
      "rationale": "Discoverability of extension tabs is an explicit root problem in owner-rulings.md R1. The existing tabStrip concatenates every label and clips the whole strip from the right (extensions/jefferson/components/reference/reference-view.ts:437–441); the approved mock's tabs method likewise appends its cue after all labels. Markers and underlines alone do not address overflow. This needs only a small view-owned fitting rule, not a tab framework or source-pagination mechanism in the builders.",
      "concrete_case": "At the 76-column render, Variables has Jefferson, openrouter, taiknr, and an extension with a valid 45-character registered name. Their marked labels exceed the 72-column interior. Cycling to the final source can leave its ◆ marker, label, underline, and trailing 'tab ⇥ for more' outside the frame while its table is displayed.",
      "recommendation": "Add an observable overflow scenario requiring the selected source to remain identifiable and source cycling to remain discoverable at laptop widths. Let design fit a window of labels or abbreviate labels with an overflow indication, reusing the current selected source name and common view state; keep the complete source list and cycling order unchanged."
    }
  ],
  "assumptions": [
    {
      "assumption": "Owner rulings R1–R4 bind; the mock's static data, helpers, clipboard timer, input handling, and registration geometry are not implementation requirements.",
      "status": "verified"
    },
    {
      "assumption": "Existing process-flow builders directly under extensions/jefferson/ and drawing code under components/reference/ already provide the appropriate responsibility split; no new grouping directory or dependency is necessary for this change.",
      "status": "verified"
    },
    {
      "assumption": "Installed pi-tui exports wrapTextWithAnsi, visibleWidth, sliceByColumn, backgroundAnsi, and foregroundAnsi, so wrapping, column slicing, and mode-aware colour work should reuse host utilities rather than the mock's helpers.",
      "status": "verified"
    },
    {
      "assumption": "The footer tree can be reused with an expiry-free text reader and accurate placement spans while keeping footer bytes unchanged.",
      "status": "unverified"
    },
    {
      "assumption": "P1 has completed and established its output-parity, zero-expiry, span, background-reset, and per-frame-cost results. The supplied orientation describes the experiment and acceptance results to obtain, but no measured outcome artifact was found under reference-look.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No code was edited, tests executed, prototype run, or interactive terminal rendering observed; tools were read-only.",
    "P1's feasibility and performance claims cannot be verified from the supplied artifacts. Inspect its measured results before selecting a layout-reuse seam in design.",
    "Exact height thresholds, palette mapping on real light themes, live instrument-card colour selection, and final picture geometry remain design work already identified in the proposal; they were not treated as new findings.",
    "OpenSpec archive execution and combined-release dry-run were not performed."
  ]
}