{
  "assumptions": [
    {
      "assumption": "Baseline figures (branch custom-instruments at 76fb548, typecheck clean, 648/648 tests) as stated in both proposal.md and michael-orientation.md",
      "status": "unverified"
    },
    {
      "assumption": "Every MODIFIED requirement title in both delta specs maps onto a requirement name in the living specs, with the bar-thresholds base declared in the statusline delta header",
      "status": "verified"
    },
    {
      "assumption": "Nine renames plus eight unchanged names give seventeen shared variables, consistently stated across owner-rulings.md, michael-orientation.md, proposal.md and the statusline delta",
      "status": "verified"
    },
    {
      "assumption": "Michael's cited source behaviour spot-checked in this pass: the notice gate keys on the instrument name 'notice' (extensions/jefferson/configuration.ts:648) and the registration refusal path refuses names under jefferson. (registration-listener.ts:151, isProvidedName)",
      "status": "verified"
    }
  ],
  "findings": [
    {
      "concrete_case": "Design resolves O2 by putting timing on the shared $notice variable so the gate reaches any instrument naming it; the shipped notice instrument then declares no reading and the delta requirement is violated as written - or the design keeps a notice-only reading and every other instrument naming $notice re-implements the gate.",
      "finding": "The MODIFIED notice requirement asserts a structural placement - 'The instrument MUST declare the reading that carries the notice's shown-until instant' - that the proposal's own rules leave open: O2 lists timing as part of a variable's shape and O4 leaves formats/seconds and the gate open. The assertion also sits against the same delta's 'An instrument MUST hold no variables of its own' and S6's settled shape of an instrument as a name, a default format and a default label.",
      "id": "F1",
      "location": "openspec/changes/custom-instruments/specs/statusline/spec.md:571-612 (Requirement: The notice instrument)",
      "rationale": "The proposal states 'The delta specs state only what the rulings and the settled items decide.' This placement is neither ruled nor settled, and if design answers O2/O4 by moving timing onto the $notice variable, the spec and the design disagree - or the design is blocked from its natural answer.",
      "recommendation": "Keep only the behaviour in the requirement (renders nothing, label included, while the notice is unknown or past its shown-until instant) and leave the reading's home to O2/O4, as the requirement already does for formats and seconds.",
      "severity": "major"
    },
    {
      "concrete_case": "A later change lets the bar draw a 0-1 fraction instead of a percentage; the clamp sentence in 'A bar of a value that is no number draws empty' is updated and the copy in 'A threshold compares the bar's own reading' is not; the two requirements then disagree about which number a threshold at 1 watches.",
      "finding": "The clamp-to-0-to-100-once rule, and the rule that both the drawing and the threshold choice read the clamped number, are stated normatively in two requirements: 'A bar of a value that is no number draws empty' (ADDED) and 'A threshold compares the bar's own reading' (MODIFIED).",
      "id": "F2",
      "location": "openspec/changes/custom-instruments/specs/statusline/spec.md:151-182 and :981-1027",
      "rationale": "S4 gives the clamp one home in code; the spec should give it one home too, or a later edit changes one copy and the drawing and the threshold choice drift apart.",
      "recommendation": "Let one requirement own the clamp and its single home, and have the other reference it ('the clamped number the drawing reads').",
      "severity": "minor"
    },
    {
      "concrete_case": "A later change admits a second width-taking visual for the spinner card; the copy in '$bar names the variable it draws' is updated and the copies in the MODIFIED pair are not, so a reader implementing from '$bar takes the width the rest of the format leaves' rejects what the ADDED requirement accepts.",
      "finding": "The bar's parse-time rejections are restated across three requirements: a bare $bar and a second width-taking variable are rejected in both '$bar names the variable it draws' ('A bare bar', 'Two bars') and '$bar takes the width the rest of the format leaves' ('Two width-taking variables'), and the modifier-on-$bar rejection appears in both '$bar names the variable it draws' and 'A modifier follows a variable or literal text'.",
      "id": "F3",
      "location": "openspec/changes/custom-instruments/specs/statusline/spec.md:113-150, :824-889 and :890-938",
      "rationale": "One fact, one home. When the bar's grammar changes again - the neighbouring spinner card touches the format language - each copy must be found and edited in step.",
      "recommendation": "Keep the naming rule (what $bar(x) means, which variable it draws) in one requirement and gather the width and modifier rejections under the requirement that owns the bar's grammar.",
      "severity": "minor"
    },
    {
      "concrete_case": "Design answers O1 with a new extensions/jefferson/ part for the shared variables; 'The source tree has the ruled homes' enumerates the files that must sit in each place and 'A grouping directory this change adds has a stated rule' requires the rule be stated - both go stale, and neither statusline nor instrument-registration can carry the amendment.",
      "finding": "The proposal modifies only statusline and instrument-registration, while O1 (open) says Jefferson's shared variables land 'in a part under the ADR 0005/0009 frame, not another file dropped into the tree'. The extension-source-layout capability owns the ruled homes and the rule for any grouping directory a change adds, and no delta for it is listed.",
      "id": "F4",
      "location": "openspec/changes/custom-instruments/proposal.md:48-67 (Capabilities); openspec/specs/extension-source-layout/spec.md:329 and :511",
      "rationale": "The proposal's claim that 'No capability has a purpose that this change cannot express in those two' holds for the variable model but not necessarily for where that model lives in source; if the design adds a new part, the layout spec's enumerations go stale with no change carrying them.",
      "recommendation": "Name extension-source-layout in the proposal as a conditional impact of O1 (or under Open Questions), so the design's answer carries its own spec delta.",
      "severity": "minor"
    }
  ],
  "lens": "council-structural",
  "mode": "council",
  "not_checked": [
    "Did not run pnpm typecheck or pnpm test; the baseline figures are taken from proposal.md and michael-orientation.md as stated.",
    "Did not read the four living specs in full; the MODIFIED-to-living requirement mapping was verified by pattern search on requirement titles only.",
    "Did not read docs/adr/ bodies, docs/notices.md or README.md, so the rename corpus counts (T9) are unverified by this lens.",
    "Did not read taiknr's source or Joel's ~/.pi/agent/pi-jefferson.json; T1/T2/T3 rest on michael-orientation.md.",
    "Did not line-verify every source citation in michael-orientation.md; spot-checked T8 and T14 only.",
    "Did not review the bar-thresholds change text beyond its requirement list, so the rebase-absorption risk after PR #26's live check is acknowledged but unexamined."
  ],
  "owner_questions": [
    {
      "options": [
        "Reword the requirement to behaviour only (renders nothing, label included, while the notice is unknown or past its shown-until instant) and leave the reading's home to O2/O4",
        "Keep the sentence as binding: the notice instrument keeps an instrument-declared timing reading even under the shared-variable model"
      ],
      "question": "Does the notice instrument requirement's 'MUST declare the reading that carries the notice's shown-until instant' bind the design, or is it carried-over wording meant only to keep today's visible time unchanged?",
      "recommended_option": "Reword the requirement to behaviour only and leave the reading's home to O2/O4",
      "why": "The placement is neither ruled nor settled, O2/O4 are explicitly open, and S1/S6 say an instrument holds nothing but a name, a format and a label; behaviour-only wording preserves today's visible time without pre-answering the open question or blocking the design's natural answer."
    },
    {
      "options": [
        "Add extension-source-layout to the proposal now as a conditional modified capability tied to O1's answer",
        "Leave it out and add the layout delta only once the design names the part"
      ],
      "question": "Should the proposal list extension-source-layout as a conditional modified capability, tied to how O1 is answered?",
      "recommended_option": "Add extension-source-layout to the proposal now as a conditional modified capability tied to O1's answer",
      "why": "The layout spec owns the ruled homes and the rule for any grouping directory a change adds; naming it now keeps the design's O1 answer from landing without the spec delta that carries it, and costs one line in the proposal."
    }
  ],
  "paraphrase_existing": "",
  "paraphrase_proposes": "",
  "recommendation": "Proceed to design. The capability split (statusline owns the format language and Jefferson's shared variables; instrument-registration owns what a provider declares) matches the ruling model, and every MODIFIED requirement in both deltas maps onto a living requirement, with the bar-thresholds base declared in the delta header. Before design starts: reconcile the notice instrument's timing placement (F1, major), which pre-answers an open question and contradicts the same delta's 'an instrument holds no variables of its own'; and tidy the duplicated clamp and bar-rejection rules (F2, F3). Watch extension-source-layout when O1 answers (F4)."
}