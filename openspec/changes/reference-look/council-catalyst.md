{
  "mode": "review",
  "lens": "council-catalyst",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Keep the approved look and the no-expiry footer layout reuse. Before approving the delta, specify how the viewport handles oversized table items, Rows details, and source tabs without hiding the active selection or corrupting the footer picture.",
  "findings": [
    {
      "id": "CAT-1",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — The keys and the highlighted line stay in view; A group and a meaning are drawn as plain text",
      "finding": "The spec promises to show every physical line of the highlighted item alongside the hints, but it places no height limit on a wrapped meaning. Scrolling cannot make an item taller than the entire body fit.",
      "rationale": "Separate the selected item's identity from its scrollable continuation. That preserves full descriptions and one-step-per-item navigation without turning text length into a minimum terminal height.",
      "concrete_case": "A Variables tab has room for the meaning column, but a provider's meaning wraps to 20 rows and the usable body holds only eight after the hints. Even removing the wordmark cannot make all 20 rows visible at once.",
      "recommendation": "Show the complete highlighted item when it fits. Otherwise keep its name and star visible with the hints, show a slice of the continuation with an overflow cue, and specify how to reach the remaining lines without changing the selected item. Define a deterministic fallback for heights that cannot hold even the hints and the identity row. The trade-off is an extra scroll state and potentially a new input affordance; `j` and `k` should still move between items."
    },
    {
      "id": "CAT-2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — Rows points to the picked instrument with a detail card; Rows draws each placed instrument live in the footer picture",
      "finding": "One contiguous scroll window cannot always keep the picked footer row and the detail card below the picture in view. The visual connection also needs a fallback when a selected placement has no visible columns to underline.",
      "rationale": "Separate picture scrolling from selected-placement details. Use the existing placement identity as the anchor, and use its visible span when one exists. This keeps the footer layout faithful without inserting fake instrument output or drawing an instrument again just to locate it.",
      "concrete_case": "With 30 configured rows and an eight-line body, selecting a placement in `row 1` leaves its card below `row 30`, outside any window that includes the picked row. If that placement is an empty `spacer`, there may also be no span to underline.",
      "recommendation": "On overflow, keep the picked row visible in a bounded picture viewport and dock a separately scrollable card near it. Anchor the pointer to the visible placement span when available, otherwise to the row label, with the card identifying the exact placement. At heights that cannot hold both regions, define a compact selection summary and how to reach the details. The trade-off is less room for surrounding footer rows and a second scroll region, but no change to the footer's output or store timing."
    },
    {
      "id": "CAT-3",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — Source tabs show markers over an underline; An extension's tab lists only what it published",
      "finding": "The two-row tab strip has no overflow rule. It requires marked source labels and the trailing prompt on one line, but neither the number of sources nor the total label width is bounded in the delta.",
      "rationale": "Window the visible labels around the active source without changing the source list or cycling order. The underline can then be computed from the same visible label spans rather than clipped independently.",
      "concrete_case": "At a 76-column render, Jefferson plus two registered sources with 45-character names cannot fit on a single label row with their markers and `tab ⇥ for more`. Clipping from the right can hide the active source even as Tab cycles to it.",
      "recommendation": "Keep both strip rows fixed, reserve room for the active marker and trailing prompt, window the inactive labels with an overflow cue, and clip an oversized active label by terminal columns only as a last resort. Preserve full source names in source context and keep all sources reachable in the same cycling order. The trade-off is that some inactive names are no longer visible at a glance, and the visible tab window shifts during cycling."
    }
  ],
  "assumptions": [
    {
      "assumption": "The delta permits wrapped provider meanings and card text but specifies no maximum rendered height for either.",
      "status": "verified"
    },
    {
      "assumption": "The two-row source strip has no overflow rule or stated source-count cap in the reviewed artifacts.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Repository implementation, base specs, the approved mock, and referenced rulings were not inspected because they are outside the brief.",
    "Reviewed the three delta specs named by the proposal; the read tool cannot enumerate the specs directory to independently confirm whether it contains additional files.",
    "Prototype P1 feasibility and footer byte parity were not verified."
  ]
}