{
  "mode": "council",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design with one small impact correction. The overlay solves the stated transcript problem without a parallel report, new dependencies, polling, or premature machinery for the two stacked changes. Keep startup as wiring, the content builder pure, and components/reference responsible only for presentation; reuse the registry, variable-key rules, composed-text resolution, and host UI utilities already present.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "minor",
      "location": "openspec/changes/reference-overlay/proposal.md, Impact — Changed; extensions/jefferson/components/instruments/instrument-binding.ts:260–322",
      "finding": "The impact list names the contract and registration listener for the two metadata keys but omits adaptProvidedVariables, which reconstructs both ordinary and composed provider variables before the registry receives them.",
      "rationale": "Adding optional properties to ContractVariable automatically extends the internal type, but does not preserve those properties at runtime. Both adapter branches construct fresh objects with selected members. research-eleanor.md, “Current command/report and registry,” explicitly identifies this adapter as part of the metadata path. The existing adaptation boundary should own this work rather than teaching the overlay to recover raw registrations or adding another metadata store.",
      "concrete_case": "A provider registers saved with group: \"Savings\" and meaning: \"what this session has saved so far\". If implementation follows only the listed contract/listener edits, VARIABLE_COPY retains the strings but adaptProvidedVariables drops them; registry.variableSets() then supplies a variable without either property, so the overlay cannot fulfill the declared-group scenario. The composed branch drops them in the same way.",
      "recommendation": "Add components/instruments/instrument-binding.ts to the impact list and carry the vetted optional metadata through both existing adapter branches. Plan an integration assertion from provider registration through registry.variableSets() to the content builder for ordinary and composed variables; do not introduce a second lookup path."
    }
  ],
  "assumptions": [
    {
      "assumption": "The latest owner rulings, including R17's three stacked changes and corrected R16 mode behavior, govern over older research recommendations.",
      "status": "verified"
    },
    {
      "assumption": "The existing registry already exposes accepted variable sets in registration order, and variableKey already owns full-name construction.",
      "status": "verified"
    },
    {
      "assumption": "The existing report provides reusable composed-text and normalization behavior through format.ts exports; replacing its presentation does not require a second format evaluator.",
      "status": "verified"
    },
    {
      "assumption": "The pure content builder can consume existing readings and registry sets while the reference view receives plain rows, satisfying the current grouping-directory import rule.",
      "status": "verified"
    },
    {
      "assumption": "The shared host TUI repaint path is sufficient for live values without an overlay subscription or timer.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No interactive pi session, clipboard operation, terminal resize experiment, or automated tests were run; this was a read-only pre-design review.",
    "The shared-TUI redraw behavior and cross-version compatibility were assessed from the supplied Chidi and Michael research, not independently retraced through installed host implementations.",
    "No design.md exists in the supplied change, so exact new filenames, DTO ownership, scrolling implementation, and final dependency edges remain for the design review.",
    "Historical owner rulings outside the supplied change were not independently read in full; this pass used the binding current rulings and Michael's orientation for historical constraints."
  ]
}