/**
 * The composed `$notice` variable: pi's notice in the footer, its kind's text composed into it.
 * The kinds, each kind's values and its one default text live here, with the `warning` colour pi
 * gives every kind this extension ships, so no instrument holds a composed set (design D2, D18).
 */
import type { NoticeKind } from "../../data/notice.ts";
import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";

/** pi's text for each kind, the values named where pi writes them. */
const FORMATS: Readonly<Record<NoticeKind, string>> = {
  miss: "Cache miss: $tokens tokens re-billed$cost",
  missModelSwitch: "Cache miss after model switch: $tokens tokens re-billed$cost",
  // The idle is bare minutes, so the unit lives in the text: `\m` escapes the `m` the name run
  // would otherwise swallow.
  missIdle: "Cache miss after $idle\\m idle: $tokens tokens re-billed$cost",
  compaction: "Compaction: $tokens tokens billed$cost",
  branchSummary: "Branch summary: $tokens tokens billed$cost",
  // The count is bare, so the noun lives in the text, and grammatical number is the kind's.
  thinking: "Anthropic dropped $blocks thinking blocks (details in session)",
  thinkingOne: "Anthropic dropped $blocks thinking block (details in session)",
};

export const noticeVariables: Readonly<Record<string, InternalVariable>> = {
  notice: {
    composed: {
      select: readings => readings.notice?.kind,
      values: {
        tokens: readings => readings.notice?.values.tokens,
        cost: readings => readings.notice?.values.cost,
        idle: readings => readings.notice?.values.idle,
        blocks: readings => readings.notice?.values.blocks,
      },
      formats: FORMATS,
    },
    // pi colours every kind this extension ships `warning`, and styling stays at the cell.
    foreground: () => "warning",
    changedAt: readings => readings.instants.notice,
    group: HEADINGS.status,
    meaning: "pi's latest notice, in its kind's own words",
  },
};
