/** The thinking level's name, and the colour pi gives the input box's thinking rule for it. */
import type { ThemeColor } from "@earendil-works/pi-coding-agent";

import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";

/** Pi's per-level editor-border tokens, the colour its input box gives the thinking rules. */
const THINKING_FG: Readonly<Record<string, ThemeColor>> = {
  off: "thinkingOff", minimal: "thinkingMinimal", low: "thinkingLow", medium: "thinkingMedium",
  high: "thinkingHigh", xhigh: "thinkingXhigh", max: "thinkingMax",
};

export const thinkingVariables: Readonly<Record<string, InternalVariable>> = {
  // The colour belongs to the variable, so `$thinking` takes the level's colour in any instrument
  // (design D3; M22), and a level outside the seven keeps the cell's own style.
  thinking: {
    text: readings => readings.thinkingLevel,
    foreground: level => Object.hasOwn(THINKING_FG, level) ? THINKING_FG[level] : undefined,
    changedAt: readings => readings.instants.thinkingLevel,
    group: HEADINGS.model,
    meaning: "the thinking level pi is using",
  },
};
