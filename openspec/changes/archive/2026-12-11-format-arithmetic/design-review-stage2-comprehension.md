{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "The design adds a delimited arithmetic expression, `$calc(...)`, and allows the same expression syntax inside `$bar(...)`, using a shared evaluator and the existing number formatter. It propagates operand names through configuration and binding checks, bases bar thresholds on the clamped drawn result, and adds documentation and a live overlay example. It also specifies parsing refusals and a small set of compatibility changes without changing the published provider contract.",
  "paraphrase_existing": "Formats currently substitute named variables and can draw a bar from one named variable; number modifiers format numeric readings. A binding reads the bar's argument once per sample, and the clamped result feeds both drawing and state selection. The format inspector supplies names to configuration and provider checks, while the Modifiers overlay shows live examples from the existing modifier table.",
  "recommendation": "Clarify the conflicting unknown-value and error-quoting rules, then define the existing language and configuration concepts needed to implement and use the change without consulting other artifacts.",
  "findings": [
    {
      "id": "COMP-1",
      "severity": "blocking",
      "location": "Decisions › The evaluator and the results; The bar",
      "finding": "The document gives incompatible instrument-blanking behavior for an unknown bar operand.",
      "rationale": "The evaluator says any unknown operand makes the entire instrument render nothing, label included, but the bar section says an unknown bar contributes nothing and the instrument renders nothing only when no other piece does. These lead to visibly different output and cannot both govern the same format.",
      "concrete_case": "A format contains known text and `$bar(thinking + 1)` while `thinking` has undefined text.",
      "recommendation": "State explicitly whether an unknown bar blanks the whole instrument or only the bar, including the label and other pieces, and align the evaluator, bar description and tests."
    },
    {
      "id": "COMP-2",
      "severity": "major",
      "location": "Decisions › The piece and its grammar",
      "finding": "The essential `NAME` grammar is referenced but never defined.",
      "rationale": "The tokenization rule depends on its longest match, including how periods and digit-led names interact with literals, but a reader cannot determine valid tokens or reproduce classification from the examples alone.",
      "concrete_case": "A reader cannot determine from the design whether an identifier containing an underscore or a multi-part dotted spelling is a single name, invalid input, or multiple tokens.",
      "recommendation": "Include the exact existing name grammar or a self-contained equivalent, and explain how its matches are classified as literals versus names."
    },
    {
      "id": "COMP-3",
      "severity": "major",
      "location": "Decisions › Every reader of the names a format writes; Plain formats, the timed piece and the word calc",
      "finding": "Several project-specific configuration concepts are used as if already defined: plain formats and kinds, composed variables and sets, flags, `active`/`inactive`, and the notice feed.",
      "rationale": "The design assigns important new validation, subscription and rendering behavior to these concepts, but does not explain what they represent or how an operator configures them. For example, saying a composed operand makes `formats` usable does not explain the condition a document must meet.",
      "concrete_case": "An operator reading the `$calc(notice + 1)` and `formats.miss` examples cannot infer what configuration creates those formats, why the notice feed opens, or why one context disallows calculations.",
      "recommendation": "Add a compact glossary and a minimal configuration example showing a composed variable, its plain kind formats, and how flags and active/inactive formats relate to an instrument."
    },
    {
      "id": "COMP-4",
      "severity": "major",
      "location": "Context; Decisions › Every reader of the names a format writes; Migration Plan",
      "finding": "Provider namespaces, registration, pending instruments, containment, and the distinction between document and instrument refusal are not explained as an end-to-end lifecycle.",
      "rationale": "These terms determine whether an operand holds an instrument, rejects a document, isolates a failure, or becomes usable later. The individual gate names and source locations do not establish the setup or explain what the user sees at each stage.",
      "concrete_case": "A document refers to `$calc(taiknr.saved * 2)` before its provider registers, and registration later supplies or fails to supply `saved`.",
      "recommendation": "Describe the provider/name relationship, the pending-to-registration transitions, containment boundary, and user-visible failure scope in a short worked example."
    },
    {
      "id": "COMP-5",
      "severity": "major",
      "location": "Decisions › The evaluator and the results; Every reader of the names a format writes; The documentation and the record",
      "finding": "The input reading model and fault boundary are not explained sufficiently to distinguish missing data, a numeric reading that throws, and a throwing provider-value getter.",
      "rationale": "The evaluator introduces separate text and number readings and mentions `numberOf` and an adapter without defining their interface. A numeric throw is described as no number with a fault and preserved output, whereas a getter throw is said to blank the instrument; the document does not say how an author recognizes which case applies.",
      "concrete_case": "A provider exposes a known text value whose numeric-reading function throws, versus a provider value whose property getter throws while the operand is resolved.",
      "recommendation": "Define the relevant reading fields or operations and show the path, visible output and recorded fault for each throw, missing number and unknown text case."
    },
    {
      "id": "COMP-6",
      "severity": "major",
      "location": "Decisions › The refusals a user reads",
      "finding": "The rule for how much malformed text to quote conflicts with its nested-parentheses example.",
      "rationale": "The general rule stops at the first `)`, but the pinned `$calc((1 + 2))` refusal quotes both closing parentheses. Implementers cannot know whether to scan to the first close, balance parentheses for diagnostics, or follow another rule.",
      "concrete_case": "For `$calc((1 + 2))`, the first-close rule yields `$calc((1 + 2)` while the sentence in the table quotes `$calc((1 + 2))`.",
      "recommendation": "Specify a single diagnostic boundary rule for nested and unclosed input, make the examples agree, and include corresponding bar cases."
    },
    {
      "id": "COMP-7",
      "severity": "minor",
      "location": "Decisions › The refusals a user reads; Plain formats, the timed piece and the word calc",
      "finding": "The bare `$calc` refusal is stated unconditionally even though the design also says it remains a normal value name.",
      "rationale": "A reader could conclude that every bare `$calc` is rejected, despite the explicit compatibility goal that `calc` is not reserved and the plain-format rule that it can be a set value.",
      "concrete_case": "A provider or plain-format value set actually supplies a value named `calc`, and a format writes bare `$calc`.",
      "recommendation": "Qualify the unknown-name example as applying only when the name is not supplied, and show the successful bare-name case."
    },
    {
      "id": "COMP-8",
      "severity": "minor",
      "location": "Context; Decisions › The evaluator and the results; The bar",
      "finding": "The relationship between a bar, threshold states, and the `format`, `active`, and `inactive` variants is not described before the new one-bar and state-selection rules rely on it.",
      "rationale": "The document identifies the inputs inspected and calls `stateAt`, but does not explain how a threshold selects a state or what the three formats represent. This makes the claimed effect of a calculated bar on configuration difficult to use or verify independently.",
      "concrete_case": "An operator wants `$bar(cost * 100)` to change appearance at a threshold and needs to know where to put the bar and which state format is selected.",
      "recommendation": "Add a small conceptual description and worked threshold example showing the calculated value, clamp, chosen state, and relevant format variant."
    }
  ],
  "assumptions": [
    {
      "assumption": "The design must be understandable without opening the referenced proposal, specifications, research, source files, or documentation.",
      "status": "verified"
    },
    {
      "assumption": "A bare `calc` can resolve successfully when the applicable variable or plain-format value set supplies that name.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Source code, existing documentation, specifications, proposal, research, owner rulings, and tests were not read, as required by the review brief.",
    "No implementation or runtime behavior was verified."
  ]
}