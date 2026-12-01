{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Revise before approval: specify how the existing provider-field store reaches registry lookup, and move formatter helper mechanics out of the high-level design. The proposed leaf formatter placement, single modifier table, existing fault-channel reuse, and deliberate absence of caching or dependencies otherwise fit the repository.",
  "findings": [
    {
      "id": "ZO-01",
      "severity": "major",
      "location": "openspec/changes/number-modifiers/design.md — Module & File Placement, “Dependencies run one way”, “Untouched”, and D4",
      "finding": "The design gives registration.ts responsibility for joining variables with live field declarations, but supplies no connection to the existing ProviderFields instance and explicitly leaves startup.ts untouched. Importing provider-fields.ts does not provide access to the instance that actually holds accepted declarations.",
      "rationale": "Source: extensions/jefferson/registration.ts:70-91 constructs a registry with no dependencies and stores only variables, declarations, and registration marks. extensions/jefferson/startup.ts:43-55 independently constructs createRegistry() and createProviderFields(repaint), passing both only to the listener. extensions/jefferson/registration-listener.ts:543-544 updates these separate instances. The zoom-out standard requires dependencies to be composed at the composition root rather than locating shared state inside business code. The proposed import alone cannot implement the promised live join without introducing another store, hidden shared state, or an unlisted wiring change.",
      "concrete_case": "An extension first registers archiving with numeric reading 1200 and later declares its boolean field archiving. The listener updates its existing fields instance, but registry.variable('ext.archiving') has no reference or reader through which to observe that declaration. The required next-render switch from grouped number to original text therefore cannot occur along the documented data flow.",
      "recommendation": "Keep the single existing field store and inject a narrow live field-type reader into createRegistry at startup, creating the field store before the registry. Add startup.ts to the modified-file list and describe this composition-root connection explicitly; registration.ts should consume the injected capability, not construct or globally discover a field store. Preserve render-time lookup so later declarations remain visible."
    },
    {
      "id": "ZO-02",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/design.md — D6 option-assembly table and D7 rounding implementation",
      "finding": "The formatter section drops below design altitude by prescribing individual Intl option assignments and a toFixed-to-number helper implementation rather than limiting itself to the formatter boundary and required rounding contract.",
      "rationale": "Source: zoom-out-standard.md §4 explicitly puts helper internals outside design.md. D7's requirement for one rounding step at the appropriate scaling boundary is architecturally relevant and required by the settled rulings, but prescribing the conversion expression is not. D6 similarly repeats implementation-level option assembly after the spec and rulings already establish the observable results. These details make future implementation corrections appear to require architectural redesign.",
      "concrete_case": "An implementer finds that the toFixed-based conversion needs adjustment for decimal half-boundary inputs while preserving the stipulated half-away-from-zero behavior. The document currently treats that helper mechanism as a design decision even though the formatter interface, ownership, data flow, and user contract are unchanged.",
      "recommendation": "Retain the single formatter entry point, platform-Intl choice, supported composition rules, rounding semantics, and per-family rounding boundaries. Move exact option assembly and numeric-conversion mechanics into implementation tasks or formatter tests; do not reopen the settled platform or rounding behavior."
    }
  ],
  "assumptions": [
    {
      "assumption": "The existing compactCount helper is intentionally not reusable for locale-aware number modifiers because it encodes different, explicitly preserved default-text conventions.",
      "status": "verified"
    },
    {
      "assumption": "A pure number-format.ts leaf under extensions/jefferson/ is consistent with the repository's responsibility-based placement of shared logic and needs no speculative directory hierarchy.",
      "status": "verified"
    },
    {
      "assumption": "Provider field declarations and registry variables currently live in independently constructed instances composed in startup.ts.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No files were edited and no tests or platform probes were executed; this was a read-only design and source-structure review.",
    "Exact Intl output and numeric edge-case correctness were not independently remeasured; platform claims were assessed from the research and settled rulings.",
    "Task-list completeness and post-draft implementation changes are outside this Stage 1 review."
  ]
}