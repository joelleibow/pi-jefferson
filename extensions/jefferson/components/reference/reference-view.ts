/**
 * The reference as a component: the frame in the wordmark's gradient, the approved art and the menu
 * bar in the header, the tab strip, one table inside the budget the usable rows give it, and the keys
 * that move, copy, switch and close. Every section's entry in `reference-sections.ts` decides its
 * columns, its plan, its tab strip and its hints, so no per-section drawing code lives here. It holds
 * no store and no timer: every frame's values arrive through the content function it is handed, and
 * pi's own frames redraw it (design D1, D2, D10-D12).
 *
 * It depends on its own directory and the host's packages, and on nothing else of Jefferson's.
 */
import type { Theme } from "@earendil-works/pi-coding-agent";
import {
  matchesKey, mixColors, parseColor, sliceByColumn, truncateToWidth, visibleWidth,
  type Color, type Component,
} from "@earendil-works/pi-tui";

import type {
  ReferenceContent, ReferenceLine, ReferenceSource, ReferenceTab, SectionFacts, SectionKey,
} from "./reference-lines.ts";
import { GAP, SECTIONS } from "./reference-sections.ts";
import { WORDMARK_COLUMNS, WORDMARK_ROWS, WORDMARK_STOPS } from "./wordmark.ts";

/** What the view is handed: its theme, its geometry, its content, the clipboard and the close. */
export interface ReferenceViewOptions {
  readonly theme: Theme;
  /** The rows pi lets the overlay occupy: the terminal's less the overlay's two margins. */
  readonly rows: () => number | undefined;
  readonly requestRender: () => void;
  /**
   * One frame's content: the open section, and the source that section asks for. It is called once
   * per render, so each frame reads one sample (design D1, D10).
   */
  readonly content: (section: SectionKey, source: string | undefined) => ReferenceContent;
  readonly copy: (text: string) => Promise<void>;
  readonly close: () => void;
}

/**
 * The component, with `handleInput` required: pi's own `Component` leaves it optional, and a key
 * test that drove an optional call would pass with no handler at all (design D8).
 */
export type ReferenceView = Component & {
  handleInput(data: string): void;
  dispose(): void;
};

/** The two columns the select-list marker takes, which no table line draws text in. */
const GUTTER = 2;

/** The marker the highlighted line carries, as pi's own select list marks its own (design D10). */
const MARKER = "→ ";

/**
 * The key hints, literal: the close key first, so it survives every clip. No section's letter is
 * among them, because the menu bar carries them (design D12).
 */
const HINTS = "esc close · j k arrows move · enter copy · tab sources";

/** The hints a section with one page offers: no source key, because none does anything there (D12). */
const HINTS_WITHOUT_SOURCES = "esc close · j k arrows move · enter copy";

/** What a copy that settles draws, before the text it copied. */
const COPIED = "copied ";

/** The one message a refusal that is not an `Error` draws. */
const COPY_FAILED = "copy failed";

/** What stands between two labels on the tab strip. */
const TAB_JOIN = " · ";

/** The frame's characters: the rounded corners, the edge, and the sides. */
const TOP_LEFT = "╭";
const TOP_RIGHT = "╮";
const BOTTOM_LEFT = "╰";
const BOTTOM_RIGHT = "╯";
const EDGE = "─";
const SIDE = "│";

/** Edge, space, inner, space, edge: what the frame adds to a line. */
const FRAME = 4;

/**
 * The fixed furniture's rows: top edge, menu bar, tab strip, source statement, column header, hints,
 * bottom edge (design D11).
 */
const FURNITURE = 7;

/** The rows the art draws, and the body's floor before the art may take its rows (design D11). */
const ART_ROWS = 6;
const BODY_FLOOR = 8;

/** The usable-row count from which the art is drawn whole: the furniture, the art, the floor. */
const ART_FROM = FURNITURE + ART_ROWS + BODY_FLOOR;

/** How many usable rows a terminal that reports no height is read as: the furniture and two body rows. */
const GUESSED_ROWS = FURNITURE + 2;

/** The highlighted line's style: the theme's text on its selection background (design D10). */
const SELECTED = { fg: "text", bg: "selectedBg" } as const;

/** The reset every clip and pad writes, and the one the highlight is reopened after (design D2). */
const RESET = "\x1b[0m";

/** Which rows a height can hold, and how many of them are the body's (design D11's table). */
interface Layout {
  readonly framed: boolean;
  readonly hints: boolean;
  readonly menu: boolean;
  readonly tabs: boolean;
  readonly sentence: boolean;
  readonly header: boolean;
  readonly art: boolean;
  readonly body: number;
}

/** What a section's own rule reads off the tab it plans: the widest first-column text (design D9). */
function factsOf(tab: ReferenceTab): SectionFacts {
  return {
    widest: tab.lines.reduce((width, line) => line.kind === "line"
      ? Math.max(width, visibleWidth(line.texts[0] ?? "")) : width, 0),
  };
}

/** The rows a height can hold, from D3's priority: nothing below the highlighted line and the hints. */
function layoutOf(reported: number | undefined): Layout {
  const usable = reported === undefined || reported < 1 ? GUESSED_ROWS : Math.floor(reported);
  const art = usable >= ART_FROM;
  const body = usable >= FURNITURE + 1
    ? usable - FURNITURE - (art ? ART_ROWS : 0)
    : usable === 3 ? 2 : 1;
  return {
    framed: usable >= 4,
    hints: usable >= 2,
    menu: usable >= 5,
    tabs: usable >= 6,
    sentence: usable >= 7,
    header: usable >= 8,
    art,
    body,
  };
}

/** One selectable line, for the lines a key can land on. */
function isLine(line: ReferenceTab["lines"][number]): line is ReferenceLine {
  return line.kind === "line";
}

/** What one section remembers while the overlay is open: its tab and its highlighted line (D10). */
interface Remembered {
  source: string | undefined;
  highlight: string | undefined;
}

/** The pair a copy carries: the text as written, and the text the confirmation draws (design D9). */
interface CopyText {
  readonly name: string;
  readonly shownName: string;
}

/**
 * Text clipped to a width in terminal columns, then padded to it with spaces. A pad that follows
 * styled text is preceded by a reset, so it carries none of that style (`AGENTS.md`; design D2).
 */
function fitColumns(text: string, width: number, marker: string): string {
  const clipped = truncateToWidth(text, Math.max(0, width), marker);
  const pad = Math.max(0, width - visibleWidth(clipped));
  if (pad === 0) return clipped;
  return `${clipped.includes("\x1b") ? `${clipped}${RESET}` : clipped}${" ".repeat(pad)}`;
}

export function createReferenceView(options: ReferenceViewOptions): ReferenceView {
  /** The section the next frame draws, and where each section was left (design D1, D10). */
  let open: SectionKey = "variables";
  // One record entry per section, read off the record itself: a section added there is remembered
  // here with no edit, which is what makes adding one four places and not five (design D1).
  const remembered = Object.fromEntries(
    (Object.keys(SECTIONS) as SectionKey[]).map(key => [key, { source: undefined, highlight: undefined }]),
  ) as Record<SectionKey, Remembered>;
  let scroll = 0;
  /** What the hints row draws instead of the hints: a copy's outcome, until the next key. */
  let confirmation: { readonly text: string; readonly refusal: boolean } | undefined;
  let closed = false;
  /** The last frame's source names, the ones `tab` and `shift+tab` step through (design D10). */
  let sourceNames: readonly string[] = [];
  /** Copies run one at a time; at most one waits, and a newer key replaces the waiting text. */
  let running = false;
  let waiting: CopyText | undefined;
  /** The last frame's selectable lines: the ones a move walks and a copy takes its pair from (D9, D10). */
  let frameLines: readonly ReferenceLine[] = [];

  const finishCopy = (copied: CopyText, error: unknown): void => {
    running = false;
    // Only what touches the view checks the closed flag: a copy that settles after escape changes
    // nothing on screen and requests no frame, and its rejection is still handled (design D11).
    if (!closed) {
      confirmation = error === undefined
        ? { text: `${COPIED}${copied.shownName}`, refusal: false }
        : { text: error instanceof Error ? error.message : COPY_FAILED, refusal: true };
      options.requestRender();
    }
    const next = waiting;
    waiting = undefined;
    if (next !== undefined) startCopy(next);
  };

  const startCopy = (copied: CopyText): void => {
    if (running) {
      waiting = copied;
      return;
    }
    running = true;
    // The clipboard receives the name as written, and the confirmation draws the collapsed text, so a
    // copy that settles after the line has gone still names what it copied (design D9).
    void options.copy(copied.name).then(() => finishCopy(copied, undefined), (error: unknown) => finishCopy(copied, error));
  };

  // Escape marks the view closed before it hands the close over, so a copy that settles after this
  // frame changes nothing it draws; pi's own `dispose()` sets the same flag when it hides the
  // overlay for another reason (design D11).
  const close = (): void => {
    if (closed) return;
    closed = true;
    options.close();
  };

  const selectSource = (step: number): void => {
    if (sourceNames.length === 0) return;
    const source = remembered[open].source;
    const at = source === undefined ? 0 : sourceNames.indexOf(source);
    const next = sourceNames[((at === -1 ? 0 : at) + step + sourceNames.length) % sourceNames.length];
    if (next === undefined || next === source) return;
    remembered[open].source = next;
    // The next frame's tab is this source's, so the highlight falls back to its first line there.
    remembered[open].highlight = undefined;
    scroll = 0;
  };

  const moveHighlight = (step: number): void => {
    if (frameLines.length === 0) return;
    const highlight = remembered[open].highlight;
    const at = highlight === undefined ? -1 : frameLines.findIndex(line => line.id === highlight);
    const from = at === -1 ? 0 : at;
    remembered[open].highlight = frameLines[(from + step + frameLines.length) % frameLines.length]?.id;
  };

  const onKey = (data: string): void => {
    // Any key clears the confirmation and is handled normally (design D10).
    confirmation = undefined;
    if (matchesKey(data, "escape")) {
      close();
      return;
    }
    // Each section's own letter switches to it: the letter of the section already open changes
    // nothing, and an uppercase letter matches no key at all (design D10).
    for (const key of Object.keys(SECTIONS) as SectionKey[]) {
      if (!matchesKey(data, SECTIONS[key].letter)) continue;
      if (key === open) return;
      // The section being left keeps what its record already holds, and the scroll offset resets to
      // the top. The last frame's navigation lists are emptied, so a key pressed before the next
      // frame draws the new section changes nothing (design D10).
      open = key;
      scroll = 0;
      sourceNames = [];
      frameLines = [];
      return;
    }
    if (matchesKey(data, "tab")) {
      selectSource(1);
      return;
    }
    if (matchesKey(data, "shift+tab")) {
      selectSource(-1);
      return;
    }
    if (matchesKey(data, "enter") || matchesKey(data, "c")) {
      // The highlighted line's pair, read off the last frame: its name to copy and the text the
      // confirmation draws (design D9).
      const copied = frameLines.find(line => line.id === remembered[open].highlight);
      if (copied !== undefined) startCopy({ name: copied.name, shownName: copied.shownName });
      return;
    }
    if (matchesKey(data, "j") || matchesKey(data, "down")) {
      moveHighlight(1);
      return;
    }
    if (matchesKey(data, "k") || matchesKey(data, "up")) {
      moveHighlight(-1);
    }
  };

  const render = (width: number): string[] => {
    const theme = options.theme;
    const renderWidth = Math.max(0, Math.floor(width));
    // The frame is built at its own width and clipped below it: under four columns there is no room
    // for edges and content both, so the four-column line is clipped and the right edge is dropped.
    const frameWidth = renderWidth < FRAME ? FRAME : renderWidth;
    const inner = frameWidth - FRAME;
    const layout = layoutOf(options.rows());

    const content = options.content(open, remembered[open].source);
    // The tab the builder answered is the one this section was left on: the view writes it back, so a
    // source that disappears falls back in the builder and the record follows (design D10).
    remembered[open].source = content.tab.source;
    sourceNames = content.sources.map((one: ReferenceSource) => one.name);
    frameLines = content.tab.lines.filter(isLine);
    if (!frameLines.some(line => line.id === remembered[open].highlight)) {
      remembered[open].highlight = frameLines[0]?.id;
    }
    const highlight = remembered[open].highlight;
    // The open section's own entry plans the table: its columns, their widths and their gap (D1).
    const spec = SECTIONS[open];
    const plan = spec.plan(Math.max(0, inner - GUTTER), factsOf(content.tab));

    /** A column's cell: its text clipped inside its own text width, then the gap that follows it. */
    const column = (text: string, width: number, gap: number): string => {
      // The gap is a pad too, so it goes through the same rule, and the cell keeps the width the
      // plan gave it even when that width is narrower than its gap (AGENTS.md; design D2).
      return fitColumns(fitColumns(text, width - gap, "…"), width, "");
    };

    /** One table line: the gutter, one cell per column, and whatever the plan leaves over. */
    const tableRow = (texts: readonly string[], selected: boolean): string => {
      const used = plan.reduce((sum, width) => sum + width, 0);
      const leftover = " ".repeat(Math.max(0, inner - GUTTER - used));
      const body = plan
        .map((width, at) => column(texts[at] ?? "", width, at === plan.length - 1 ? 0 : GAP))
        .join("");
      const row = `${selected ? MARKER : " ".repeat(GUTTER)}${body}${leftover}`;
      if (!selected) return row;
      // A clipped column ends in a reset, which would end the selection mid-line: every reset inside
      // the highlighted row is followed by the selection again (design D10; AGENTS.md's reset rule).
      const reopen = `${RESET}${theme.getFgAnsi(SELECTED.fg)}${theme.getBgAnsi(SELECTED.bg)}`;
      return theme.style(row.replaceAll(RESET, reopen), SELECTED);
    };

    /** A heading's line: the gutter, then its text across the columns' width. */
    const headingRow = (text: string): string => `  ${column(text, inner - GUTTER, 0)}`;

    /** The tab strip and the sentence span the inner width with no gutter. */
    const wideRow = (text: string): string => column(text, inner, 0);

    /** The table's body: the window the highlight is inside, padded to the rows it has. */
    const bodyRows = (): string[] => {
      const entries = content.tab.lines;
      const at = entries.findIndex(entry => entry.kind === "line" && entry.id === highlight);
      if (at !== -1) {
        if (at < scroll) scroll = at;
        if (at >= scroll + layout.body) scroll = at - layout.body + 1;
      }
      scroll = Math.min(Math.max(0, scroll), Math.max(0, entries.length - layout.body));
      const drawn = entries.slice(scroll, scroll + layout.body).map(entry => entry.kind === "heading"
        ? headingRow(entry.text)
        : tableRow(entry.texts, entry.id === highlight));
      // The body takes every row that is left over, so the frame does not move between tabs.
      while (drawn.length < layout.body) drawn.push(tableRow([], false));
      return drawn;
    };

    /** The hints, or the copy's outcome in their row: muted, success or error (design D10, D12). */
    const hintsRow = (): string => confirmation === undefined
      ? theme.fg("muted", wideRow(spec.hasSources ? HINTS : HINTS_WITHOUT_SOURCES))
      : theme.fg(confirmation.refusal ? "error" : "success", wideRow(confirmation.text));

    /** A vertical edge's character in one of the two end stops. */
    const side = (character: string, stop: string): string => theme.style(character, { fg: parseColor(stop) });

    /** The frame's content: clipped to the inner width, and padded to it. */
    const fit = (text: string, marker: string): string => fitColumns(text, inner, marker);

    /** One framed line: both edges, the content clipped inside, and nothing left to the compositor. */
    const framed = (text: string, marker = "…"): string => {
      const line = `${side(SIDE, WORDMARK_STOPS[0]!)} ${fit(text, marker)} ${side(SIDE, WORDMARK_STOPS[WORDMARK_STOPS.length - 1]!)}`;
      return renderWidth < FRAME ? sliceByColumn(line, 0, renderWidth) : line;
    };

    /** Where a column of the top or bottom edge sits on the wordmark's ramp (design D1). */
    const ramp = (at: number): Color => {
      const t = frameWidth <= 1 ? 0 : at / (frameWidth - 1);
      const along = Math.min(WORDMARK_STOPS.length - 1 - 0.0001, Math.max(0, t * (WORDMARK_STOPS.length - 1)));
      const stop = Math.floor(along);
      return mixColors(
        parseColor(WORDMARK_STOPS[stop]!),
        parseColor(WORDMARK_STOPS[stop + 1]!),
        along - stop,
        "srgb",
      );
    };

    /** A top or bottom edge: one character per column of the render, coloured along the ramp. */
    const edgeRow = (left: string, right: string): string => {
      const line = Array.from({ length: frameWidth }, (_, at) => options.theme.style(
        at === 0 ? left : at === frameWidth - 1 ? right : EDGE,
        { fg: ramp(at) },
      )).join("");
      return renderWidth < FRAME ? sliceByColumn(line, 0, renderWidth) : line;
    };

    /** One of the art's rows: each character in its column's colour, a space in no colour at all. */
    const artRow = (row: string): string => {
      const cells = [...row].map((character, at) => character === " "
        ? character
        : options.theme.style(character, { fg: parseColor(WORDMARK_COLUMNS[at]!) }));
      // The art clips by columns with no marker: a picture cut at the frame's edge is still the
      // picture, where a text column's clip says something was left out (design D7).
      return framed(cells.join(""), "");
    };

    /**
     * The menu bar: every section with its letter, the open one in the accent and the rest muted, as
     * the tab strip draws its own. It reads the section record itself, so a new section appears here
     * without a second list to keep in step (design D11).
     */
    const menuBar = (): string => wideRow((Object.keys(SECTIONS) as SectionKey[])
      .map(key => theme.fg(key === open ? "accent" : "muted", `${SECTIONS[key].letter} ${SECTIONS[key].label}`))
      .join(TAB_JOIN));

    /**
     * The tab strip's row: the sources' labels with the tab in view in the accent and the rest muted,
     * or, in a section with no sources, its own `lead` in the default foreground (design D1, D13).
     */
    const tabStrip = (): string => spec.hasSources
      ? wideRow(content.sources.map(one => one.name === content.tab.source
        ? theme.fg("accent", one.label)
        : theme.fg("muted", one.label)).join(TAB_JOIN))
      : wideRow(content.tab.lead ?? "");

    const lines: string[] = [];
    if (layout.framed) lines.push(edgeRow(TOP_LEFT, TOP_RIGHT));
    if (layout.art) for (const row of WORDMARK_ROWS) lines.push(artRow(row));
    if (layout.menu) lines.push(framed(menuBar()));
    if (layout.tabs) lines.push(framed(tabStrip()));
    if (layout.sentence) lines.push(framed(wideRow(content.tab.sentence ?? "")));
    if (layout.header) lines.push(framed(tableRow(spec.headers, false)));
    for (const row of bodyRows()) lines.push(framed(row));
    if (layout.hints) lines.push(framed(hintsRow()));
    if (layout.framed) lines.push(edgeRow(BOTTOM_LEFT, BOTTOM_RIGHT));
    // One usable row draws the highlighted line alone: a hint with no line under it names keys that
    // act on nothing, and an edge with no line between them frames nothing (design D11).
    return lines;
  };

  return {
    render,
    handleInput(data: string): void {
      // Nothing reaches a disposed overlay: pi hands it no key after it closes, and a second escape
      // asks for nothing (design D11).
      if (closed) return;
      onKey(data);
    },
    invalidate(): void {
      // No drawn line is kept, so there is nothing to invalidate (design D11).
    },
    dispose(): void {
      closed = true;
    },
  };
}
