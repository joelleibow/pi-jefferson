{
  "mode": "council",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design after aligning Rows' containment requirement with the existing provider-variable boundary. The feature itself is owner-requested, the content/view placement is sound, and no new dependency, polling mechanism, parallel binding, or generic plugin framework is needed.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/reference-instruments-and-rows/specs/reference-overlay/spec.md:442–454, “A provided instrument Rows draws is contained”",
      "finding": "The new requirement promises the existing footer boundary but specifies different ownership and fault semantics: it covers an instrument an extension provides, records “that instrument's own fault,” and requires exactly one warning naming the extension and instrument. The existing boundary follows provider variables regardless of who declared the instrument, and its outer escape fault is scoped to each referenced extension, not to the instrument.",
      "rationale": "Source: configuration.ts:862–876 wraps every binding with nonempty bound.namespaces, including shipped and file-defined instruments. components/instruments/instrument-binding.ts:371–397 implements containProvided by recording one existing render-threw fault for each namespace, with the sentence “an instrument naming <extension>'s variables failed to render.” Requiring an instrument-specific warning would introduce a second attribution mechanism or change existing warnings, contrary to the proposal's unchanged-warnings scope and the orientation's settled instruction to reuse containment with no new fault kind.",
      "concrete_case": "A file-defined pomodoro instrument references variables from extensions alpha and beta. Alpha's variable returns a thenable whose then getter throws past its adapter. The footer's existing containProvided boundary contains the escape and records extension-scoped render-threw faults for alpha and beta. Rows must contain this file-defined instrument too, but the new requirement only explicitly covers extension-provided instruments and its exactly-one, instrument-naming warning cannot be supplied by the boundary it mandates.",
      "recommendation": "State that Rows uses the existing containment for every instrument whose formats reach provider variables, irrespective of declaration source. Require the existing fault scopes, deduplication, and warning wording rather than an instrument-specific fault or exactly one warning overall. Add a scenario using a shipped or file-defined instrument that references provider variables; preserve the existing boundary rather than adding a Rows-specific wrapper policy."
    }
  ],
  "assumptions": [
    {
      "assumption": "The need for Instruments and Rows, live Rows values, per-section builders at the source root, and one-entry accommodation of part 3 are settled requirements rather than optional scope to reconsider.",
      "status": "verified"
    },
    {
      "assumption": "The existing reference content/view seam can be extended without a second overlay or a second navigation framework.",
      "status": "verified"
    },
    {
      "assumption": "The registry needs a small declaration-enumeration seam, while file definitions and placement provenance must remain scoped to the configuration read rather than enter the registry.",
      "status": "verified"
    },
    {
      "assumption": "A read-only inspection operation on the existing binding is preferable to creating a second reference-only binding, provided it reuses state selection and cannot forward expiry.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No part-2 design exists yet, so exact new file paths, export-pin additions, section descriptor shape, column plans, and the expiry-free binding inspection contract remain for design review.",
    "No interactive pi session or runtime tests were run in this read-only council pass.",
    "Provider repositories were not inspected; conclusions use Jefferson's declaration adapter, binding, registry, configuration, and the supplied research.",
    "The full source and test suites were not exhaustively audited; repository inspection focused on reuse, responsibility placement, and the configuration/binding/reference seams."
  ]
}