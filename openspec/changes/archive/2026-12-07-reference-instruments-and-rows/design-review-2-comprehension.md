{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "The design adds Instruments and Rows sections to the existing reference overlay, with a menu for switching among them while preserving each section’s selection. Instruments lists declarations by source; Rows explains each configured placement, including its source or reason for fallback, current drawing and format. It extends the configuration read and existing instrument bindings so Rows can report this information without changing store timing or creating a second binding.",
  "paraphrase_existing": "The existing reference overlay opens on Variables and displays live values in a table for each source. A configuration read selects and normalizes one file, binds its row placements to holders and supplies warning information, while a registry tracks accepted extensions’ variables and instruments. The footer renders through bound instruments with provider failures contained, and the overlay uses a height budget and fixed-fact column widths.",
  "recommendation": "Clarify the placement outcome and display rules before implementation; the overall proposal and existing architecture are otherwise understandable from the document.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "D3. One rule decides a placement's outcome",
      "finding": "The outcome function lists four possible outcomes but does not explain how it associates the read’s per-name facts with a placement or which outcome wins when facts overlap.",
      "rationale": "An implementer cannot derive one unambiguous From statement, or verify agreement with the startup warning, from the listed inputs and texts alone.",
      "concrete_case": "A file definition’s format both names an extension that has not registered and meets a condition for an instrument-only refusal; the document describes both pending and refused facts but gives no selection order.",
      "recommendation": "Specify the matching keys and precedence for unknown, refused, pending and source, including how a late registration changes the selected outcome, with an overlapping-facts example."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "D2. The read's result carries each placement's static facts; D7. Where the footer draws something else",
      "finding": "The tenth-entry cutoff is not explicitly scoped to an individual footer row or to the complete placements list.",
      "rationale": "The design has multiple footer rows and flattens their placements into one list, so both readings are plausible; the choice controls holders, provider calls and which lines say not drawn.",
      "concrete_case": "Two footer rows each contain six instruments: the second row’s fifth instrument is the eleventh placement globally but the fifth in its own row.",
      "recommendation": "State the cutoff’s scope and add a multi-row example or test specifying which placements have holders and are read."
    },
    {
      "id": "C3",
      "severity": "minor",
      "location": "D7. Where the footer draws something else; Risks / Trade-offs, no live sample",
      "finding": "The no-sample rule says no line draws a value, while another D7 rule says a placement past the tenth displays `not drawn`; their precedence is not stated.",
      "rationale": "It is unclear whether `not drawn` is a status that remains visible without a sample or a Draws value that must be blank.",
      "concrete_case": "Open Rows before a live sample exists when the configuration contains an eleventh placement.",
      "recommendation": "State explicitly whether `not drawn` remains visible without a sample, and pin that combined case in a test."
    }
  ],
  "assumptions": [
    {
      "assumption": "Only design.md was available for this comprehension test; references to part 1, rulings and specs were not checked.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Source code, specs, research, owner rulings and existing tests, per the doc-only brief.",
    "Whether the proposed APIs and numerical expectations match the implementation."
  ]
}