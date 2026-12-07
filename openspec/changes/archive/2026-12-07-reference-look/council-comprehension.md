{
  "mode": "council",
  "lens": "council-comprehension",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Resolve the navigation, visibility and clipboard feedback gaps before finalizing the design and acceptance criteria.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md: The keys and the highlighted line stay in view; Rows points to the picked instrument with a detail card",
      "finding": "The visibility guarantees are impossible when a wrapped item or Rows picture and detail card exceed the available body height.",
      "rationale": "The spec simultaneously requires scrolling and keeping every physical line of the highlighted item, or the picked row and detail card, in view without defining a partial-visibility fallback.",
      "concrete_case": "A narrow, short terminal shows a selected instrument whose format wraps to more lines than the entire body; no scroll position can display the whole card and picked row together.",
      "recommendation": "Define which part receives priority, how the user scrolls through oversized content, and what remains visible; limit whole-item guarantees to cases that fit."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md: Rows lists each footer row and the instruments it places; Rows draws each placed instrument live in the footer picture; Rows points to the picked instrument with a detail card",
      "finding": "Rows does not explain how selection and the pointer are presented when a placement has no visible span or lies outside the clipped picture.",
      "rationale": "Users must be able to navigate every placement, but the prescribed underline and connected pointer rely on visible drawn output; the proposal explicitly leaves zero-width and past-the-tenth presentation open.",
      "concrete_case": "The default row has ten selectable blank placements; another row may contain an eleventh instrument or a placement entirely beyond the picture's right edge.",
      "recommendation": "Specify an accessible selection indicator and pointer/card anchor for empty, clipped and not-drawn placements, including how users distinguish repeated blanks."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md: Source tabs show markers over an underline; An extension's tab lists only what it published",
      "finding": "The tab strip has no overflow behavior for many sources or long source names.",
      "rationale": "The change aims to stop hiding extension tabs, but requires all source labels and a trailing hint on a two-row strip without saying how to fit or navigate them when they exceed the width.",
      "concrete_case": "Several registered extensions, including one with a 45-character name, are present at the minimum whole-art width; their labels plus the hint cannot all fit on one row.",
      "recommendation": "Specify tab overflow or scrolling, how the active tab remains visible, and how users discover and reach off-screen sources."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md: Enter or c copies the highlighted line's name",
      "finding": "Clipboard failure and asynchronous copy races have no actionable feedback contract.",
      "rationale": "The spec requires a success toast for a copy and clears it on the next key, but does not say what to show if the clipboard rejects the request or completes after a later key; a false or stale success message misleads users.",
      "concrete_case": "The user presses enter, changes section before the clipboard promise settles, and the clipboard subsequently rejects or resolves.",
      "recommendation": "Define failure feedback and its lifetime, and specify whether a late completion may show a toast after intervening input; only confirm a successful copy."
    },
    {
      "id": "C5",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md: Key hints appear as key badges; The keys and the highlighted line stay in view",
      "finding": "The toast replaces all key hints even though the height-budget requirement says the key hints stay visible.",
      "rationale": "The two requirements give conflicting expectations during a copy confirmation, and the toast lasts indefinitely until another key is pressed.",
      "concrete_case": "A user copies an item in a short terminal and waits: the toast occupies the hints row, so the stated close and navigation hints are not visible.",
      "recommendation": "State explicitly that toast display is an exception to hint visibility, or provide a layout that preserves essential hints while showing confirmation."
    }
  ],
  "assumptions": [
    {
      "assumption": "The three modified capabilities named in the proposal correspond to the three delta spec files read.",
      "status": "verified"
    },
    {
      "assumption": "The specs directory contains no additional files beyond the three named capability spec files.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Could not enumerate the specs directory with the available read-only file tool; read the three capability spec files named in the proposal, but cannot verify whether other files exist.",
    "Existing baseline specs, research, rulings, mock, source code and implementation behavior were not read, as instructed."
  ]
}