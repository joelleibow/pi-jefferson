{
  "mode": "council",
  "lens": "council-comprehension",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Resolve the live-refresh and small-terminal contracts, then make provider metadata and selection behavior explicit before design.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — The values update while the overlay is open; The overlay leaves the store's readings alone",
      "finding": "The reader is promised visible updates without pressing a key, but the specifications do not say what causes another frame when a provider reports a value, while prohibiting an overlay timer or subscription.",
      "rationale": "Reading the latest sample on each frame does not itself ensure another frame occurs, so an implementer cannot tell how the user-visible live-update promise is satisfied.",
      "concrete_case": "A provider reports a new value while the overlay is idle and neither a key nor any other specified event requests a frame.",
      "recommendation": "Name the existing event or redraw mechanism that guarantees a frame after a report, or explicitly revise the no-subscription and live-update requirements."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — The keys and the highlighted line stay in view; The header shows the approved wordmark; Each tab is one table with one column header",
      "finding": "The mandatory layout has no defined fallback for terminal dimensions too small to show the required header, table, highlighted row and key hints together, or too narrow to show the three retained columns and full names.",
      "rationale": "The spec requires the keys and highlighted line at every height, an unmodified six-row wordmark, and three columns at narrow widths, without saying what yields or how hidden content can be reached.",
      "concrete_case": "A terminal has only two rows, or is narrower than a fully qualified extension variable name plus its Shows and Number columns.",
      "recommendation": "Define minimum supported dimensions or a prioritized compact layout, including vertical and horizontal clipping or scrolling and how users access hidden names and columns."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md — A variable declaration may carry a group and a meaning; specs/reference-overlay/spec.md — An extension's tab lists only what it published",
      "finding": "The rendering contract for optional group and meaning strings leaves mixed grouped and ungrouped variables, empty strings, and multi-line or control-character values unresolved.",
      "rationale": "Extension authors cannot predict their tab layout or know which declared strings are accepted, and a newline-bearing meaning conflicts with the one-line table layout.",
      "concrete_case": "An extension registers an ungrouped variable between two variables in the same group, or supplies meaning containing a newline.",
      "recommendation": "Specify validation or normalization for empty and non-single-line strings and define ordering and headings for partially grouped registrations."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — Arrows or j and k move the highlight; Tab and shift-tab cycle a section's sources; Enter or c copies the highlighted line's name",
      "finding": "Initial and cross-tab selection behavior is unspecified, although copying always acts on a highlighted row.",
      "rationale": "A user cannot predict what Enter copies immediately after opening or switching tabs, and the spec does not define how the selection behaves at list boundaries or when the available rows change.",
      "concrete_case": "The user opens the overlay and presses Enter without moving, or switches from a long source tab to a shorter one and presses c.",
      "recommendation": "Define the initial selection, selection restoration or reset on tab changes, boundary behavior, and handling of an invalidated selected row."
    },
    {
      "id": "C5",
      "severity": "minor",
      "location": "proposal.md — What Changes and final paragraph; specs/reference-overlay/spec.md — Enter or c copies the highlighted line's name; specs/extension-source-layout/spec.md — The reference's content builder sits beside the entry",
      "finding": "The proposal calls confirmation duration and file locations open questions, but the deltas require confirmation until the next key and specify homes for the view and content builder.",
      "rationale": "Readers are left unsure which decisions are settled and which are still available to the design.",
      "concrete_case": "A designer treats confirmation duration as open and chooses a timer, despite the delta requiring the message to last until the next key.",
      "recommendation": "Reconcile the proposal's open-question list with the binding deltas, identifying any narrower remaining location questions explicitly."
    }
  ],
  "assumptions": [
    {
      "assumption": "The four capability names listed in the proposal correspond to the four delta spec files read.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Directory enumeration is unavailable: the specs directory could not be listed with the provided read tool, so the existence of additional unlisted spec files could not be ruled out.",
    "The approved wordmark, source implementation and external rulings or research were not read."
  ]
}