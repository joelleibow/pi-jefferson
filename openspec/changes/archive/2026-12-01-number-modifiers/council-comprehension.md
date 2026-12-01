{
  "mode": "council",
  "lens": "council-comprehension",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Clarify modifier names, composition, edge cases, and compatibility before design; the current specs leave several observable results indeterminate.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirement: Long compact writes the platform's long notation",
      "finding": "The long-compact modifier has no specified name or writable syntax, while the proposal promises it as an option alongside compact.",
      "rationale": "A user cannot request the feature, and documentation and validation cannot agree on what name to accept.",
      "concrete_case": "An operator wants 117986 rendered as `118 thousand` but neither the requirement nor its scenarios give a format string to write.",
      "recommendation": "Choose and specify the exact modifier spelling, lookup behavior, and a complete example format."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirement: A chain applies its modifiers by kind, not as written; proposal.md — Deliberately not in this change",
      "finding": "The contract does not specify the actual order of modifier kinds or the outcome of competing numeric styles and forms; it delegates key conflicts to design.",
      "rationale": "Users cannot predict whether string mutation applies to formatted or original text, or what happens when two formatters or a form and formatter coexist. Written-order rules and the order-independent percent/sign example do not resolve these cases.",
      "concrete_case": "For `$totalTokens|compact|upper`, the spec does not say whether an English compact suffix is uppercased; `$cost|decimal|round` and a form followed by `|currency` have no defined outcome.",
      "recommendation": "Specify a complete kind precedence and numeric combination/conflict rules, including whether invalid chains reject with an actionable warning, and add worked examples."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "proposal.md — What Changes and Impact; specs/statusline/spec.md — modifier lookup and number modifier requirements",
      "finding": "The promise that formats with no number modifier render byte for byte as before overlooks existing theme foreground names that now collide with the new built-in names.",
      "rationale": "The proposal retains lookup precedence of built-in modifier names over theme foreground colours, so an existing pipe name may silently change meaning when a built-in is introduced.",
      "concrete_case": "If a theme defines a foreground named `group`, an existing `$model|group` that previously coloured model text becomes an ignored number modifier on a value without a number.",
      "recommendation": "Define a backwards-compatible collision strategy or explicitly qualify the compatibility promise and provide a migration and warning for affected theme names."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirements: duration reads its number as seconds; bytes scales its number by 1000",
      "finding": "Duration and bytes specify ordinary positive examples but do not define zero, negative values, fractional boundaries, unit limits, or rounding at transitions.",
      "rationale": "Both modifiers are accepted for any finite numeric variable; ordinary data such as a zero counter or negative cost therefore reaches unspecified behavior, making output unpredictable and tests incomplete.",
      "concrete_case": "For `0|duration` there are no nonzero parts to render; for -1337 bytes no unit leaves the signed scaled value at least 1, and for 59.999 seconds rounding could produce an unnormalized 60 seconds.",
      "recommendation": "Specify zero and negative output, precision and carry behavior, the supported unit range, and localization of duration units, with examples."
    },
    {
      "id": "C5",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirement: Number modifiers follow the machine's locale; Requirement: A top-level locale overrides the machine's",
      "finding": "The machine-locale contract gives no recovery or warning behavior for malformed, unsupported, or empty environment locale values, although only document locale validation is described.",
      "rationale": "Operators may have POSIX locale identifiers or bad environment settings, and the stated `LC_ALL`-then-`LANG` precedence does not say whether an unusable value falls back, rejects configuration, or breaks startup.",
      "concrete_case": "An operator starts Jefferson with `LC_ALL=C` or an unsupported locale and `LANG=de_DE.UTF-8`; the spec does not state the resulting locale or error.",
      "recommendation": "Define normalization, what counts as set, validation and fallback precedence for environment locales, plus any actionable warning; cover `C`, empty, malformed, and unsupported values."
    },
    {
      "id": "C6",
      "severity": "minor",
      "location": "specs/statusline/spec.md — Requirement: accounting writes a negative in the locale's pattern; locale-sensitive scenarios throughout",
      "finding": "Several expected strings omit the necessary locale, and the German accounting example refers to the same format immediately after a currency-plus-accounting example while expecting no currency symbol.",
      "rationale": "Expected outputs are environment-dependent, and the contradictory reference makes it unclear whether the currency modifier is meant to disappear in German.",
      "concrete_case": "After `$cost|currency|accounting` renders `($0.10)`, the next scenario says the same format renders `-0,10` in de-DE, despite currency requiring a USD symbol.",
      "recommendation": "Name the complete format and explicit locale in each independent scenario; correct the German combined or standalone accounting expectation."
    }
  ],
  "assumptions": [
    {
      "assumption": "The only delta-spec files are statusline/spec.md and instrument-registration/spec.md, as suggested by the proposal's modified capabilities.",
      "status": "unverified"
    },
    {
      "assumption": "Theme foreground names can include `group`, since the artifacts specify lookup order but do not state a restriction on theme colour names.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Directory enumeration is unavailable with the provided read-only tool; read the two spec paths named by the proposal but could not verify whether additional files exist under specs/.",
    "Source code, existing base specifications, research, and owner rulings were not read, as required by the brief."
  ]
}