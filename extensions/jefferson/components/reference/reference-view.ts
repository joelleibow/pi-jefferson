/**
 * The reference as a component: the frame in the wordmark's gradient, the approved art and the
 * tagline in the header band, the section pills, the source tabs over their underline, one body
 * inside the budget the usable rows give it, and the keys that move, copy, switch and close. Every
 * section's entry in `reference-sections.ts` decides its columns, its plan, its floor and its pill
 * colour, and every drawn text takes a role the palette paints, so no per-section drawing code and no
 * colour byte lives here. It holds no store and no timer: every frame's values arrive through the
 * content function it is handed, and pi's own frames redraw it (design D1, D5–D8).
 *
 * It depends on its own directory and the host's packages, and on nothing else of Jefferson's.
 */
import type { Theme } from "@earendil-works/pi-coding-agent";
import {
  matchesKey, mixColors, parseColor, sliceByColumn, truncateToWidth, visibleWidth, wrapTextWithAnsi,
  type Color, type Component,
} from "@earendil-works/pi-tui";

import { createPalette, type Palette } from "./palette.ts";
import type {
  ReferenceContent, ReferencePictureBody, ReferencePictureItem, ReferencePictureRow,
  ReferenceSource, ReferenceTableBody, ReferenceTableLine, SectionFacts, SectionKey, TextRun,
} from "./reference-lines.ts";
import {
  GAP, HEADER_INSET, REASON_ROW_CAP, SECTIONS, SENTENCE_ROW_CAP,
} from "./reference-sections.ts";
import { WORDMARK_COLUMNS, WORDMARK_ROWS, WORDMARK_STOPS } from "./wordmark.ts";

/** What the view is handed: its theme, its geometry, its content, the clipboard and the close. */
export interface ReferenceViewOptions {
  readonly theme: Theme;
  /** The rows pi lets the overlay occupy: the terminal's less the overlay's two margins. */
  readonly rows: () => number | undefined;
  readonly requestRender: () => void;
  /**
   * One frame's content: the open section, the source that section asks for, and the frame's inner
   * width, because Rows' picture is fitted to it. It is called once per render, so each frame reads
   * one sample (design D1, D3, D10).
   */
  readonly content: (section: SectionKey, source: string | undefined, width: number) => ReferenceContent;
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

/** The two columns the select-list cursor takes, which no table line draws text in (design D5). */
const GUTTER = 2;

/** The columns a body row starts after, which is also the frame's own content inset (design D5). */
const TABLE_INSET = 2;

/** Edge, space, inner, space, edge: what the frame adds to a line (design D5). */
const FRAME = 4;

/** The usable-row count a terminal that reports no height is read as (design D6). */
const GUESSED_ROWS = 9;

/** The rows the whole header band takes: a blank, the art, a blank, the tagline, a blank (D6). */
const HEADER_BAND_ROWS = 1 + WORDMARK_ROWS.length + 3;

/** What the cursor draws in the gutter, before the highlighted line's own columns (design D1). */
const CURSOR = "✦ ";

/** What the pointer drops as, and the stem that joins it to the card (design D7). */
const POINTER = "✦";
const STEM = "│";

/** What a copied line's confirmation opens with, and the refusal that replaces it (design D8). */
const COPIED = "copied ";
const COPY_FAILED = "copy failed";

/** The one line the header band draws under the art (design D8). */
const TAGLINE = "a cosmic star dragon's guide to your footer";

/** What the tab strip says about the sources the strip could not fit (design D6). */
const TAB_CUE = "tab ⇥ for more";

/** What stands between two source labels, and between a label and the overflow mark (D6). */
const TAB_JOIN = "  ";
const TAB_MARK = "…";

/** How many columns one overflow mark takes, and the room the cue keeps beside the labels (D6). */
const TAB_MARK_WIDTH = 3;

/** What the tab strip opens and closes a source's label with (design D6). */
const TAB_OPEN = "◆";
const TAB_SHUT = "◇";

/** What stands between two hints, and what separates a badge from its own label (design D8). */
const HINT_JOIN = "   ";
const HINT_GAP = " ";

/** The hints, literal: the section's keys, then the copy, the sources, and the close (design D8). */
const HINTS: readonly (readonly [string, string])[] = [
  ["j k", "move"], ["⏎", "copy"], ["⇥", "sources"], ["esc", "close"],
];
const HINTS_WITHOUT_SOURCES: readonly (readonly [string, string])[] = [["j k", "move"], ["⏎", "copy"], ["esc", "close"]];

/** The frame's characters: the rounded corners, the edge, and the sides (design D1). */
const TOP_LEFT = "╭";
const TOP_RIGHT = "╮";
const BOTTOM_LEFT = "╰";
const BOTTOM_RIGHT = "╯";
const EDGE = "─";
const SIDE = "│";

/** The picture's own edges, which are the same characters at a narrower width (design D7). */
const PICTURE_LEFT = "│";
const PICTURE_RIGHT = "│";

/** The card's key column: the columns a field's key takes, its value wrapping after them (design D3, D5). */
const CARD_KEY_WIDTH = 10;

/** The reset every clip writes, and the one a band reopens itself after (design D5). */
const RESET = "\x1b[0m";

/** The underline the picked picture row carries inside its band (design D4). */
const UNDERLINE = "\x1b[4m";
const UNDERLINE_OFF = "\x1b[24m";
const BACKGROUND_OFF = "\x1b[49m";

/** Which rows a height can hold, and how many of them are the body's (design D6's tiers). */
interface Layout {
  readonly hints: boolean;
  readonly framed: boolean;
  readonly menu: boolean;
  readonly tabs: boolean;
  readonly sentence: number;
  readonly header: boolean;
  readonly breathingMenu: boolean;
  readonly breathingTabs: boolean;
  readonly breathingSentence: boolean;
  readonly headerBand: boolean;
  readonly body: number;
}

/** What a section's own rule reads off the tab it plans: the widest first-column text (design D5). */
function factsOf(body: ReferenceTableBody): SectionFacts {
  return {
    widest: body.entries.reduce((width, entry) => entry.kind === "line"
      ? Math.max(width, visibleWidth(entry.cells[0]?.text ?? "")) : width, 0),
  };
}

/**
 * The rows a height can hold, taken tier by tier in `design D6`'s order: the hints row and the
 * highlighted line's first row, the frame, the menu, the tab strip, the extension sentence, the
 * column header, the section's body floor, the breathing rows, and the header band. Each tier is
 * taken whole while it fits, and the first that does not takes every tier after it with it.
 */
function layoutOf(
  reported: number | undefined, spec: { readonly hasSources: boolean; readonly bodyFloor: number },
  sentenceRows: number, isTable: boolean,
): Layout {
  const usable = reported === undefined || reported < 1 ? GUESSED_ROWS : Math.floor(reported);
  let left = usable;
  let ok = true;
  const hints = left >= 2;
  if (hints) left -= 1;
  /** A tier above the floor's own gate: it must leave at least the body's first row. */
  const take = (rows: number): boolean => {
    if (!ok) return false;
    if (left - rows < 1) {
      ok = false;
      return false;
    }
    left -= rows;
    return true;
  };
  /** A tier below the floor: it must leave the section's whole body floor behind it. */
  const takeFloor = (rows: number): boolean => {
    if (!ok || left - rows < spec.bodyFloor) {
      ok = false;
      return false;
    }
    left -= rows;
    return true;
  };
  const framed = take(2);
  const menu = take(1);
  const tabs = spec.hasSources ? take(2) : false;
  const sentence = sentenceRows > 0 && take(sentenceRows) ? sentenceRows : 0;
  const header = isTable ? take(1) : false;
  // Tier 7 is the floor itself: nothing below it is taken unless the body can still hold it.
  if (!ok || left < spec.bodyFloor) ok = false;
  // Tier 8 is one block, taken whole or not at all: a blank after the menu, one after the tab strip
  // when the section has sources, and one after the sentence when it draws (design D6).
  const breathing = ok && menu && takeFloor(1 + (tabs ? 1 : 0) + (sentence > 0 ? 1 : 0));
  const breathingMenu = breathing;
  const breathingTabs = breathing && tabs;
  const breathingSentence = breathing && sentence > 0;
  const headerBand = breathing && takeFloor(HEADER_BAND_ROWS);
  return {
    hints, framed, menu, tabs, sentence, header, breathingMenu, breathingTabs, breathingSentence,
    headerBand, body: left,
  };
}

/** One selectable entry, for the keys that move between them. */
function isTableLine(entry: ReferenceTableBody["entries"][number]): entry is ReferenceTableLine {
  return entry.kind === "line";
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

/**
 * One capped text's rows: pi-tui's own wrap by terminal column, cut to the rows the cap allows, with
 * the last kept row's last column an `…` so a reader sees something was left out (design D5).
 */
function wrapCell(text: string, width: number, cap: number): string[] {
  const rows = wrapTextWithAnsi(text, Math.max(1, width));
  if (rows.length <= cap) return rows;
  const kept = rows.slice(0, Math.max(1, cap));
  const last = kept[kept.length - 1] ?? "";
  kept[kept.length - 1] = truncateToWidth(`${truncateToWidth(last, Math.max(0, width - 1), "")}…`, Math.max(1, width), "…");
  return kept;
}

/** A pad to a count of columns, floored at none, which every narrow render goes through (D5). */
function spaces(count: number): string {
  return " ".repeat(Math.max(0, Math.floor(count)));
}

/**
 * The graphemes `visibleWidth` measures in, kept once: a picture line's text is counted in columns
 * one grapheme at a time, so a wide glyph that takes two columns takes two (design D4).
 */
const GRAPHEMES = new Intl.Segmenter(undefined, { granularity: "grapheme" });

/**
 * One escape sequence's end, read by its grammar rather than by the next `m`: a CSI runs to its final
 * byte in `0x40`–`0x7E`, and an OSC or an APC to BEL or to `ESC \` (design D4). The host frames every
 * cell of a picture line in `\x1b[0m\x1b]8;;\x07`, so a reader that ran every escape to the next `m`
 * would read that frame as swallowing the cell's own text.
 */
function escapeEnd(text: string, at: number): number {
  const lead = text[at + 1];
  if (lead === "[") {
    let end = at + 2;
    while (end < text.length && (text.charCodeAt(end) < 0x40 || text.charCodeAt(end) > 0x7e)) end++;
    return Math.min(end + 1, text.length);
  }
  if (lead === "]" || lead === "_") {
    for (let end = at + 2; end < text.length; end++) {
      if (text[end] === "\x07") return end + 1;
      if (text[end] === "\x1b" && text[end + 1] === "\\") return end + 2;
    }
    return text.length;
  }
  return Math.min(at + 2, text.length);
}

/**
 * One picture line with the band and the underline opened at the picked span's first column and
 * reopened after every code that closes them, so the span keeps both across an instrument's own
 * styling and an instrument's own background still covers its own columns (design D4).
 */
function pickedSpan(text: string, start: number, width: number, palette: Palette): string {
  const open = `${palette.bandBg}${UNDERLINE}`;
  const close = `${UNDERLINE_OFF}${BACKGROUND_OFF}`;
  const end = start + width;
  let out = "";
  let column = 0;
  let opened = false;
  /** Open where the walk first reaches the span's first column, and close past its last. */
  const edge = (): void => {
    if (!opened && column >= start && column < end) {
      out += open;
      opened = true;
    }
    if (opened && column >= end) {
      out += close;
      opened = false;
    }
  };
  let at = 0;
  while (at < text.length) {
    if (text[at] === "\x1b") {
      const stop = escapeEnd(text, at);
      const code = text.slice(at, stop);
      edge();
      out += code;
      // The three whole codes a cell's own styling, the host's frame and a clip write.
      if (opened && /^\x1b\[(?:0|24|49)m$/.test(code)) out += open;
      at = stop;
      continue;
    }
    let stop = at;
    while (stop < text.length && text[stop] !== "\x1b") stop++;
    for (const { segment } of GRAPHEMES.segment(text.slice(at, stop))) {
      edge();
      out += segment;
      column += visibleWidth(segment);
    }
    at = stop;
  }
  edge();
  if (opened) out += close;
  return out;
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
  /** The last frame's selectable entries: the identity a move holds, and the pair a copy takes. */
  let frameItems: readonly (CopyText & { readonly id: string })[] = [];
  /** The last frame's highlight, read after the body replaced it, so a picture keeps its place. */
  let frameHighlight: string | undefined;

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
    if (frameItems.length === 0) return;
    const highlight = remembered[open].highlight;
    const at = highlight === undefined ? -1 : frameItems.findIndex(item => item.id === highlight);
    const from = at === -1 ? 0 : at;
    remembered[open].highlight = frameItems[(from + step + frameItems.length) % frameItems.length]?.id;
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
      frameItems = [];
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
      const copied = frameItems.find(item => item.id === remembered[open].highlight);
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
    const palette = createPalette(theme);
    const renderWidth = Math.max(0, Math.floor(width));
    // The frame is built at its own width and clipped below it: under four columns there is no room
    // for edges and content both, so the four-column line is clipped and the right edge is dropped.
    const frameWidth = renderWidth < FRAME ? FRAME : renderWidth;
    const inner = frameWidth - FRAME;
    const spec = SECTIONS[open];

    /** One run of a composed line, painted in its role, bold where the run says so (design D3). */
    const paintedRuns = (runs: readonly TextRun[], picked: boolean): string =>
      runs.map(run => palette.role(run.role, run.text, picked, run.bold === true ? { bold: true } : undefined)).join("");

    const content = options.content(open, remembered[open].source, inner);
    // The tab the builder answered is the one this section was left on: the view writes it back, so a
    // source that disappears falls back in the builder and the record follows (design D10).
    remembered[open].source = content.tab.source;
    sourceNames = content.sources.map((one: ReferenceSource) => one.name);
    const body = content.tab.body;

    // The sentence's own height decides the tiers above the body, and it is capped, so the layout
    // can be read before any body row is built (design D5, D6).
    const sentenceRuns = body.kind === "table" ? body.sentence : undefined;
    const sentenceText = sentenceRuns === undefined ? undefined : paintedRuns(sentenceRuns, false);
    const sentenceRows = sentenceText === undefined ? 0
      : Math.min(wrapTextWithAnsi(sentenceText, Math.max(1, inner - TABLE_INSET)).length, SENTENCE_ROW_CAP);
    const layout = layoutOf(options.rows(), spec, sentenceRows, body.kind === "table");

    // The selectable entries and the highlight are resolved together, and the highlight is read
    // after the body replaced the last frame's: a picture that rebuilt its items must not reset to
    // its first (design D10).
    frameItems = body.kind === "table"
      ? body.entries.filter(isTableLine).map(line => ({ id: line.id, name: line.name, shownName: line.shownName }))
      : body.items.map(item => ({ id: item.id, name: item.name, shownName: item.shownName }));
    const known = body.kind === "table"
      ? body.entries.some(entry => entry.kind === "line" && entry.id === remembered[open].highlight)
      : body.items.some(item => item.id === remembered[open].highlight);
    if (!known) remembered[open].highlight = frameItems[0]?.id;
    frameHighlight = remembered[open].highlight;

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
      const line = Array.from({ length: frameWidth }, (_, at) => theme.style(
        at === 0 ? left : at === frameWidth - 1 ? right : EDGE,
        { fg: ramp(at) },
      )).join("");
      return renderWidth < FRAME ? sliceByColumn(line, 0, renderWidth) : line;
    };

    /** One of the art's rows: each character in its column's colour, a space in no colour at all. */
    const artRow = (row: string): string => {
      const cells = [...row].map((character, at) => character === " "
        ? character
        : theme.style(character, { fg: parseColor(WORDMARK_COLUMNS[at]!) }));
      // The art clips by columns with no marker: a picture cut at the frame's edge is still the
      // picture, where a text column's clip says something was left out (design D7).
      return framed(`${spaces(HEADER_INSET)}${cells.join("")}`, "");
    };

    /** The section pills: every section with its letter, the open one filled in its own colour (D8). */
    const menuBar = (): string => spaces(HEADER_INSET) + (Object.keys(SECTIONS) as SectionKey[])
      .map(key => palette.pill(key === open, SECTIONS[key].colour, SECTIONS[key].letter, SECTIONS[key].label))
      .join(TAB_JOIN);

    /** The tagline under the art: a sand star and the words in the meaning role, italic (design D1). */
    const tagline = (): string => `${spaces(HEADER_INSET)}${palette.painting("sand", POINTER)} ${
      palette.role("meaning", TAGLINE, false, { italic: true })}`;

    /**
     * The tab strip's label row: `◆` for the open source and `◇` for the others, two spaces apart,
     * windowed around the open label so it and the cue always show (design D6).
     */
    const tabLabelRow = (): { readonly text: string; readonly open: number; readonly openWidth: number } => {
      const labels = content.sources;
      // A section with sources always answers at least one; an empty list draws an empty strip.
      if (labels.length === 0) return { text: "", open: 0, openWidth: 0 };
      const at = Math.max(0, labels.findIndex(one => one.name === content.tab.source));
      const labelOf = (index: number): string => ` ${index === at ? TAB_OPEN : TAB_SHUT} ${labels[index]!.label} `;
      const budget = Math.max(0, inner - HEADER_INSET - (visibleWidth(TAB_CUE) + 2));
      const openFull = labelOf(at);
      const openText = truncateToWidth(openFull, budget, TAB_MARK);
      const shown = new Set<number>([at]);
      const hiddenLeft = (): boolean => {
        for (let index = 0; index < at; index++) if (!shown.has(index)) return true;
        return false;
      };
      const hiddenRight = (): boolean => {
        for (let index = at + 1; index < labels.length; index++) if (!shown.has(index)) return true;
        return false;
      };
      const labelColumns = (): number => [...shown]
        .reduce((sum, index) => sum + (index === at ? visibleWidth(openText) : visibleWidth(labelOf(index))), 0);
      const joins = (): number => Math.max(0, shown.size - 1) * visibleWidth(TAB_JOIN);
      /**
       * The marks that fit beside the open label, left first and then right, each drawn only on a
       * side a label is hidden and only while it fits (design D6). They are decided before any
       * neighbour, so a neighbour that would displace one is the neighbour that gives way.
       */
      let room = budget - labelColumns() - joins();
      const leftMark = hiddenLeft() && room >= TAB_MARK_WIDTH;
      if (leftMark) room -= TAB_MARK_WIDTH;
      const rightMark = hiddenRight() && room >= TAB_MARK_WIDTH;
      const marks = { left: leftMark, right: rightMark };
      const marksWidth = (leftMark ? TAB_MARK_WIDTH : 0) + (rightMark ? TAB_MARK_WIDTH : 0);
      // Neighbours, nearest first, while each fits beside the open label and the marks it needs.
      for (let distance = 1; distance < labels.length; distance++) {
        let grew = false;
        for (const index of [at - distance, at + distance]) {
          if (index < 0 || index >= labels.length || shown.has(index)) continue;
          shown.add(index);
          if (labelColumns() + joins() + marksWidth > budget) shown.delete(index);
          else grew = true;
        }
        if (!grew) break;
      }
      const ordered = [...shown].sort((a, b) => a - b);
      let text = spaces(HEADER_INSET);
      let openStart = 0;
      let openWidth = 0;
      // An overflow mark is furniture, so it takes the inactive labels' own role (design D1, D6).
      if (marks.left) text += `${palette.role("meaning", TAB_MARK)}${TAB_JOIN}`;
      for (const [position, index] of ordered.entries()) {
        if (position > 0) text += TAB_JOIN;
        const label = index === at ? openText : labelOf(index);
        if (index === at) {
          openStart = visibleWidth(text);
          openWidth = visibleWidth(label);
          text += palette.role("star", label, false, { bold: true });
        } else {
          text += palette.role("meaning", label);
        }
      }
      if (marks.right) text += `${TAB_JOIN}${palette.role("meaning", TAB_MARK)}`;
      text += `${TAB_JOIN}${palette.role("quieter", TAB_CUE, false, { italic: true })}`;
      return { text, open: openStart, openWidth };
    };

    /** The underline under the label row: `━` under the open label, `─` across the rest (design D6). */
    const tabUnderlineRow = (openStart: number, openWidth: number): string => {
      const left = spaces(HEADER_INSET);
      const rule = Math.max(0, inner - HEADER_INSET);
      const before = Math.min(rule, Math.max(0, openStart - HEADER_INSET));
      const under = Math.max(0, Math.min(rule - before, openWidth));
      const after = Math.max(0, rule - before - under);
      return `${left}${palette.border(EDGE.repeat(before))}${palette.painting("sand", "━".repeat(under))}${palette.border(EDGE.repeat(after))}`;
    };

    /** One badge and its label: the key on the pill background, the word quieter (design D8). */
    const hint = (key: string, label: string): string => `${palette.badge(key)}${HINT_GAP}${palette.role("quieter", label)}`;

    /** The hints, or the copy's outcome in their row (design D8). */
    const hintsRow = (): string => {
      if (confirmation !== undefined) {
        return confirmation.refusal
          ? `${spaces(TABLE_INSET)}${palette.refusal(confirmation.text)}`
          : `${spaces(TABLE_INSET)}${palette.painting("teal", POINTER)} ${palette.role("star", confirmation.text)}`;
      }
      const hints = spec.hasSources ? HINTS : HINTS_WITHOUT_SOURCES;
      return `${spaces(TABLE_INSET)}${hints.map(([key, label]) => hint(key, label)).join(HINT_JOIN)}`;
    };

    /** A heading's rule: the group's colour, then the quiet border, then the page's own ink (D5). */
    const ruleOf = (colour: Parameters<Palette["painting"]>[0], left: number): string => {
      const first = Math.ceil(left * 0.35);
      const second = Math.ceil(left * 0.7);
      return palette.painting(colour, EDGE.repeat(Math.max(0, first)))
        + palette.border(EDGE.repeat(Math.max(0, second - first)))
        + palette.fadeTail(EDGE.repeat(Math.max(0, left - second)));
    };

    /** A group heading: a star, its title, and the rule that fades out across the row (design D5). */
    const headingRow = (text: string, colour: Parameters<Palette["painting"]>[0]): string => {
      const head = `${palette.painting(colour, POINTER)} ${palette.painting(colour, text, { bold: true })} `;
      return fitColumns(`${head}${ruleOf(colour, Math.max(0, inner - visibleWidth(head)))}`, inner, TAB_MARK);
    };

    /** The band behind a highlighted table row, reopened after every reset the row's text writes. */
    const banded = (text: string): string =>
      `${palette.bandBg}${text.replaceAll(RESET, `${RESET}${palette.bandBg}`)}${RESET}`;

    /** One table's body, from its columns, its roles and its row caps (design D5). */
    const tableBody = (table: ReferenceTableBody): string[] => {
      const columns = table.columns;
      const shared = Math.max(0, inner - TABLE_INSET - GUTTER);
      const plan = columns.plan(shared, factsOf(table));
      const used = plan.reduce((sum, width) => sum + width, 0);
      const capOf = (index: number): number => Math.max(1, Math.min(columns.rowCaps[index] ?? 1, layout.body));
      const gapOf = (index: number): number => (index === plan.length - 1 ? 0 : GAP);
      const widthOf = (index: number): number => Math.max(0, (plan[index] ?? 0) - gapOf(index));

      /** One line's physical rows: its cells wrapped to their caps, the later rows under their own column. */
      const lineRows = (line: ReferenceTableLine, picked: boolean): string[] => {
        // A column the plan gives 0 has given way, so its cell draws nothing and takes no row (D5).
        const wrapped = line.cells.map((cell, index) =>
          (plan[index] ?? 0) === 0
            ? []
            : wrapCell(cell.text === "" ? "" : palette.role(cell.role ?? columns.roles[index] ?? "name", cell.text, picked),
              widthOf(index), capOf(index)));
        const height = Math.max(1, ...wrapped.map(rows => rows.length));
        const rows: string[] = [];
        for (let at = 0; at < height; at++) {
          const cells = wrapped.map((cellRows, index) => {
            const text = cellRows[at] ?? "";
            return text === "" ? spaces(plan[index] ?? 0) : fitColumns(text, plan[index] ?? 0, "");
          }).join("");
          const gutter = picked && at === 0 ? palette.painting("pink", CURSOR) : spaces(GUTTER);
          const row = `${spaces(TABLE_INSET)}${gutter}${cells}${spaces(inner - TABLE_INSET - GUTTER - used)}`;
          rows.push(picked ? banded(fitColumns(row, inner, "")) : fitColumns(row, inner, ""));
        }
        return rows;
      };

      /** One entry's rows: a heading takes its blank row with it, a note and a line their own (D5). */
      const rowsOfEntry = (entry: ReferenceTableBody["entries"][number], picked: boolean): string[] => {
        if (entry.kind === "heading") return ["", headingRow(entry.text, entry.colour)];
        if (entry.kind === "note") {
          const text = paintedRuns(entry.runs, false);
          return [fitColumns(`${spaces(TABLE_INSET)}${text}`, inner, "…")];
        }
        return lineRows(entry, picked);
      };

      const entries = table.entries;
      const at = entries.findIndex(entry => entry.kind === "line" && entry.id === frameHighlight);
      const heights = entries.map(entry => rowsOfEntry(entry, false).length);
      const first = (index: number): number => heights.slice(0, index).reduce((sum, one) => sum + one, 0);
      if (at !== -1) {
        const start = first(at);
        const stop = start + heights[at]!;
        if (start < scroll) scroll = start;
        if (stop > scroll + layout.body) scroll = stop - layout.body;
      }
      const total = heights.reduce((sum, one) => sum + one, 0);
      scroll = Math.min(Math.max(0, scroll), Math.max(0, total - layout.body));
      const drawn: string[] = [];
      for (const [index, entry] of entries.entries()) {
        const picked = index === at;
        for (const row of rowsOfEntry(entry, picked)) drawn.push(row);
      }
      const window = drawn.slice(scroll, scroll + layout.body);
      // The body takes every row that is left over, so the frame does not move between tabs.
      while (window.length < layout.body) window.push(fitColumns(spaces(inner), inner, ""));
      return window;
    };

    /** The caption above the picture, in the quieter role, italic (design D1, D7). */
    const captionRow = (picture: ReferencePictureBody): string =>
      `${spaces(HEADER_INSET)}${palette.role("quieter", picture.caption, false, { italic: true })}`;

    /** One picture line: its `row N` label and the footer's own text between the picture's edges. */
    const pictureRow = (
      picture: ReferencePictureBody, line: ReferencePictureRow, active: boolean,
      anchor: { readonly start: number; readonly width: number } | undefined,
    ): string => {
      // The picked row's label is the `name` role picked, which is the painting's pink on a dark
      // terminal and the theme's own text on a light one; every other row's is `quieter`, which is
      // the mock's `dim` on dark and the theme's muted on light (design D1; owner-rulings.md R4 Q1 B).
      const label = line.label === undefined
        ? spaces(picture.labelWidth)
        : active
          ? palette.role("name", fitColumns(line.label, picture.labelWidth, ""), true)
          : palette.role("quieter", fitColumns(line.label, picture.labelWidth, ""));
      const text = active && anchor !== undefined
        ? pickedSpan(line.text, anchor.start, anchor.width, palette)
        : line.text;
      return `${spaces(HEADER_INSET)}${label}${palette.border(`${PICTURE_LEFT} `)}${
        fitColumns(text, picture.pictureWidth, "")}${palette.border(` ${PICTURE_RIGHT}`)}`;
    };

    /** The picture's own top or bottom edge, under its label column (design D7). */
    const pictureEdge = (picture: ReferencePictureBody, corner: string, other: string): string =>
      `${spaces(HEADER_INSET + picture.labelWidth)}${palette.border(`${corner}${EDGE.repeat(Math.max(0, picture.pictureWidth + 2))}${other}`)}`;

    /** The card's title row: its corners, its `✦`, and the name the row wrote (design D7). */
    const cardTitleRow = (item: ReferencePictureItem, cardWidth: number): string => {
      const title = truncateToWidth(` ${POINTER} ${item.cardTitle} `, Math.max(0, cardWidth - 4), TAB_MARK);
      const head = `${spaces(HEADER_INSET)}${palette.painting(item.cardColour, `${TOP_LEFT}${EDGE}`)}`;
      const rest = Math.max(0, cardWidth - 3 - visibleWidth(title));
      // The title's star is furniture and keeps the card's colour; only the name after it is text,
      // which a light terminal draws in its own text colour (design D1; owner-rulings.md R4 Q1 B).
      const star = ` ${POINTER}`;
      const painted = title.startsWith(star)
        ? `${palette.painting(item.cardColour, star, { bold: true })}${palette.cardTitle(item.cardColour, title.slice(star.length))}`
        : palette.cardTitle(item.cardColour, title);
      return `${head}${painted}${palette.painting(item.cardColour, `${EDGE.repeat(rest)}${TOP_RIGHT}`)}`;
    };

    /** One field's rows: its key in the card's key column, and its value wrapped under it (D7). */
    const cardFieldRows = (item: ReferencePictureItem, cardWidth: number): string[] => {
      const valueWidth = Math.max(0, cardWidth - 4 - CARD_KEY_WIDTH);
      const rows: string[] = [];
      for (const field of item.fields) {
        const wrapped = wrapCell(palette.role(field.role, field.text), valueWidth, Math.max(1, field.rowCap));
        for (const [at, text] of wrapped.entries()) {
          const key = at === 0 ? palette.role("quieter", fitColumns(field.label, CARD_KEY_WIDTH, "")) : spaces(CARD_KEY_WIDTH);
          rows.push(`${spaces(HEADER_INSET)}${palette.painting(item.cardColour, PICTURE_LEFT)} ${
            fitColumns(`${key}${text}`, Math.max(0, cardWidth - 4), "")} ${palette.painting(item.cardColour, PICTURE_RIGHT)}`);
        }
      }
      return rows;
    };

    /** The card's bottom border, in the item's colour (design D7). */
    const cardBottomRow = (item: ReferencePictureItem, cardWidth: number): string =>
      `${spaces(HEADER_INSET)}${palette.painting(item.cardColour, `${BOTTOM_LEFT}${EDGE.repeat(Math.max(0, cardWidth - 2))}${BOTTOM_RIGHT}`)}`;

    /** The statement under the card: its outcome and path on one row, its reason wrapped below. */
    const statementRows = (picture: ReferencePictureBody): string[] => {
      const statement = picture.statement;
      const room = Math.max(0, inner - HEADER_INSET);
      const label = statement.italicLabel
        ? palette.role("quieter", statement.label, false, { italic: true })
        : palette.role("quieter", statement.label);
      const lead = `${spaces(HEADER_INSET)}${label}${statement.separator}${palette.role("meaning", statement.path)}`;
      const rows = [fitColumns(lead, inner, "…")];
      if (statement.detail !== undefined && statement.detail !== "") {
        for (const row of wrapCell(palette.role("meaning", statement.detail), room, REASON_ROW_CAP)) {
          rows.push(fitColumns(`${spaces(HEADER_INSET)}${row}`, inner, "…"));
        }
      }
      return rows;
    };

    /** Rows' body: the picture, its pointer, its card and its statement, filled in D7's order. */
    const pictureBody = (picture: ReferencePictureBody, picked: ReferencePictureItem | undefined): string[] => {
      const cardWidth = Math.max(0, inner - 2 * HEADER_INSET);
      const lines = picture.pictureLines;
      const pickedLine = picked?.lineIndex;
      let card: { top: string | undefined; fields: string[]; bottom: string | undefined } = { top: undefined, fields: [], bottom: undefined };
      if (picked !== undefined) {
        card = {
          top: cardTitleRow(picked, cardWidth),
          fields: cardFieldRows(picked, cardWidth),
          bottom: cardBottomRow(picked, cardWidth),
        };
      }
      const statement = statementRows(picture);
      /** What the picked row, the card and the statement take, which the connectors may not eat. */
      const coreLength = (): number => (picked === undefined ? 0 : 1)
        + (card.top === undefined ? 0 : 1) + card.fields.length + (card.bottom === undefined ? 0 : 1)
        + statement.length;
      // Below the core's height the body is cut from the bottom: the reason, the outcome, the card's
      // bottom border, its fields, and last its title, leaving only the picked row at one (D7).
      while (coreLength() > layout.body) {
        if (statement.length > 1) {
          statement.pop();
          continue;
        }
        if (statement.length === 1) {
          statement.pop();
          continue;
        }
        if (card.bottom !== undefined) {
          card.bottom = undefined;
          continue;
        }
        if (card.fields.length > 0) {
          card.fields.pop();
          continue;
        }
        if (card.top !== undefined) {
          card.top = undefined;
          continue;
        }
        break;
      }
      // The connectors go as one block: the picture's two edges, the blank row above the statement,
      // and the pointer's two rows when something is picked (design D7).
      const connectors = picked === undefined ? 3 : 5;
      let remaining = layout.body - coreLength();
      let joined = false;
      if (remaining >= connectors) {
        remaining -= connectors;
        joined = true;
      }
      let caption: string | undefined;
      if (joined && remaining >= 1) {
        remaining -= 1;
        caption = captionRow(picture);
      }
      // The picture's other rows, nearest the picked one first (design D7).
      let shown: number[] = [];
      if (joined) {
        const slots = picked === undefined
          ? Math.min(lines.length, remaining)
          : Math.min(lines.length, 1 + remaining);
        const start = pickedLine === undefined
          ? 0
          : Math.max(0, Math.min(pickedLine - Math.floor(slots / 2), lines.length - slots));
        shown = Array.from({ length: slots }, (_, at) => start + at);
      } else if (pickedLine !== undefined) {
        shown = [pickedLine];
      }

      const rows: string[] = [];
      if (caption !== undefined) rows.push(caption);
      if (joined) rows.push(pictureEdge(picture, TOP_LEFT, TOP_RIGHT));
      for (const index of shown) {
        const line = lines[index];
        if (line === undefined) continue;
        rows.push(pictureRow(picture, line, index === pickedLine, picked?.anchor));
      }
      if (joined) rows.push(pictureEdge(picture, BOTTOM_LEFT, BOTTOM_RIGHT));
      if (joined && picked !== undefined) {
        // The pointer drops from the anchor's middle, or from the `row N` label when nothing drew.
        const label = lines[pickedLine ?? 0]?.label ?? "";
        const column = picked.anchor === undefined
          ? HEADER_INSET + Math.floor(visibleWidth(label) / 2)
          : HEADER_INSET + picture.labelWidth + 2 + picked.anchor.start + Math.floor(picked.anchor.width / 2);
        const lead = spaces(Math.min(Math.max(0, column), Math.max(0, inner - HEADER_INSET - 1)));
        rows.push(`${lead}${palette.painting("pink", POINTER)}`);
        rows.push(`${lead}${palette.painting("pink", STEM)}`);
      }
      if (card.top !== undefined) rows.push(card.top);
      rows.push(...card.fields);
      if (card.bottom !== undefined) rows.push(card.bottom);
      if (joined) rows.push("");
      rows.push(...statement);
      while (rows.length < layout.body) rows.push("");
      return rows.slice(0, Math.max(0, layout.body));
    };

    const lines: string[] = [];
    if (layout.framed) lines.push(edgeRow(TOP_LEFT, TOP_RIGHT));
    if (layout.headerBand) {
      lines.push(framed(""));
      for (const row of WORDMARK_ROWS) lines.push(artRow(row));
      lines.push(framed(""));
      lines.push(framed(tagline()));
      lines.push(framed(""));
    }
    if (layout.menu) lines.push(framed(menuBar()));
    if (layout.breathingMenu) lines.push(framed(""));
    if (layout.tabs) {
      const label = tabLabelRow();
      lines.push(framed(label.text));
      lines.push(framed(tabUnderlineRow(label.open, label.openWidth)));
    }
    if (layout.breathingTabs) lines.push(framed(""));
    if (layout.sentence > 0 && sentenceText !== undefined) {
      const rows = wrapCell(sentenceText, Math.max(1, inner - TABLE_INSET), layout.sentence);
      for (const row of rows) lines.push(framed(fitColumns(`${spaces(TABLE_INSET)}${row}`, inner, "…")));
    }
    if (layout.breathingSentence) lines.push(framed(""));
    if (body.kind === "table") {
      if (layout.header) {
        const columns = body.columns;
        const shared = Math.max(0, inner - TABLE_INSET - GUTTER);
        const plan = columns.plan(shared, factsOf(body));
        const used = plan.reduce((sum, width) => sum + width, 0);
        const cells = columns.headers.map((header, index) =>
          fitColumns(palette.role("quieter", header), plan[index] ?? 0, "")).join("");
        lines.push(framed(fitColumns(`${spaces(TABLE_INSET + GUTTER)}${cells}${spaces(inner - TABLE_INSET - GUTTER - used)}`, inner, "")));
      }
      for (const row of tableBody(body)) lines.push(framed(row));
    } else {
      for (const row of pictureBody(body, body.items.find(item => item.id === frameHighlight))) lines.push(framed(row));
    }
    if (layout.hints) lines.push(framed(hintsRow()));
    if (layout.framed) lines.push(edgeRow(BOTTOM_LEFT, BOTTOM_RIGHT));
    // One usable row draws the highlighted line alone: a hint with no line under it names keys that
    // act on nothing, and an edge with no line between them frames nothing (design D6).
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
