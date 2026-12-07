{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Pass with minor documentation cleanup. The review fixes resolve the earlier geometry and containment gaps without adding architectural layers, dependencies, timers, caches or neighboring feature scope. Move helper mechanics and detailed test-harness implementation out of the high-level design.",
  "findings": [
    {
      "id": "ZO4-1",
      "severity": "minor",
      "location": "openspec/changes/reference-overlay/design.md:384-391 (D5), 679-693 and 735-742 (D13)",
      "finding": "The design drops below contracts into helper and test implementation mechanics: D5 prescribes the number writer's three-step string algorithm, while D13 spells out the fake factory's TypeScript parameter expression and the exact global timer-mocking technique.",
      "rationale": "Zoom Out Standard §4 places helper internals and implementation mechanics in tasks.md or implementation. The added harness specificity makes the document own how tests are written as well as the behavior they prove; neither is needed to explain the geometry or repaint boundary. This is documentation bloat, not an unnecessary production abstraction.",
      "concrete_case": "Implementing the margin-adjusted height fix requires proving that startup passes usable rows and that the rendered highlight survives. D13 additionally requires a particular Pick<TUI>/Pick<Terminal> expression; similarly, proving that overlay renders leave the footer timer untouched is coupled to t.mock.method on named globals. An equivalent type-safe fake or timer assertion would satisfy the architectural contract but require changing this high-level design.",
      "recommendation": "Keep the numeric output examples, deterministic-rounding requirement, narrowed host-capability contract, and observable height/timer assertions here. Move the string-processing recipe, concrete fake-factory type expression and timer-spying recipe into implementation tasks or test code. Preserve the substantive boundary decisions."
    }
  ],
  "assumptions": [
    {
      "assumption": "The existing source tree separates top-level process flow from component-owned drawing; the proposed reference builder and view fit those existing responsibilities and the explicitly settled layout delta.",
      "status": "verified"
    },
    {
      "assumption": "The earlier geometry finding is addressed by deriving usable rows from the same overlay-options margin in startup rather than introducing a second geometry configuration or host-aware view.",
      "status": "verified"
    },
    {
      "assumption": "The earlier containment finding is addressed with an explicitly wired fault recorder and a shared containment operation in the existing binding module, without synthetic instruments or a second independent exception policy.",
      "status": "verified"
    },
    {
      "assumption": "Existing format.ts text resolution and number-reading semantics are reused; existing number-format.ts relies on Intl and does not provide the locale-independent reference-number contract.",
      "status": "verified"
    },
    {
      "assumption": "The bounded clipboard serialization is required by the current proposal/spec contract and concrete slow-clipboard behavior, rather than a speculative general-purpose queue subsystem.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No files were edited, and no implementation or tests were executed.",
    "No saved pre-review design snapshot was available for a literal revision diff; the post-edit audit compared the current design with the Stage 1 and Stage 2 review artifacts and directly inspected existing source placement and reuse paths.",
    "Interactive rendering, clipboard delivery and wordmark fidelity were not exercised.",
    "Host behavior across installed pi versions was not independently re-executed; research-chidi.md and the current design's integration contracts were reviewed."
  ]
}