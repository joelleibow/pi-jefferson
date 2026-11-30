{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Revise before implementation. The shared variable directory, read-local custom definitions, existing parser/binding reuse, and single normalizer address the root problem without a parallel rendering pipeline. Three contracts remain inconsistent: general timed pieces are governed by a notice-only timer gate, variable foreground callbacks lack their datum, and parsed capabilities are unioned with provider permissions rather than constrained by them.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/custom-instruments/design.md — D10 “The notice gate is computed by the read” and D11 “A timed piece, and how its expiry reaches the timer”",
      "finding": "The general timed-piece repaint mechanism is placed behind a notice-only gate. D10 says the store holds a timer only while a placed format can name $notice, whereas D11 schedules expiry for any showing timed variable.",
      "rationale": "The proposal explicitly permits $timed on any variable, and D11 stamps each datum's last-change instant. Reusing the existing notice timer is sensible, but retaining its notice-specific activation condition makes the general visual depend on unrelated content. Sources: proposal.md “A visual shows a piece”; specs/statusline/spec.md “A timed visual shows and hides a datum”; the existing notice-specific scheduling in data/session-data-store.ts and subscription gate in data/session-data-feed.ts.",
      "concrete_case": "A document places only an instrument with `$timed(model, 5)`. After a model selection, the timed piece shows and registers its expiry under D11, but the notice gate is false. Following D10 leaves no timer to request its disappearance, so an otherwise idle footer continues displaying the model past five seconds.",
      "recommendation": "Separate the notice subscription/scan gate from timed repaint scheduling. Keep notice I/O dormant unless a placed format names notice, but let the existing single scheduler accept expiries from any showing timed piece. Reconcile the session-data-store delta's notice-only timer wording with that boundary; no timer per variable or new scheduler abstraction is needed."
    },
    {
      "id": "ZO-2",
      "severity": "major",
      "location": "openspec/changes/custom-instruments/design.md — D3 variable-shape table, `foreground?: (theme) => string | undefined`",
      "finding": "The proposed foreground callback receives a theme but no variable value or readings, so it cannot implement the required datum-dependent thinking colour as a pure variable definition.",
      "rationale": "Moving colour ownership to the variable is correct, but the input needed to choose that colour must move with it. The current components/instruments/thinking.ts maps the current level through THINKING_FG, and instrument-contract.ts supplies variableFg callbacks with the resolved value. Under the proposed signature, a static shared definition would need ambient mutable state or an unstated per-sample closure to recover that input, undermining the documented pure, inward dependency flow.",
      "concrete_case": "The same theme remains active while the thinking level changes from low to high. A shared `foreground(theme)` receives identical input in both renders and cannot choose thinkingLow for one sample and thinkingHigh for the other, including when the variable is displayed in a custom instrument.",
      "recommendation": "Give foreground resolution an explicit datum input, reusing the existing resolved-value argument where sufficient, or explicitly passing the variable's readings alongside the theme. State the equivalent provider callback contract and adaptation boundary so providers still see only their own fields. Do not recover the level through a registry or mutable global."
    },
    {
      "id": "ZO-3",
      "severity": "major",
      "location": "openspec/changes/custom-instruments/design.md — D8 “Options follow the parsed formats”, especially “The allowed key set is a declaration's own options plus whatever the parse makes available”",
      "finding": "D8 unions parsed capabilities into the allowed options for every declaration, which bypasses provider opt-in and can also retain an explicitly declared option that the parse does not support.",
      "rationale": "The inspector should report format capabilities, not grant provider permissions. The proposal and design D19 explicitly preserve provider opt-in for a provider's own instrument. The delta's “A provided instrument takes only the options Jefferson implements” also requires refusal when a document writes an option absent from that declaration. A union cannot enforce either the opt-in restriction or the format prerequisite consistently.",
      "concrete_case": "A provider registers an instrument with defaultFormat `$bar(taiknr.pct)` and no thresholds/fill opt-in. The document writes thresholds for that provided instrument. D8's union grants thresholds because the parsed format draws a bar, although the preserved provider rule requires that instrument alone to be refused. Conversely, an opted-in thresholds member remains in the union even when no effective format draws a bar.",
      "recommendation": "Keep capability discovery in the single pure inspector, but distinguish it from option authorization in configuration validation. For shipped/custom instruments derive conditional options from parsed capabilities; for provided instruments require both declaration opt-in and the matching parsed capability. Clarify this as one validation policy rather than adding a second parser or provider-only capability inspector."
    }
  ],
  "assumptions": [
    {
      "assumption": "Owner-settled choices—including the clean break, separate taiknr migration, provider opt-in, shared names, and custom-name collision—are binding and are not reopened by this review.",
      "status": "verified"
    },
    {
      "assumption": "The repository already supplies the parser, bound threshold states, registry/watch machinery, provider field isolation, timed visual, and injectable single-timer machinery needed for reuse; no new dependency or alternate rendering pipeline is necessary.",
      "status": "verified"
    },
    {
      "assumption": "The proposed components/variables directory is a justified presentation-model home: its definitions are pure, depend inward on data types, and are assembled by outer wiring rather than imported as values by the format language.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No implementation changes were made, and tests, type checking, and OpenSpec validation were not executed.",
    "External provider repositories and Joel's live configuration were not inspected.",
    "External prior-art implementations and platform internals were not independently revalidated beyond the supplied research.",
    "This is Stage 1; post-edit growth and implementation conformance remain for subsequent reviews."
  ]
}