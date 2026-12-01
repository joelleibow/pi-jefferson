{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "The change adds five shared turn variables ($turnInputTokens through $turnTotalTokens), each showing for the latest turn what its session token total shows for the session, with $turnTotalTokens the sum of the four. The store gains the latest response's usage as a datum (main model's response alone, per R5, held until a later response replaces it), the turn-boundary repaint comparison widens to cover it, and the store's first requirement re-counts its holdings over Jefferson's shared variables instead of shipped instruments' defaults. The statusline spec gains one requirement for the five variables, renames the count-titled number table to a count-free title, and amends the two requirements that cite that table.",
  "paraphrase_existing": "Today the store derives session totals by scanning every usage-bearing entry (assistant and tool-result messages, `usage` entries, compaction and branch-summary usage) under a (sessionId, leafId) scan key, and requests a repaint at turn_end only when the token and cost totals changed. Variables live one datum group per file under components/variables/, the token variables in tokens.ts; seventeen bare names form one shared set any instrument may name, and the statusline spec's number table (titled 'Nine of Jefferson's variables carry a number') is the one home for which names carry a number.",
  "recommendation": "Proceed to design. The structure is right — the datum's meaning lives once in session-data-store and statusline cites it, the sum rule lives once in statusline, no instrument, provider or taiknr surface changes, the RENAMED+MODIFIED pattern matches the archive precedent, and both deltas carry their requirements forward completely. Fix the two major wording defects in the session-data-store delta before the design is written: the modified first requirement's entry rule drops the derived-from clause (false today for `home`), and the widened repaint clause leaves 'displayed' versus 'held' contradictory now that the turn reading is the first datum no shipped default names. The three minor findings are drafting cleanups that can ride the same edit.",
  "findings": [
    {
      "id": "STR-1",
      "severity": "major",
      "location": "openspec/changes/turn-token-variables/specs/session-data-store/spec.md — MODIFIED 'The store holds the data its instruments display' (rule sentence and 'The datums the shipped instruments display' scenario)",
      "finding": "The rewritten entry rule — 'a datum enters when a shared variable names it and leaves when none does' — and the scenario's closing clause — 'the store holds no datum that no variable names' — drop the 'or a displayed form is derived from' case that the requirement's own first sentence retains. The rule as written evicts a datum the living spec requires the store to hold.",
      "rationale": "The store holds the home directory, and no shared variable names it: the seventeen bare names (shipped.ts:32, the statusline number table) contain no `$home`. $path's default text and its `relative` form derive from `readings.home` (components/variables/path.ts:16-34), which is exactly the 'derived from' case the first sentence keeps. Under the delta's rule sentence, `home` 'leaves'; the unmodified living requirement 'The home directory is held beside the working directory' says it MUST be held. A designer deciding which datums the store holds now gets two answers from one spec.",
      "concrete_case": "Today's store seeds `home` at session start (session-data-store.ts seed fields) and path.ts:16 reads `readings.home` to write `~/sub` for a working directory under home. A reader applying the delta's scenario literally — 'the store holds no datum that no variable names' — must conclude the store wrongly holds `home`, and the entry rule tells a future change to drop it.",
      "recommendation": "Keep the derived-from clause in both places: 'a datum enters when a shared variable names it or a displayed form derives from it, and leaves when none does', and '...the store holds no datum that no variable names and no displayed form derives from'. The T5 decision (count over shared variables, not shipped instruments) survives this fix unchanged."
    },
    {
      "id": "STR-2",
      "severity": "major",
      "location": "openspec/changes/turn-token-variables/specs/session-data-store/spec.md — MODIFIED 'A pushed change that alters displayed data results in a repaint'",
      "finding": "The widened clause — 'a turn boundary that alters one of the token and cost totals or the latest response's usage MUST likewise request a repaint' — is unconditional over held datums, while the same requirement's second sentence forbids a repaint when 'no displayed datum' changes and its closing scenario says 'no datum the store holds'. The turn reading is the first store datum no shipped default names (T5), so with no placed format naming a turn variable the requirement both mandates and forbids the same repaint.",
      "rationale": "Until this change, every datum the store held was displayed by a shipped default, so 'displayed' and 'held' never diverged and the body's mixed vocabulary was harmless. The delta creates the first held-but-possibly-undisplayed datum without saying which test governs the repaint comparison, and the design will have to guess. Placement knowledge currently lives in the feed ('The notice's subscriptions exist only while a placed format can name `$notice`'), not the store, so the choice also has a layering consequence.",
      "concrete_case": "A default row places no turn variable. A turn ends aborted and the host appends an assistant message with all-zero usage (pi's EMPTY_USAGE failure path): the totals are what the store last read and the turn reading changes. The new scenario mandates a repaint; 'When the change alters no displayed datum, no repaint is requested' forbids it. Both fire on the same event.",
      "recommendation": "Pick one operative test and word the requirement to it: either compare every held datum and reword the second sentence over held datums, or compare only datums a placed format can name and word the widened clause accordingly (matching the notice requirement's placement conditioning). While rewording, align the body's 'a datum a cell displays' with the new scenario's 'the instrument or the row' — one requirement should use one word, and ADR 0015's Words ruling prefers 'row'."
    },
    {
      "id": "STR-3",
      "severity": "minor",
      "location": "openspec/changes/turn-token-variables/specs/statusline/spec.md — MODIFIED 'One table lists the variables and which carry a number' (body and table header)",
      "finding": "The delta silently rewords the requirement beyond the settled change: the table column header changes from 'Carries a number' to 'Number', and the body drops 'The table's' and 'for which names carry a number' ('The number column MUST be the one home.').",
      "rationale": "Neither proposal.md nor michael-orientation.md (T4, S9) proposes rewording the body or the header; the settled change is dropping the count from the title and adding the five names. The new title still says 'which carry a number', so the shortened header and body lose alignment with it, and unexplained edits in a delta invite review churn and accidental semantic drift in the spec's one-home table.",
      "concrete_case": "A reviewer diffing the living requirement (statusline spec:2906-2919) against the delta sees two edits nobody proposed — the header and the body — beside the three that were (title, five names, new scenario).",
      "recommendation": "Carry the living body and header verbatim — 'The table's number column MUST be the one home for which names carry a number' and the header 'Carries a number' — unless a rewording is proposed and recorded somewhere; the minimum correct delta is the new title, the five added names, and the new scenario."
    },
    {
      "id": "STR-4",
      "severity": "minor",
      "location": "openspec/changes/turn-token-variables/specs/statusline/spec.md — ADDED 'Five turn versions of the token totals' (first sentence)",
      "finding": "The requirement says 'for the latest turn', a phrase on neither of the two the artifacts settled on: orientation T2 mandates 'latest response' or 'most recent turn', never 'current turn' (and the critic's record extends that to 'latest turn').",
      "rationale": "The requirement's own citation is to the store requirement titled 'The store holds the latest response's usage', so the reader must map 'latest turn' onto 'latest response' unaided. Per R2 a turn includes its tool calls; per R5 the figure counts the response alone, so 'the latest turn' names more than the datum holds — the drift R1's 'most recent turn' and the store's 'latest response' were chosen to avoid.",
      "concrete_case": "A reader placing the statusline requirement beside the cited store title finds 'latest turn' on one side and 'latest response' on the other with no rule equating them; and because a turn's tool results can arrive after its response, 'the latest turn' could be misread as a figure that grows with them.",
      "recommendation": "Use 'for the most recent turn' or 'for the latest response', matching the cited requirement's title and T2's settled vocabulary."
    },
    {
      "id": "STR-5",
      "severity": "minor",
      "location": "openspec/changes/turn-token-variables/specs/session-data-store/spec.md — ADDED 'The store holds the latest response's usage' (scenario coverage)",
      "finding": "The requirement pins the all-zeros aborted case ('A turn that reports zeros') but no scenario for an aborted or errored response carrying partial non-zero counts, which S3 settles replace the figure.",
      "rationale": "Chidi §2 shows a provider stream aborted mid-way can carry accumulated non-zero usage (Anthropic's early input counts), so partial counts are a real, likely case on the failure path; the requirement's text covers it, but nothing pins it, and the store's scan code today never filters on stop reason — a designer or implementer could wrongly special-case non-completed responses.",
      "concrete_case": "An Anthropic response is aborted after the input was counted: pi persists an assistant message with usage {input: 1200, output: 0, cacheRead: 0, cacheWrite: 0} and stopReason 'aborted'. The store must hold those four partial counts, replacing the previous response's, and repaint.",
      "recommendation": "Add one scenario beside 'A turn that reports zeros' pinning the partial-counts replacement."
    }
  ],
  "assumptions": [
    {
      "assumption": "The RENAMED followed by MODIFIED delta pattern is valid for this repo's OpenSpec tooling",
      "status": "verified"
    },
    {
      "assumption": "The living spec texts compared (statusline, session-data-store, extension-source-layout) are current",
      "status": "verified"
    },
    {
      "assumption": "The five names are identical across owner-rulings R1, proposal.md and both deltas",
      "status": "verified"
    },
    {
      "assumption": "The store's current implementation matches the living store spec (scan key, turnEnded comparison, seed fields, INSTANT_NAMES)",
      "status": "verified"
    },
    {
      "assumption": "The home directory is held by the store and read only through $path's forms, with no $home variable in the shared set",
      "status": "verified"
    },
    {
      "assumption": "pi 1.4.0/1.7.0 turn lifecycle and usage facts (EMPTY_USAGE failure path, partial usage on abort, append order of getEntries)",
      "status": "unverified"
    },
    {
      "assumption": "taiknr's per-turn figure pairs with this change and taiknr needs no change",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "`openspec validate --strict` was not run on the change (no shell in this step); delta header validity and cross-references were checked by reading the archive precedent (2026-11-03-session-data-store statusline delta) and the living specs instead.",
    "pi 1.4.0/1.7.0 dist sources were not read directly; turn lifecycle, EMPTY_USAGE and partial-usage claims rest on research-chidi.md.",
    "taiknr sources were not read; plan-context.md's description is taken as given.",
    "Sibling council outputs appearing in the change directory during this run (e.g. council-critic.md) were not read; the findings above are independent of them.",
    "docs/ prose tables and test files were spot-checked only (shipped.ts, path.ts, session-data-store.ts); the proposal defers the docs pass.",
    "No design.md or tasks.md exists yet, so Module & File Placement could only be assessed at the proposal's impact level, not against a written design."
  ]
}