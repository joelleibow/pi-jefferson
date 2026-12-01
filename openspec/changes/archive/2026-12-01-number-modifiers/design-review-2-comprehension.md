{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "The design adds eleven modifiers that combine into a single number-formatting specification for each format piece. The binding supplies a guarded numeric reading and an optional document locale, and a new formatter uses Intl to produce text before existing mutations run. Provided variables whose same-named fields are declared Boolean retain their numeric readings for bars and thresholds but are excluded from number formatting.",
  "paraphrase_existing": "Variables can already carry both text and an optional numeric reading; bars and thresholds read the number through a guarded binding path. Format resolution currently uses the text, then applies mutations and styles without reading the number. Provided variables are stored on an extension’s first accepted registration, while field declarations can be added by later registrations.",
  "recommendation": "Revise the design to make the key formatting and fallback contracts understandable without consulting inaccessible artifacts.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "Decisions D1, D6–D9",
      "finding": "The document names the modifiers but does not explain enough of several user-visible formatting contracts; D6 explicitly delegates the expected strings to other documents.",
      "rationale": "A reader cannot derive a complete implementation or predict outputs from the design alone, particularly where Intl's defaults do not directly describe the intended input or scaling.",
      "concrete_case": "The example says 11.798599999999999 becomes 11.8%, but does not state the percent input convention or how it maps to Intl. The bytes examples reach kB and MB but do not define the unit ladder and selection rule.",
      "recommendation": "State the percent input convention and transformation, the byte units and scaling rule, and representative outputs for the modifier families in the design."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "Decision D8",
      "finding": "The duration algorithm leaves the zero-duration result unspecified: it emits only nonzero parts, so zero produces no parts to format or join.",
      "rationale": "Zero is a normal numeric reading, and neither the output nor its interaction with digit and sign modifiers can be determined from the described algorithm.",
      "concrete_case": "A variable with numeric reading 0 is rendered with |duration, or with |duration|decimal; the prescribed split produces no nonzero parts.",
      "recommendation": "Specify the zero-duration output and how digit and sign options apply when the only displayed component is zero."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "Decisions D3–D4; Risks / Trade-offs",
      "finding": "The general resolver behavior when a number modifier receives no usable number is not explicitly defined.",
      "rationale": "The design says the binding returns no number for Boolean and non-finite readings, and describes text fallback for one provider-fault risk, but does not connect all absence cases to a uniform rendering contract.",
      "concrete_case": "A known variable has text but no numeric reading, or is backed by a Boolean field, and its format contains |decimal.",
      "recommendation": "State explicitly what renders for an absent, Boolean, non-finite, or faulting numeric reading, including whether subsequent mutations still run."
    },
    {
      "id": "C4",
      "severity": "minor",
      "location": "Decision D5; Migration Plan, post-merge hand-off",
      "finding": "The locale setting is described through validation APIs without stating its configuration shape or showing a complete accepted and rejected example.",
      "rationale": "An operator or implementer cannot tell from the document whether the setting is a single string or whether other inputs accepted by an Intl API are permitted; the user documentation is deferred to a non-gated docs pass.",
      "concrete_case": "A document sets locale to an array of language tags, an empty string, or null: the design does not explicitly classify each input.",
      "recommendation": "Define the accepted type and absence semantics, give one configuration example and representative rejection cases, and ensure the user-facing documentation is available when the option ships."
    }
  ],
  "assumptions": [
    {
      "assumption": "This review is limited to design.md even though the design refers to other artifacts for observable behavior.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "The contents of the referenced specs, rulings, research, source files, and existing user documentation.",
    "Whether the proposed outputs agree with the actual behavior or external requirements."
  ]
}