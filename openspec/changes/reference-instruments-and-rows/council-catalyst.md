{
  "mode": "review",
  "lens": "council-catalyst",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design with a read-only frame input and the host’s existing repaint path. Specify that placements beyond the footer’s draw limit never invoke a renderer, and keep tab identity separate from its display label.",
  "findings": [
    {
      "id": "CAT-1",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — The overlay leaves the store's readings alone; Rows shows what each placed instrument draws now",
      "finding": "A read-only sample makes each render current, but does not make a render happen. The deltas test what the next frame shows without establishing what requests that frame when the user presses no key.",
      "rationale": "Freshness does not require the overlay to own a timer, subscription, or store access. The useful separation is between host-owned repaint scheduling and a content function that reads one sample per frame. The trade-off is that Rows inherits the host’s repaint cadence and coalescing, so the design must verify the event-to-repaint path rather than infer it from per-frame reads.",
      "concrete_case": "Leave Rows open with no input and send a provider report that changes a displayed value. If the existing report path updates the sample but does not request a repaint that includes the overlay, the next-frame assertion can pass under a forced test render while the user keeps seeing the old value.",
      "recommendation": "Name and verify the existing report-to-overlay repaint path, then test a provider report without sending a key or manually forcing a render. If no such path exists, surface the requirement conflict before implementation rather than adding a private overlay timer or subscription."
    },
    {
      "id": "CAT-2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — Rows shows what each placed instrument draws now; An instrument past the tenth is listed and marked as not drawn; A provided instrument Rows draws is contained",
      "finding": "The deltas require both a current value on each line and a line for instruments the footer never draws, but do not explicitly say that those extra lines must skip rendering.",
      "rationale": "Listing a placement and executing its renderer are separate operations. Treating them as one can invoke provider code the footer would never invoke, and a fault boundary does not undo the call or prevent it from recording a new fault. The trade-off of separating the paths is an explicit eligibility branch and tests to keep that branch aligned with the footer ceiling.",
      "concrete_case": "Put a provided instrument in position 11 and have its renderer throw if called. A builder that populates the value before appending 'not drawn' invokes the renderer and records a warning, even though the footer never attempted that placement.",
      "recommendation": "Specify that a line beyond the ceiling keeps its placement metadata and copy text, shows 'not drawn', has no live value, and does not invoke the renderer. Add a test that verifies the eleventh renderer is not called."
    },
    {
      "id": "CAT-3",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — The tab strip is read every frame, and the tab follows its source's name; The file's own tab lists the file's own definitions",
      "finding": "Remembering tabs by source name is sound only if the source key is distinct from the displayed label. The deltas leave the file tab’s label open and do not establish that it cannot match an extension’s registered name.",
      "rationale": "A typed source key preserves stable selection without imposing a naming restriction or using a positional index. It adds a small mapping between identity and label, and identical visible labels may still need separate presentation treatment.",
      "concrete_case": "If the file tab is labelled `project` and an extension registers instruments under `project`, using the displayed string as the remembered key lets one tab shadow the other when returning to Instruments.",
      "recommendation": "Key per-section state by source kind and stable identity, not label or index. Exercise matching labels in the tab-switch and section-return tests unless the design establishes a disjoint label namespace."
    }
  ],
  "assumptions": [
    {
      "assumption": "The footer’s installed configuration is authoritative for file definitions, and the overlay may neither own repaint subscriptions nor expire or commit store readings.",
      "status": "verified"
    },
    {
      "assumption": "An existing provider-report repaint path invalidates an open overlay without user input.",
      "status": "unverified"
    },
    {
      "assumption": "The final file-tab label can match an extension’s registered name; the reviewed artifacts neither require nor rule out such a match.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Runtime repaint routing, existing render and fault-boundary implementation, registry naming constraints, and repository tests were outside the requested artifact scope.",
    "Referenced owner rulings, ADRs, and baseline specs were not read."
  ]
}