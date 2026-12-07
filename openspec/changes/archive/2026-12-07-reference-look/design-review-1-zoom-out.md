{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Request changes to reconcile wrapped-item visibility with the new short-height budget. Responsibility placement and reuse are otherwise sound: retain the existing builders/view split, shared footer layout, and single reference palette without additional architectural layers.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/reference-look/design.md:374-384, 415-434 (D5 wrapping caps; D6 physical-row height budget)",
      "finding": "The physical-row budget still assumes a one-row highlighted item, while the scroll contract requires every row of a wrapped highlighted item to fit. A fixed four-row meaning cap only guarantees fit at the body floor, not at the smaller body heights D6 explicitly supports.",
      "rationale": "D6 allocates one highlighted physical row before allocating frame, menu, tabs, and headers, then promises that scrolling keeps every physical line of the highlighted item inside the body. Scrolling cannot fit a four-row item into a one-row viewport. The existing view and V25 height tests were designed around single-row selectable lines; changing the scroll index to physical rows does not address this root assumption. This does not reopen the settled choice of bounded wrapping or introduce new navigation keys; it concerns the newly specified integer budget below the body floor.",
      "concrete_case": "At render width 78, highlight a provider variable whose meaning reaches MEANING_ROW_CAP = 4 and render with four usable rows. D6 spends two rows on frame edges and one on hints, leaving one body row, yet lines 433-434 require all four physical rows of the selected item to be visible. Either the item is cut, the hints/frame are displaced contrary to the stated budget, or output exceeds usable height. The same incompatibility occurs at several larger heights before the body grows to four rows.",
      "recommendation": "Specify one explicit compact-table contract for body heights below the selected item's wrapped height, owned by reference-view.ts. For example, cap the displayed selected meaning to the available body rows with an ellipsis, retaining its name/copy identity, and qualify the full-item visibility guarantee accordingly. Keep the settled normal-height caps and key set. Add selected multi-row-item tests at usable heights 1-4 and around the first height that holds the complete item, rather than testing the height budget only with single-row fixtures."
    },
    {
      "id": "ZO-2",
      "severity": "minor",
      "location": "openspec/changes/reference-look/design.md:374-378 (D5, wrapCapped helper recipe)",
      "finding": "The design drops from the wrapping contract into helper implementation mechanics by prescribing wrapCapped's arguments, array results, cap-minus-one indexing, and how to join the remaining text before truncation.",
      "rationale": "The zoom-out standard explicitly keeps helper internals out of design.md. The settled decision requires bounded, column-safe wrapping with an ellipsis, and the design appropriately owns the numerical caps; it does not require a particular array-manipulation recipe. Keeping both the observable contract and its helper algorithm here increases maintenance without adding an architectural boundary.",
      "concrete_case": "An implementation using wrapTextWithAnsi and an equivalent ANSI-safe capped-line construction could satisfy every specified empty-text, hard-break, width, cap, and ellipsis behavior while differing from the mandated 'row cap - 1 joined with the remaining text' procedure. The design would then unnecessarily constrain or duplicate implementation detail.",
      "recommendation": "Keep the cap constants, empty-text behavior, terminal-column safety, and final-row ellipsis guarantees in D5. Move the named helper and its line-array manipulation recipe into tasks.md or implementation tests; do not add another module or abstraction."
    }
  ],
  "assumptions": [
    {
      "assumption": "The council-settled footer-picture seam, generic body union, view-owned highlight, palette placement, and bounded wrapping are binding and should not be reconsidered in this pass.",
      "status": "verified"
    },
    {
      "assumption": "The proposed module placements preserve the repository's existing responsibility split: process-flow builders at extensions/jefferson/, presentation under components/reference/, and shared footer layout under components/row/.",
      "status": "verified"
    },
    {
      "assumption": "Prototype P1 measurements and host-version compatibility claims accurately describe the proposed extraction; this review inspected the existing renderer but did not rerun the prototype.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No files were edited, and no tests, typecheck, archive sequence, or prototype were executed.",
    "Terminal appearance, contrast, pointer placement, and visual fidelity to the approved mock were not evaluated live.",
    "Detailed ANSI parser correctness and every width-table arithmetic case were not exhaustively audited; this was the initial zoom-out review."
  ]
}