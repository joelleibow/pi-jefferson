{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "The design adds optional `active` and `inactive` formats to instruments and their threshold states. Each sample chooses a threshold state using the bar’s number, then chooses text using the latest reported value of the one named Boolean field, falling back to `format` when there is no report or matching key. Settings validation identifies that flag once, the binding uses the accepted name, and the registration order changes so the first join sees the field declarations. Existing readers and option lists are extended to account for the new formats.",
  "paraphrase_existing": "Providers can declare Boolean fields, and an adapter exposes whether a variable corresponds to such a field, although that recognition currently depends on the variable having a number. An instrument’s bar number selects a layered state before its text is resolved, and an inspector gathers names and checks bar and composed-variable constraints. Configuration validates settings at read time or when a provider joins, using different refusal channels; the join runs only once. The registration currently accepts variables before declaring fields, so that join cannot see fields from the registration that triggered it.",
  "recommendation": "Clarify the validation order, later-registration behavior, and project-specific terms before implementation.",
  "findings": [
    {
      "id": "COMP-01",
      "severity": "major",
      "location": "Decisions D4–D5, D7",
      "finding": "The design does not specify how the flag check preserves a name’s format/key provenance or determines the first and second flags in a stable order.",
      "rationale": "D4 walks the inspector’s aggregated `names`, but D5 assigns the second flag’s fault to the key in which it occurs and reports the first flag. The document does not explain how an aggregated name is mapped back to a key, or which occurrence takes precedence when it appears in several formats.",
      "concrete_case": "Two Boolean variables occur as `$a $b` in `active` and `$b $a` in `inactive`; the identity of the second flag and which fault kind to report are not determined by the described walk.",
      "recommendation": "Define the traversal and deduplication order across states and keys, and specify how the responsible occurrence and fault kind are retained or recovered."
    },
    {
      "id": "COMP-02",
      "severity": "major",
      "location": "Decisions D3–D5; Risks / Trade-offs",
      "finding": "The one-flag rule’s meaning after a later registration is unclear.",
      "rationale": "The field-type answer is live, while the flag check and chosen name are settled once and the join is not rerun. The documented later-declaration example only covers a previously refused instrument, not an already accepted instrument whose other named variable later becomes a flag.",
      "concrete_case": "An instrument names variables A and B and writes `active`; A is declared Boolean at its join and B is not, so A is accepted. A later registration declares B Boolean while the live type reader is still used.",
      "recommendation": "State whether the one-flag limit applies only to declarations at validation time, what the binding does after B becomes Boolean, and whether any warning or revalidation occurs; add this case to the proposed coverage."
    },
    {
      "id": "COMP-03",
      "severity": "minor",
      "location": "Context; Decisions D4–D5; Migration Plan / Observability",
      "finding": "The `own` and `channel` refusal channels are named but not explicitly defined, and the observability summary sounds broader than the documented document-wide refusals.",
      "rationale": "D5 gives examples of whole-document and instrument-only refusal, but does not directly map each channel to its outcome or explain the join’s handling of them. The observability section says the rest of the document renders for a refused instrument without distinguishing a document rejection.",
      "concrete_case": "A reader cannot confidently determine the effect of a malformed `active` format on an instrument naming a provider variable, because parsing faults are described as `own` while the provider-variable flag check is described as `channel`.",
      "recommendation": "Define each channel and its read-time and join-time outcomes, including the default-row behavior for document rejection, and qualify the observability summary accordingly."
    },
    {
      "id": "COMP-04",
      "severity": "minor",
      "location": "Context; Decisions D1, D5, D7",
      "finding": "Project-specific concepts including a composed variable, the `formats` setting, and `fills` are used without enough explanation to understand the constraints on the new keys.",
      "rationale": "The design relies on the second-composed fault, compares the new flag check to the composed check for `formats`, and makes the selected format determine `fills`, but does not explain what these concepts mean in the system or why they affect the user.",
      "concrete_case": "A reader seeing that `active` can trigger a second-composed fault or change a sample’s `fills` cannot tell what configuration causes the fault or what visibly changes in the row.",
      "recommendation": "Add brief definitions and a small example showing a configured flag, its `active`/`inactive` formats, and how a composed variable or filling format affects validation or rendering."
    }
  ],
  "assumptions": [
    {
      "assumption": "This comprehension review is limited to the named design document; referenced specifications and source files were not consulted.",
      "status": "verified"
    },
    {
      "assumption": "The inspector’s aggregated `names` does not have an already documented provenance or ordering contract elsewhere in this document.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Referenced specifications, research, rulings, source code, and tests.",
    "Whether the proposed code changes compile or the described tests pass."
  ]
}