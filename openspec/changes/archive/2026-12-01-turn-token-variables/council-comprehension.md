{
  "mode": "council",
  "lens": "council-comprehension",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Clarify missing-usage behavior and reconcile the store and repaint contracts before design.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "specs/session-data-store/spec.md — The store holds the latest response's usage",
      "finding": "The latest assistant message is required to replace the stored counts, but the specification does not say what happens when that message has no usage or only some of the four counts.",
      "rationale": "The store must distinguish unknown from zero, yet the stated replacement rule cannot be applied unambiguously to an incomplete message. Formats and repaint comparisons need a consistent value.",
      "concrete_case": "An assistant message with no usage is appended after a response with nonzero counts, or the latest message found on session reload has only input and output counts.",
      "recommendation": "Define whether missing usage makes the whole reading unknown, retains prior values, or has another representation; specify partial counts and add append and re-seed scenarios."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "specs/session-data-store/spec.md — A pushed change that alters displayed data results in a repaint",
      "finding": "The repaint rule forbids repainting when no displayed datum changes but also requires a repaint whenever a turn boundary changes the latest response's usage, irrespective of what the row displays.",
      "rationale": "The turn variables are optional and no shipped default uses them, so a changed held turn reading can be undisplayed. The two instructions give different outcomes for that common configuration.",
      "concrete_case": "The default row displays session totals, a new response has all-zero usage, and the previous response had nonzero usage: session totals and every displayed value stay unchanged, but the stored turn counts change.",
      "recommendation": "State whether turn-boundary comparisons repaint on any held change or only on a displayed dependency, and align the general rule and scenarios with that choice."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "specs/session-data-store/spec.md — The store holds the data its instruments display",
      "finding": "The requirement says a datum enters the store only when a shared variable names it, while also requiring every datum an instrument needs or derives a displayed form from to be held.",
      "rationale": "An instrument can need a source datum without exposing that datum as its own shared variable. The specification gives no naming prerequisite or exception to reconcile those rules.",
      "concrete_case": "A new instrument derives a displayed value from a host datum but exposes only the derived value, so no shared variable names the source datum.",
      "recommendation": "Either require a shared variable for each source datum and explain how instrument authors add one, or explicitly allow held supporting datums needed to derive named values."
    },
    {
      "id": "C4",
      "severity": "minor",
      "location": "specs/statusline/spec.md — Five turn versions of the token totals, Before the session's first response",
      "finding": "The unknown-value example shows a format containing only the unavailable turn total, but does not explain what happens when it is combined with available variables or text.",
      "rationale": "An author cannot tell whether adding a turn count to an existing format blanks the entire instrument or only suppresses the unavailable piece before the first response.",
      "concrete_case": "An instrument has a label and format `$model $turnTotalTokens` in a newly started session.",
      "recommendation": "Give a mixed-format example defining whether the label, static text, and available variable remain visible, or cite the existing rule that determines the result."
    }
  ],
  "assumptions": [
    {
      "assumption": "The two capability spec files read are all the files under the change's specs directory.",
      "status": "unverified"
    },
    {
      "assumption": "An assistant message can lack usage or contain incomplete counts.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Directory enumeration was unavailable: reviewed the two spec.md files at the capability paths named in the proposal, but could not verify that no other files exist under specs/.",
    "Existing base specifications, source files, and referenced rulings were not read, as instructed."
  ]
}