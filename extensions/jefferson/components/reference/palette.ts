/**
 * The reference's palette: every colour the painting gave it, in one home, and the mapping from a
 * semantic role to the escape sequences the running theme's appearance asks for. Section data names
 * a role or a group colour and never a byte; the view paints every drawn text through here, so a
 * light terminal adapts its readable text in one place while the painting's furniture keeps its
 * colours (design D1, D2).
 *
 * It sits inside `components/reference/` because the view paints with it every frame and the section
 * builders read `colourFor`, and the grouping rule forbids a file here to import from
 * `extensions/jefferson/` (ADR 0009).
 */
import type { Theme } from "@earendil-works/pi-coding-agent";
import { backgroundAnsi, parseColor, type TerminalColorMode } from "@earendil-works/pi-tui";

import { WORDMARK_STOPS } from "./wordmark.ts";

/**
 * The painting's colours (`owner-rulings.md` R2). `pink`, `magenta`, and `purple` are the wordmark's
 * own stops, so the three hexes the art and the frame already carry are written once in this package
 * and read from there (design D1).
 */
export const PALETTE = {
  pink: WORDMARK_STOPS[0]!,
  magenta: WORDMARK_STOPS[1]!,
  purple: WORDMARK_STOPS[2]!,
  sun: "#ff7a3d",
  sea: "#3aa7ff",
  teal: "#2dd4bf",
  sand: "#ffb100",
  gold: "#ffd36b",
  star: "#fff6d0",
  name: "#f4efff",
  shows: "#ffcf5c",
  number: "#5fc4b8",
  meaning: "#a39cbd",
  quieter: "#5f5878",
  faint: "#3a3450",
  selBg: "#2b1f42",
  pillBg: "#241d36",
  ink: "#16121f",
} as const;

/**
 * The eight colours a group or a card may take, in `owner-rulings.md` R2 item 4's order. A group
 * title's colour is looked up here by name, and a label with no colour of its own hashes into it
 * (design D2).
 */
export const GROUP_COLOURS = ["sun", "sea", "teal", "sand", "gold", "pink", "magenta", "purple"] as const;

/** One of the painting's eight group colours. */
export type GroupColour = (typeof GROUP_COLOURS)[number];

/**
 * What one piece of table text is: the vocabulary section data and builders name, never a colour.
 * `quieter` is the code's own word for the mock's `dim`, because a shipped file may not quote a
 * modifier's name outside `format.ts` (`AGENTS.md`).
 */
export type TextRole =
  | "name"
  | "shows"
  | "number"
  | "placed"
  | "star"
  | "sand"
  | "meaning"
  | "faint"
  | "quieter"
  | "gold"
  | "raw";

/** The optional attributes a role or a painting may be drawn with, on either appearance. */
export interface TextAttributes {
  readonly bold?: boolean;
  readonly italic?: boolean;
}

/** Everything the view paints with: one role per drawn text, and the shapes that are not text. */
export interface Palette {
  /** One table cell's, run's, or label's text in its role (design D1). */
  role(role: TextRole, text: string, picked?: boolean, attributes?: TextAttributes): string;
  /** The painting's own hex, kept on both appearances: headings, rules, borders and pointers. */
  painting(colour: GroupColour, text: string, attributes?: TextAttributes): string;
  /** The picked card's title: its own colour on dark, the theme's text on light. */
  cardTitle(colour: GroupColour, text: string): string;
  /** A quiet rule: the inactive tab's `─`, the rule's middle, and the picture's border. */
  border(text: string): string;
  /** A rule's fading tail, which ends in the page's own ink. */
  fadeTail(text: string): string;
  /** One section pill, open or not (design D8). */
  pill(open: boolean, colour: GroupColour, key: string, label: string): string;
  /** One key hint's badge (design D8). */
  badge(key: string): string;
  /** The theme's error colour, for a refused copy. */
  refusal(text: string): string;
  /** The selection band's background opener, which Rows' picked span and a table line share. */
  readonly bandBg: string;
}

/** What the dark appearance draws for each role, in the painting's colours (design D1). */
const DARK_ROLES: Readonly<Record<Exclude<TextRole, "raw">, string>> = {
  name: PALETTE.name,
  shows: PALETTE.shows,
  number: PALETTE.number,
  placed: PALETTE.teal,
  star: PALETTE.star,
  sand: PALETTE.sand,
  meaning: PALETTE.meaning,
  faint: PALETTE.faint,
  quieter: PALETTE.quieter,
  gold: PALETTE.gold,
};

/**
 * The light appearance's readable roles: every one of them is a theme token, so text keeps its
 * contrast on a light background, while the painting's furniture keeps its colours (design D1's note
 * on light-terminal contrast, `owner-rulings.md` R4 Q1 B).
 */
const LIGHT_TOKENS: Readonly<Record<Exclude<TextRole, "raw" | "gold">, "text" | "muted">> = {
  name: "text",
  shows: "text",
  number: "text",
  placed: "text",
  star: "text",
  sand: "text",
  meaning: "muted",
  faint: "muted",
  quieter: "muted",
};

/** The roles drawn bold in their own right, on either appearance (design D1). */
const BOLD_ROLES: ReadonlySet<TextRole> = new Set<TextRole>(["name"]);

/** What closes a fill a pill or a badge opened (design D8). */
const CLOSE_BG = "\x1b[49m";

/**
 * A label's group colour: unsigned 32-bit FNV-1a over the label's UTF-16 code units, modulo the
 * eight colours. The same title takes the same colour on every frame, tab, and arrival order, and no
 * table has to agree with another about a palette (design D2).
 */
export function colourFor(label: string): GroupColour {
  // A group title arrives already collapsed by the builder; collapsing here too means a card's full
  // name and a heading that differ only in spacing can never take two colours.
  const text = label.trim().replace(/\s+/g, " ");
  let hash = 0x811c9dc5;
  for (let at = 0; at < text.length; at++) {
    hash ^= text.charCodeAt(at);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return GROUP_COLOURS[hash % GROUP_COLOURS.length]!;
}

/**
 * The palette for one frame's theme. The pill background is the one entry that follows the colour
 * mode: pi-tui folds `#241d36` and the selection's `#2b1f42` onto the same 256-colour index, so the
 * pill takes index `235` there and the mock's own hex in truecolor (design D1).
 */
export function createPalette(theme: Theme): Palette {
  const light = theme.appearance === "light";
  const mode: TerminalColorMode = theme.getColorMode();
  const pillBg = mode === "256color"
    ? backgroundAnsi(parseColor(235), mode)
    : backgroundAnsi(parseColor(PALETTE.pillBg), mode);
  const bandBg = light
    ? theme.getBgAnsi("selectedBg")
    : backgroundAnsi(parseColor(PALETTE.selBg), mode);

  const painted = (hex: string, text: string, attributes: TextAttributes | undefined): string =>
    theme.style(text, { fg: parseColor(hex), ...attributes });
  /**
   * A pill or a badge carries two foregrounds on one fill, which one `theme.style` call cannot
   * write: the fill opens first, each run closes only its own foreground, and the fill closes last.
   */
  const onFill = (fill: string, runs: readonly string[]): string => `${fill}${runs.join("")}${CLOSE_BG}`;

  const role = (name: TextRole, text: string, picked = false, attributes?: TextAttributes): string => {
    if (name === "raw") return text;
    const bold = BOLD_ROLES.has(name) || attributes?.bold === true;
    const drawn: TextAttributes = { ...attributes, ...(bold ? { bold: true } : {}) };
    if (light) {
      // A highlighted light row takes the theme's own text on the selection background, so the row
      // keeps its contrast where the painting's own colours would not (`R4` Q1 B).
      const token = picked ? "text" : LIGHT_TOKENS[name as Exclude<TextRole, "raw" | "gold">];
      if (token !== undefined) return theme.style(text, { fg: token, ...drawn });
    } else if (picked && name === "name") {
      return painted(PALETTE.pink, text, drawn);
    }
    return painted(name === "gold" ? PALETTE.gold : DARK_ROLES[name as Exclude<TextRole, "raw">], text, drawn);
  };

  return {
    role,
    painting: (colour, text, attributes) => painted(PALETTE[colour], text, attributes),
    cardTitle: (colour, text) => light
      ? theme.style(text, { fg: "text", bold: true })
      : painted(PALETTE[colour], text, { bold: true }),
    border: text => (light ? theme.fg("borderMuted", text) : painted(PALETTE.faint, text, undefined)),
    fadeTail: text => (light ? theme.fg("borderMuted", text) : painted(PALETTE.ink, text, undefined)),
    pill: (open, colour, key, label) => (open
      ? onFill(backgroundAnsi(parseColor(PALETTE[colour]), mode), [
        painted(PALETTE.ink, ` ${key} `, { bold: true }),
        painted(PALETTE.ink, ` ${label} `, undefined),
      ])
      : onFill(pillBg, [
        painted(PALETTE.sand, ` ${key} `, { bold: true }),
        painted(PALETTE.meaning, ` ${label} `, undefined),
      ])),
    badge: key => onFill(pillBg, [painted(PALETTE.sand, ` ${key} `, { bold: true })]),
    refusal: text => theme.fg("error", text),
    bandBg,
  };
}
