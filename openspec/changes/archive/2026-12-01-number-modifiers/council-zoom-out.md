{
  "mode": "council",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Keep this as an extension of the existing modifier table and resolver, not a second formatting pipeline. Revise the contradictory precision and locale contracts before design; otherwise the scope is appropriately bounded. Reuse Intl.NumberFormat, leave default texts untouched, and avoid a formatter cache without measured need.",
  "findings": [
    {
      "id": "ZO-01",
      "severity": "major",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md — “A number shows at most two of its decimals”, “bytes scales its number by 1000”; proposal.md — What Changes, two-decimal rule",
      "finding": "The precision contract prescribes one-decimal results while describing a two-decimal default, leaving the central formatting rule ambiguous.",
      "rationale": "R11 establishes at most two decimals, and the proposal says notation conventions decide the rest. The delta instead mandates group(0.0973) = 0.1 and percent(11.798599999999999) = 11.8%, although a plain Intl maximumFractionDigits: 2 policy gives 0.1 and 11.8 only with a different precision policy or preliminary rounding; ordinary two-decimal formatting gives 0.1 only if rounded to one place, and gives 0.10/0.1 after trimming versus the expected 0.0973→0.1 depending on the chosen rule. More directly, two-place rounding of 0.0973 is 0.10, trimmed to 0.1, but two-place rounding of 11.798599999999999 is 11.80, trimmed to 11.8; the decisive conflict is bytes(1337), which scales to 1.337 and would give 1.34, not the required 1.3. These examples do not establish which default applies across number kinds. A designer could introduce special-case precision rules instead of one deliberate policy. Source: owner-rulings.md R11; research-chidi.md §§1, 5 documents differing Intl and pretty-bytes defaults.",
      "concrete_case": "A provider supplies number 1337 and the user writes |bytes. Scaling by 1000 and applying the stated two-decimal ceiling yields 1.34 kB, while the normative scenario requires 1.3 kB. Both satisfy 'at most two', so the ceiling alone cannot select the required behavior.",
      "recommendation": "State the actual default precision for each notation that differs from the shared policy, especially bytes, and make the examples follow it. Prefer one shared maximum-two-fraction-digits policy where there is no platform convention to preserve; keep compact's platform convention explicit. Do not infer a general one-decimal policy from these examples or add configurable precision in this change."
    },
    {
      "id": "ZO-02",
      "severity": "major",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md — “duration reads its number as seconds” and “Number modifiers follow the machine's locale”",
      "finding": "Duration is specified as fixed English h/m/s output while the cross-cutting requirement says every number modifier follows the locale; the intended responsibility of the duration formatter is consequently unclear.",
      "rationale": "The duration requirement universally mandates 66→1m 6s and 3725→1h 2m 5s without limiting those strings to en-US. Meanwhile every number modifier MUST use the selected locale. Research-chidi.md §4 measures German duration forms that differ substantially, and michael-orientation.md trap 5 rules out Intl.DurationFormat on the supported runtime floor. This unresolved contract can drive unnecessary custom localization or a dependency that does not actually meet the locale requirement.",
      "concrete_case": "With locale de-DE, a variable supplies 66 and the format writes |duration. The duration scenario requires 1m 6s; the global locale rule suggests German unit text. The spec does not say whether locale controls digits alone, units too, or the whole duration pattern.",
      "recommendation": "Define the boundary explicitly before selecting a package: either scope the example strings to en-US and require localized duration output, or explicitly specify fixed compact unit symbols with locale-sensitive numeric components. Choose the smallest Node-22-compatible existing implementation that meets that contract rather than building a general duration-localization layer."
    }
  ],
  "assumptions": [
    {
      "assumption": "R13 is binding and supersedes the orientation's earlier objection to matching variables to declared boolean fields; no provider or published contract type change is required.",
      "status": "verified"
    },
    {
      "assumption": "The existing format.ts MODIFIERS table and resolveFormat pipeline are the proper reuse points; they already separate arrived text from mutated text and preserve the variable foreground input.",
      "status": "verified"
    },
    {
      "assumption": "The existing compactCount helper must not be reused as the new compact implementation: its fixed English conventions differ from the locale-driven contract and its existing callers must remain byte-for-byte unchanged.",
      "status": "verified"
    },
    {
      "assumption": "package.json currently declares lodash-es as its only runtime dependency, and a source search found no existing Intl or duration/byte formatter implementation to reuse.",
      "status": "verified"
    },
    {
      "assumption": "Registration adaptation can carry Boolean eligibility internally without exposing provider field registries to the format language; the exact representation remains a design decision.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No design.md exists in this change, so exact placement and inward dependency flow of the new formatter cannot yet be audited. The design should name its layer and target directory, justify the new file, keep environment reads in startup/configuration, and keep number formatting independent of registration and host APIs.",
    "Did not execute platform probes or tests; runtime/ICU behavior is taken from the supplied research and orientation.",
    "Did not inspect candidate duration/bytes packages or their transitive dependencies. Their suitability depends on the clarified output contracts.",
    "Did not evaluate a complete modifier-conflict matrix; conflict handling, form interaction, long-compact spelling, and caching are explicitly left to design."
  ]
}