{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "The design restyles the existing reference overlay with a shared palette, light-theme adaptations, wrapped text, source-tab windowing, and revised copy feedback. It replaces the Rows table with a live picture made using the footer’s own layout, plus a selectable instrument card and configuration-source statement. The implementation keeps footer behavior and configuration unchanged and ships with the earlier overlay work in one release.",
  "paraphrase_existing": "The existing /jefferson overlay has a wordmark and four letter-keyed sections showing live Variables, Instruments, Rows, and Modifiers; Rows is currently a four-column text table. Its view remembers selection and scroll state and serializes copy operations, while configuration and footer components provide placement and rendering information. The document says the current appearance is cramped, clips descriptions, hides source tabs, and makes Rows difficult to understand.",
  "recommendation": "Clarify the footer-picture interface, Rows data semantics and empty state, and constrained-height rendering before implementation; resolve the light-theme readability inconsistency.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "D4. Stateless footer picture entry point and Placement.align; D7. Rows picture width, windowing, card format, and 5 source states",
      "finding": "The new footer-picture API does not define the types and callback contract needed to connect the row renderer to the Rows builder.",
      "rationale": "The signature names sampleReadings and readText without specifying their types, callback arguments, or return value, and FooterPicture<T> is not defined as a return shape. The described anchor and squeezed records do not explain how a caller receives and associates them with picture lines and placements.",
      "concrete_case": "An implementer wiring reference-rows.ts to renderFooterPicture must decide what readText receives and returns, and how to locate the corresponding line and placement in the result.",
      "recommendation": "Specify the complete generic signature, readText callback contract, returned line/anchor/squeezed types, and the mapping from returned records to placement items."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "Module & File Placement: reference-rows.ts; D7. Card fields",
      "finding": "The Rows card relies on project-specific outcome and drawing concepts without explaining their meanings or user-visible text.",
      "rationale": "The document references placementOutcome.text, source, fallback, unknown, pending, refused, contained, and live, but does not define how each state arises or what the from field says. Referring to the shared outcome rule and containment helper does not make the card behavior understandable from this document alone.",
      "concrete_case": "For an unknown instrument, a pending reading, or a contained draw, a reader cannot determine the card’s from text or reliably decide which format branch applies.",
      "recommendation": "Define the outcome states and live/contained distinctions, and provide the from and format behavior for each, including representative displayed strings."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "D3. Generic section bodies; D6. 9-tier physical-row height budget; D7. Rows picture width, windowing, card format, and 5 source states",
      "finding": "The picture layout assumes a picked item and picture row without defining an empty or unselectable picture state.",
      "rationale": "The generic picture body permits empty items and pictureLines arrays, but the layout and pointer formulas require a picked item, pickedLine, and row label. The document does not state an invariant that forbids emptiness or an alternative display and navigation behavior.",
      "concrete_case": "A picture body with items: [] and pictureLines: [] has no picked row from which to build the core, calculate a window, or select a card.",
      "recommendation": "Either specify and establish a nonempty invariant for every picture body, including configuration fallback cases, or define the empty-state rendering, selection, navigation, and copy behavior."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "D1. Dark vs Light element table; D1. Note on light-terminal contrast",
      "finding": "The claim that all readable text uses high-contrast theme roles conflicts with the rule that group-heading titles retain painting colours on light terminals.",
      "rationale": "Group titles are meaningful text, not merely decorative furniture, and the document gives some of their painting colours contrast ratios below 4.5:1 on white. A reader cannot tell whether those labels are intentionally exempt from the legibility goal or should use theme text colours.",
      "concrete_case": "A sea-coloured group title on a white light terminal retains a colour documented at 2.58:1, despite the claim that all readable text uses text, muted, or error.",
      "recommendation": "Distinguish text from decorative elements explicitly and either assign readable light-theme roles to group titles or document their specific contrast exception and acceptance criteria."
    },
    {
      "id": "C5",
      "severity": "minor",
      "location": "D6. 9-tier physical-row height budget; D5. Wrapping caps",
      "finding": "The height budget does not specify how a multi-row extension sentence behaves when its full wrapped height cannot fit alongside higher-priority furniture and the reserved body row.",
      "rationale": "The sentence is described as sentenceRows wrapped rows, but the layout does not say whether to omit it, show a truncated subset, or displace lower-priority content when only part of it fits. This leaves both the user's visible context and the layout calculation ambiguous.",
      "concrete_case": "On an extension tab with a three-row sentence and a short terminal that leaves room for only one sentence row after the reserved body row, hints, frame, menu, and tabs, the expected output is unspecified.",
      "recommendation": "Define whether the sentence is an all-or-nothing block or can be clipped, including its ellipsis behavior and how its allocated height is computed."
    }
  ],
  "assumptions": [
    {
      "assumption": "The design document is the sole source for this comprehension review; referenced rulings, specifications, implementation files, and mock were not consulted.",
      "status": "verified"
    },
    {
      "assumption": "A generic ReferencePictureBody can contain no items or picture lines because no nonempty invariant is specified in the document.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Source code, referenced specifications and rulings, visual mock, and existing tests, as required by the doc-only brief.",
    "Runtime behavior, terminal contrast measurements, and implementation feasibility."
  ]
}