{
  "mode": "council",
  "lens": "council-comprehension",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Resolve the remaining format, lifecycle, and configuration contracts in the design, and provide end-to-end examples for document and provider authors.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "specs/statusline/spec.md — A bar's number is what its thresholds watch; A threshold compares the bar's own reading; proposal.md — O5",
      "finding": "The threshold-driving variable is undefined when different state formats draw different bars, or when only a threshold format draws a bar.",
      "rationale": "Users cannot predict which number selects the state, and the state-dependent format creates a circular choice unless the watched variable is specified independently.",
      "concrete_case": "A top-level format draws $bar(contextPercent), while a threshold format draws $bar(contextTokens); alternatively the top-level format has no bar and the 70 state contains one.",
      "recommendation": "Decide whether all bar-bearing formats must name one identical variable, specify how it is discovered before state selection, and provide rejection and threshold-only examples."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "specs/statusline/spec.md — A variable's name carries at most one namespace; A document defines a custom instrument; An entry names the instrument its cell renders; proposal.md — O8, O3",
      "finding": "The lifecycle and diagnostics for references to provider variables are only partly specified, especially while providers register late or never register.",
      "rationale": "A user needs to know whether a missing namespace or a missing variable is a document error, a placeholder, or a temporary state, and whether registration updates the affected rows without a restart.",
      "concrete_case": "A custom llm format names $taiknr.tokensWithheld when taiknr is absent at startup, registers later without that variable, or registers later with it.",
      "recommendation": "Specify validation, warnings, placeholders, revalidation and repaint for absent providers and unknown variables in present providers, including default provider formats and multiple affected rows."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "specs/statusline/spec.md — The notice instrument; A notice's text is a format with declared variables; proposal.md — O4",
      "finding": "Making $notice shared leaves its expiry, notice-specific options and gate unclear outside the shipped notice instrument.",
      "rationale": "The spec says notice visibility stays as today while any format may name it, but does not tell a document author how a custom instrument obtains or configures that timed behavior.",
      "concrete_case": "A custom llm format includes $model and $notice, and a notice expires or has an empty configured kind text; the document also sets notice formats or seconds on one instrument.",
      "recommendation": "Define where notice formats and seconds are configured, how timed visibility and blanking apply to all users of $notice, and whether shared settings or per-instrument settings control it."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md — Provider code costs one entry and no more; specs/statusline/spec.md — A bar of a value that is no number draws empty",
      "finding": "Provider numeric-reading failures have conflicting user-visible results: the general rule says they blank the entry, but the specific bar scenario says to draw an empty track.",
      "rationale": "A provider author or operator cannot predict whether surrounding text disappears or a degraded bar remains, nor distinguish a legitimate nonnumeric value from a faulty provider callback.",
      "concrete_case": "A provider numeric reading returns \"50\", NaN, or throws while the instrument format contains literal text and $bar for that variable.",
      "recommendation": "Choose and state the behavior separately for throws, wrong types and non-finite numbers, including warning frequency, and align both requirements and scenarios."
    },
    {
      "id": "C5",
      "severity": "major",
      "location": "specs/statusline/spec.md — A document defines a custom instrument; A bare name means the default instrument of that name; proposal.md — O9",
      "finding": "Custom instrument naming and configuration lack a complete user-facing contract.",
      "rationale": "The document does not establish valid custom-name characters, their default label, or whether a custom instrument has a fully qualified spelling, so authors cannot reliably choose names or predict their rendered output.",
      "concrete_case": "A document defines llm with only a format and then places llm, jefferson.custom.llm, or a bare name containing punctuation.",
      "recommendation": "Specify the name grammar, reserved names, default label, and accepted row and configuration spellings, with collision and invalid-name examples."
    },
    {
      "id": "C6",
      "severity": "minor",
      "location": "specs/statusline/spec.md — A document defines a custom instrument; specs/instrument-registration/spec.md — A registration carries one declaration per instrument",
      "finding": "The examples do not show a complete runnable document with a row placing a custom instrument, or the concrete shape of a new provider registration.",
      "rationale": "The main user and provider journeys require assembling undocumented JSON and API structures from fragments, making the breaking migration difficult to perform or verify.",
      "concrete_case": "An existing provider author tries to move per-instrument variables to registration level and a user tries to add the llm example to a row.",
      "recommendation": "Include a complete configuration example with rows and an illustrative typed registration, including fields, variables, a namespaced default format and the revised options."
    },
    {
      "id": "C7",
      "severity": "minor",
      "location": "specs/statusline/spec.md — An instrument's format is plain text and variables, scenario A backslash before a letter; Jefferson's variables are the bare names",
      "finding": "The escaping example uses $idle as if it were an instrument-format variable even though it is absent from the exhaustive shared-variable list.",
      "rationale": "It is unclear whether the example is a notice-kind text, where values are local, or an instrument format that should reject the unknown bare variable.",
      "concrete_case": "An author copies $idle\\m into an instrument format expecting the documented 6m result.",
      "recommendation": "Use a shared variable for the instrument-format escape example or explicitly place $idle in a notice kind's text and reconcile that section's escaping rules."
    }
  ],
  "assumptions": [
    {
      "assumption": "The change's two declared capability names correspond to specs/statusline/spec.md and specs/instrument-registration/spec.md.",
      "status": "verified"
    },
    {
      "assumption": "No other files exist below the specs directory beyond the two capability spec files read.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "How should threshold selection work when formats in different states name different bar variables?",
      "options": [
        "Require one identical bar variable across all formats of an instrument.",
        "Choose an explicitly configured threshold variable independently of the displayed bars.",
        "Select a driving variable using a documented state-format precedence rule."
      ],
      "recommended_option": "Require one identical bar variable across all formats of an instrument.",
      "why": "It avoids circular selection and makes the controlling number visible in the formats without introducing another option."
    },
    {
      "question": "What should authors see while a referenced provider variable is unavailable?",
      "options": [
        "Accept provisionally, render the affected entry as a placeholder, warn after startup and revalidate on registration.",
        "Reject the document immediately if the namespace is not registered.",
        "Delay all document activation until every referenced provider registers."
      ],
      "recommended_option": "Accept provisionally, render the affected entry as a placeholder, warn after startup and revalidate on registration.",
      "why": "It matches the documented late-registration experience for missing instruments while preserving useful rows."
    },
    {
      "question": "What is the intended fault behavior when a provider's numeric-reading callback fails?",
      "options": [
        "Blank the affected entry and report the fault.",
        "Keep the entry and draw an empty bar while reporting the fault.",
        "Use an empty bar for invalid values but blank the entry for thrown exceptions."
      ],
      "recommended_option": "Keep the entry and draw an empty bar while reporting the fault.",
      "why": "It preserves surrounding information and matches the explicit invalid-bar scenario and the general nonnumeric bar behavior."
    }
  ],
  "not_checked": [
    "Repository source, base specifications, research and owner rulings were not read, as required by the brief.",
    "The available read tool cannot enumerate a directory; both capability spec files named by the proposal were read, but the existence of any additional files under specs could not be checked."
  ]
}