{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "Replace the `/jefferson` transcript report with a keyboard-operated terminal overlay showing a live, tabbed variable reference. A content builder samples the store once per frame, resolves only the selected source's variables, and passes lines to a separate view that handles layout, navigation and copying. The provider contract gains optional grouping and meaning text, and the approved wordmark and frame appear when the available space permits. Documentation and the report-retirement ADR follow implementation approval, before the stacked changes are released together.",
  "paraphrase_existing": "Today `/jefferson` samples the store once and prints a two-column variable report into the transcript. Variable sets are kept in registration order, and the existing formatter resolves variable text and privately determines the number read by a number modifier. The footer already receives repaint requests from store and provider activity, while an instrument boundary catches provider exceptions during rendering. The document also says pi supplies overlay, keyboard, clipboard, sizing and theme facilities that the new view can reuse.",
  "recommendation": "Revise the design before implementation to make short-height tests, repaint behavior, form lines and number display unambiguous.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "Decisions D3 and D13",
      "finding": "The height scenario requires mutually exclusive output at two and three terminal rows: D3 says the only usable row draws the highlighted line alone, while D13 says both the hints and the highlighted line are present at every tested height, including those two.",
      "rationale": "An implementer cannot satisfy the prescribed behavior and its integration test together; the test also obscures which content is intended to survive.",
      "concrete_case": "With terminal.rows = 3 and margin = 1, D3 budgets one row for the highlighted line, but D13 asserts that both hints and the highlighted line are among the returned lines.",
      "recommendation": "Make the test expectations conditional on the usable-row budget, explicitly asserting the highlighted line without hints at one usable row."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "Decisions D10–D12",
      "finding": "The design both forbids the view from requesting frames and implies that a copy settling while open requests one; it does not explain how asynchronous confirmation and other state changes become visible.",
      "rationale": "A copy may complete after the last frame caused by a keypress, and without an explicit repaint its success or failure can remain invisible until unrelated activity occurs.",
      "concrete_case": "A user presses enter while the session is otherwise idle, the clipboard promise resolves later, and no store or provider push follows.",
      "recommendation": "Specify the repaint contract for key handling and asynchronous clipboard settlement, including whether and when the view may call requestRender, and reconcile D11 with D12."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "Goals; Decisions D4, D8 and D10",
      "finding": "The design uses a variable's 'form' and a 'form line' without defining what forms exist, how they are discovered or ordered, or what exact text their copy action produces.",
      "rationale": "The central table contract cannot be implemented or independently reviewed from this document: knowing that a form is placed under its variable and carries its number does not identify the row or its clipboard value.",
      "concrete_case": "A variable has one or more forms and the user highlights a form line and presses enter; the document does not say which lines to create or what name is copied.",
      "recommendation": "Define a form in this system, state the source and ordering of its lines, and give an example showing the displayed and copied strings for a variable and its form."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "Decisions D2 and D5",
      "finding": "The number-column sizing rationale claims D5 writes numbers of at most nine columns, but D5 permits arbitrary integers and non-integers with exact integer parts; the design does not say how an overlong number is displayed.",
      "rationale": "A provider can supply a finite value wider than the fixed 12-column allocation, so the table cannot be rendered consistently without an explicit overflow rule.",
      "concrete_case": "A provider reports the finite integer 123456789012345; D5 says to write it as it is, but D2 gives Number only 12 columns including its gap.",
      "recommendation": "Define the number cell's clipping or alternate-format behavior for all finite numbers, including large magnitudes and exponent notation, and replace the nine-column claim or specify an enforced bound."
    },
    {
      "id": "C5",
      "severity": "minor",
      "location": "Decisions D2 and D3; Risks / Trade-offs",
      "finding": "The edge-case layout rules do not fully define what happens when the width is below the frame and fixed Number budget, or which furniture is retained between the minimum framed height and the full six-row furniture budget.",
      "rationale": "The document explicitly discusses narrow terminals and short heights, but its width arithmetic can become negative and its intermediate-height priority leaves multiple valid renderings.",
      "concrete_case": "At render width 10, inner − 12 is negative; at five usable rows, the four-row minimum frame fits but there is no rule choosing the fifth row.",
      "recommendation": "Clamp width allocations for very narrow renders and state the exact row-retention priority for each undersized height, or explicitly limit the supported geometry."
    },
    {
      "id": "C6",
      "severity": "minor",
      "location": "Decision D10, hints row",
      "finding": "The visible hints omit the supported `c` copy shortcut and reverse tab navigation.",
      "rationale": "Users are told about enter and tab but have no in-overlay way to discover the alternative copy key or how to move backward through sources.",
      "concrete_case": "A user reads `esc close · j k arrows move · enter copy · tab sources · v variables` and cannot learn that `c` copies or shift+tab selects the previous source.",
      "recommendation": "Include these shortcuts in the hints where space permits, or document an intentional discoverability trade-off."
    }
  ],
  "assumptions": [
    {
      "assumption": "The design is the sole permitted artifact for this comprehension review.",
      "status": "verified"
    },
    {
      "assumption": "Provider numbers can exceed the number column's stated width because the design states no finite-value magnitude bound.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Referenced specs, source code, research, rulings, fixture and host API behavior were not read or independently verified.",
    "No tests were run and no files were edited."
  ]
}