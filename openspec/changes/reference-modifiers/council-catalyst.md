{
  "mode": "council",
  "lens": "council-catalyst",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Resolve how the highlighted `inverse` preview should render before implementation, and make clipboard text independent of visible columns.",
  "findings": [
    {
      "id": "CAT-1",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — Modifiers draws each live example through the format language",
      "finding": "The spec requires a faithful `inverse` preview and an uninterrupted selection background on the same terminal cells, without specifying how to compose them.",
      "rationale": "Terminal reverse video swaps the effective foreground and background. Simply nesting the formatted example inside a selection background makes the ordinary foreground become the background inside the preview. Resetting or suppressing reverse video preserves the highlight but removes the effect the row is meant to demonstrate.",
      "concrete_case": "Highlight `|inverse` in a theme where the ordinary foreground differs from `selectedBg`. The unmodified reverse-video span shows a different background within the example even if the marker and padding retain `selectedBg`.",
      "recommendation": "Segment the selection chrome from the preview span. Prefer a narrowly specified exception that permits the genuine inverse background inside that span while keeping the marker, padding, and rest of the row selected. If uninterrupted background is non-negotiable, specify a different selected-state preview with the owner's approval instead. The exception interrupts the highlight at the swatch; either choice adds a render test that checks effective colors, not just escape sequences."
    },
    {
      "id": "CAT-2",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — Modifiers copies each line ready to paste in a format; Modifiers' columns and widths come from fixed facts",
      "finding": "The copy requirement says every line must display its exact syntax, while the layout requirement explicitly allows the written-text column to disappear.",
      "rationale": "The row's copy value and the rendered cell serve different purposes. Binding them together can make copy fail or return truncated syntax at narrow widths.",
      "concrete_case": "At a width where the written-text column drops, press `c` on the selected timed-visual row. The written syntax is invisible, but the clipboard still needs `$timed(notice, 8)` exactly.",
      "recommendation": "Keep exact clipboard text on the row model and treat the written-text cell as a width-dependent view of that value. Qualify the display requirement by column visibility and add a narrow-width copy test. This preserves copy behavior but makes the payload less discoverable until the copy confirmation appears."
    }
  ],
  "assumptions": [
    {
      "assumption": "The draft requires both modifier styling and the selection background to hold on a highlighted example, and lists `inverse` among the demonstrated attributes.",
      "status": "verified"
    },
    {
      "assumption": "The implementation represents `inverse` as terminal reverse video, or with equivalent effective foreground/background swapping.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Implementation details, renderer capabilities, and referenced rulings or ADRs outside the allowed artifacts.",
    "The proposal names only the `reference-overlay` delta; the read tool could not enumerate the specs directory to independently verify that no other delta files exist."
  ]
}