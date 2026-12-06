import { Theme, type ThemeAppearance, type ThemeBg, type ThemeColor } from "@earendil-works/pi-coding-agent";
import { backgroundAnsi, foregroundAnsi, styleTextWithAnsi, type TerminalColorMode } from "@earendil-works/pi-tui";

/** Slot-aware host boundary; the host styling primitive preserves its selective closes. */
export function fakeTheme(foregroundOverrides: Readonly<Record<string, string>> = {}): Theme {
  const foregrounds = new Map<string, string>([
    ["accent", "\x1b[34m"], ["warning", "\x1b[33m"], ["error", "\x1b[31m"],
    ["thinkingOff", "\x1b[90m"], ["thinkingMinimal", "\x1b[91m"], ["thinkingLow", "\x1b[92m"],
    ["thinkingMedium", "\x1b[93m"], ["thinkingHigh", "\x1b[94m"], ["thinkingXhigh", "\x1b[95m"],
    ["thinkingMax", "\x1b[96m"],
  ]);
  for (const [token, ansi] of Object.entries(foregroundOverrides)) foregrounds.set(token, ansi);
  const backgrounds = new Map<string, string>([["selectedBg", "\x1b[44m"]]);
  const lookup = (slots: Map<string, string>, token: string): string => {
    const ansi = slots.get(token);
    if (ansi === undefined) throw new Error(`Unknown theme color: ${token}`);
    return ansi;
  };
  const theme: Pick<Theme, "getFgAnsi" | "getBgAnsi" | "style"> = {
    getFgAnsi: token => lookup(foregrounds, token),
    getBgAnsi: token => lookup(backgrounds, token),
    style(text, options) {
      const { fg, bg } = options;
      return styleTextWithAnsi(text,
        fg === undefined ? undefined : typeof fg === "string" ? lookup(foregrounds, fg) : foregroundAnsi(fg, "truecolor"),
        bg === undefined ? undefined : typeof bg === "string" ? lookup(backgrounds, bg) : backgroundAnsi(bg, "truecolor"),
        options);
    },
  };
  return theme as Theme;
}


/**
 * pi's real `Theme` in either colour mode, over one distinct placeholder colour per token: the
 * overlay's frame, art and colour-mode cases need a theme that downgrades colour the way pi's does,
 * which `fakeTheme` above cannot (design D13; council ruling 19).
 *
 * pi exports no token list, so the names are written here: a token pi adds, drops or renames fails
 * `pnpm typecheck` at the two `satisfies` clauses, which is the pin this helper carries.
 */
export const FOREGROUNDS = {
  accent: "#010203",
  border: "#010405",
  borderAccent: "#010607",
  borderMuted: "#010809",
  success: "#010a0b",
  error: "#010c0d",
  warning: "#010e0f",
  muted: "#011011",
  dim: "#011213",
  text: "#011415",
  thinkingText: "#011617",
  scrollbarTrack: "#011819",
  scrollbarThumb: "#011a1b",
  searchMatchText: "#011c1d",
  userMessageText: "#011e1f",
  customMessageText: "#012021",
  customMessageLabel: "#012223",
  toolTitle: "#012425",
  toolOutput: "#012627",
  mdHeading: "#012829",
  mdLink: "#012a2b",
  mdLinkUrl: "#012c2d",
  mdCode: "#012e2f",
  mdCodeBlock: "#013031",
  mdCodeBlockBorder: "#013233",
  mdQuote: "#013435",
  mdQuoteBorder: "#013637",
  mdHr: "#013839",
  mdListBullet: "#013a3b",
  toolDiffAdded: "#013c3d",
  toolDiffRemoved: "#013e3f",
  toolDiffContext: "#014041",
  syntaxComment: "#014243",
  syntaxKeyword: "#014445",
  syntaxFunction: "#014647",
  syntaxVariable: "#014849",
  syntaxString: "#014a4b",
  syntaxNumber: "#014c4d",
  syntaxType: "#014e4f",
  syntaxOperator: "#015051",
  syntaxPunctuation: "#015253",
  thinkingOff: "#015455",
  thinkingMinimal: "#015657",
  thinkingLow: "#015859",
  thinkingMedium: "#015a5b",
  thinkingHigh: "#015c5d",
  thinkingXhigh: "#015e5f",
  thinkingMax: "#016061",
  bashMode: "#016263",
} as const satisfies Record<ThemeColor, string>;

export const BACKGROUNDS = {
  selectedBg: "#016465",
  searchMatchBg: "#016667",
  userMessageBg: "#016869",
  customMessageBg: "#016a6b",
  toolPendingBg: "#016c6d",
  toolSuccessBg: "#016e6f",
  toolErrorBg: "#017071",
} as const satisfies Record<ThemeBg, string>;

/**
 * pi's own `Theme`, told which appearance to report: pi otherwise detects it from the theme's colours,
 * and these placeholders read as light. Dark is the default, so the existing cases keep their codes
 * and a light-terminal case asks for one (design D1, D10).
 */
export function themeFor(mode: TerminalColorMode, appearance: ThemeAppearance = "dark"): Theme {
  return new Theme(FOREGROUNDS, BACKGROUNDS, mode, { appearance });
}
