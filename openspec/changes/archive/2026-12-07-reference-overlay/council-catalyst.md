{
  "mode": "review",
  "lens": "council-catalyst",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Revise the delta before implementation: specify how a committed sample causes a host redraw, define the overlay’s minimum usable geometry, and make clear that the overlay does not freeze the transcript.",
  "findings": [
    {
      "id": "CAT-1",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — “The values update while the overlay is open” and “The overlay leaves the store's readings alone”; proposal.md — “What Changes” and “Impact”",
      "finding": "Reading one sample per frame guarantees a consistent frame, not that a frame will occur after a report. The delta promises updates without input, forbids overlay-owned scheduling, and does not establish that the existing update path invalidates the open overlay.",
      "rationale": "Sampling and redraw scheduling are separate responsibilities. The overlay can remain a read-only consumer if the existing host redraw path runs after the sample commit and repaints the overlay. Reusing that path couples freshness to the host’s redraw cadence; if a new invalidation is needed, it can add repaint load and should be coalesced.",
      "concrete_case": "Open Variables, let pi become idle, then publish a changed provider value without pressing a key. If the update only commits the sample or redraws only the footer, the overlay continues showing the previous value until an unrelated redraw.",
      "recommendation": "Verify on pinned pi 1.4.0 that a provider update commits its sample before an existing host invalidation repaints the overlay. Specify and test the idle update end to end. If that path does not exist, explicitly choose between a shared post-commit host invalidation and a weaker freshness promise; do not add an overlay timer or subscription to hide the gap."
    },
    {
      "id": "CAT-2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — “The header shows the approved wordmark” and “The keys and the highlighted line stay in view”",
      "finding": "The viewport promises do not define which elements yield when they cannot fit together. The approved six-row wordmark is required at a width of 72 columns or more, while the key hints and selected row must be visible at every height.",
      "rationale": "Separating fixed controls from the scrolling table body lets the overlay keep the reference usable on short screens without creating a different wordmark. The operational trade-off is that compact heights must omit or clip some chrome, and below a hard minimum even controls and a selected row cannot both be guaranteed.",
      "concrete_case": "In a 100-column, 8-row terminal, the six-row art plus the top and bottom frame edges consume all eight rows before allocating a row for hints or the highlight. Scrolling the table cannot recover space already reserved for the frame and header.",
      "recommendation": "Budget the key hints and one selected row first, then give the remaining rows to the table viewport and decorative chrome under an explicit height-based priority. State which chrome may be clipped or omitted and what happens below the minimum usable height. Add short-height and resize scenarios while preserving the approved art at sizes where it fits."
    },
    {
      "id": "CAT-3",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — “The reference is one overlay over the transcript,” scenario “After closing”; proposal.md — “Why”",
      "finding": "The closing scenario compares against the transcript as it was before opening, which can be read as requiring a frozen transcript even though the overlay is intended for mid-turn use.",
      "rationale": "Keeping the overlay and transcript as separate layers means dismissal should remove only the overlay. The visible transcript may legitimately advance while covered; testing against a pre-open snapshot would mistake normal output for an overlay side effect.",
      "concrete_case": "Open the overlay during a streamed assistant turn, let the turn append output, then press Escape. The post-close transcript must include that output and must not include any reference rows.",
      "recommendation": "Specify that after dismissal the transcript contains what pi would have produced for the same events without the overlay, not that it matches the pre-open snapshot. Add a case with ordinary transcript output while the overlay is open."
    }
  ],
  "assumptions": [
    {
      "assumption": "The artifacts require one shared sample per frame, no overlay-owned timer or subscription, and no change to footer timing.",
      "status": "verified"
    },
    {
      "assumption": "A provider report in an otherwise idle pi 1.4.0 session triggers a host redraw that repaints an already-open custom overlay after the sample commit.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "Which behavior should the delta specify when the terminal cannot fit the full frame, wordmark, hints, and selected row?",
      "options": [
        "Prioritize hints and the selected row, allow decorative chrome to yield at short heights, and define a hard minimum.",
        "Require complete chrome and explicitly limit overlay availability to terminals that can fit it."
      ],
      "recommended_option": "Prioritize hints and the selected row, allow decorative chrome to yield at short heights, and define a hard minimum.",
      "why": "It preserves mid-turn lookup on short laptop windows without changing the approved wordmark or implying that arbitrarily small viewports can show everything."
    }
  ],
  "not_checked": [
    "Runtime behavior of pi 1.4.0 and the existing provider/footer invalidation path; the review was limited to the proposal and delta specs.",
    "The read tool cannot enumerate a directory. All four capability deltas named by the proposal were read, but any additional unlisted files under specs/ could not be independently verified."
  ]
}