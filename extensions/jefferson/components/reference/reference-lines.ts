/**
 * The plain shapes the reference's content builders hand the view, and nothing else. Types only, so
 * this file contributes no runtime key: the seam is declared once, in the process-flow file that
 * builds the content and in the component directory that draws it, and neither restates it
 * (design D1, D3).
 */
import type { KeyId } from "@earendil-works/pi-tui";

import type { GroupColour, TextRole } from "./palette.ts";

/** The reference's sections, by the key the view holds and asks for. Each has its own letter. */
export type SectionKey = "variables" | "instruments" | "rows" | "modifiers";

/**
 * What one section's own width rule reads off the tab it plans: the widest first-column text, which
 * is the widest `visibleWidth(cells[0].text)` over its selectable lines — the displayed name with a
 * form's indent in Variables, and `shownName` in Instruments (design D5).
 */
export interface SectionFacts {
  readonly widest: number;
}

/**
 * One table's columns: their lowercase headers, the role each column's text is painted in, how many
 * rows each column may wrap to, and the section's own width rule. One entry per column, in drawing
 * order (design D3, D5).
 */
export interface SectionColumns {
  readonly headers: readonly string[];
  readonly roles: readonly TextRole[];
  /** How many rows a column's text may take; `1` is the one-row rule, which clips with `…`. */
  readonly rowCaps: readonly number[];
  /** One width per header, each counted with its gap; 0 is a column that gives way. */
  readonly plan: (shared: number, facts: SectionFacts) => readonly number[];
}

/**
 * One section as data: the letter that opens it, the word the menu bar calls it, the painting colour
 * its pill fills with, whether it has sources, and the body rows it must keep (design D3).
 */
export interface SectionSpec {
  /** pi-tui's own key type, so a misspelt letter is a compile error and `matchesKey` accepts it. */
  readonly letter: KeyId;
  readonly label: string;
  readonly colour: GroupColour;
  readonly hasSources: boolean;
  /** The body rows this section keeps before the breathing rows and the header band may take any. */
  readonly bodyFloor: number;
}

/** One source the reference may show: an extension that published a variable this session. */
export interface ReferenceSource {
  /** The registered name the view holds and asks for, Jefferson's own included. */
  readonly name: string;
  /** What the tab strip calls it: `Jefferson`, or the registered name. */
  readonly label: string;
}

/** One run of a composed line: its text, the role it is painted in, and whether it is bold (D3). */
export interface TextRun {
  readonly text: string;
  readonly role: TextRole;
  readonly bold?: boolean | undefined;
}

/** A group's line inside a table: the heading its members gather under, in its painting colour. */
export interface ReferenceHeading {
  readonly kind: "heading";
  readonly text: string;
  readonly colour: GroupColour;
}

/** The one line a table opens with that is not a row: a sentence composed of painted runs (D3). */
export interface ReferenceNote {
  readonly kind: "note";
  readonly runs: readonly TextRun[];
}

/** One cell of a table line: its text, and the role it takes when it overrides its column's (D3). */
export interface ReferenceCell {
  readonly text: string;
  readonly role?: TextRole | undefined;
}

/** One selectable line: a variable or a form, an instrument, or a modification. */
export interface ReferenceTableLine {
  readonly kind: "line";
  /**
   * The line's identity within its tab, which the highlight is held by. A name is not enough: a
   * tab may carry two lines naming the same text, and both must be reachable (design D9).
   */
  readonly id: string;
  /** The text `enter` and `c` copy, exactly as the section's requirement names it. */
  readonly name: string;
  /** That text as the copy confirmation draws it: collapsed and trimmed (design D9). */
  readonly shownName: string;
  /** One cell per header of its section's table, in header order (design D3). */
  readonly cells: readonly ReferenceCell[];
}

/** One table's body: its columns, the extension sentence above it, and the lines it draws (D3). */
export interface ReferenceTableBody {
  readonly kind: "table";
  readonly columns: SectionColumns;
  /** The extension tab's own sentence, as painted runs; `undefined` on Jefferson's own tab. */
  readonly sentence: readonly TextRun[] | undefined;
  readonly entries: readonly (ReferenceNote | ReferenceHeading | ReferenceTableLine)[];
}

/** One field of the picked card: its key, its value, the value's role, and the rows it may wrap to. */
export interface ReferenceCardField {
  readonly label: string;
  readonly text: string;
  readonly role: TextRole;
  readonly rowCap: number;
}

/** One line of the picture: the footer's own text, labelled `row N` when it opens a row (D7). */
export interface ReferencePictureRow {
  readonly label?: string | undefined;
  readonly text: string;
}

/** One instrument a footer row places, as the picture points at it and the card describes it (D7). */
export interface ReferencePictureItem {
  /** The item's identity within its tab, which the highlight is held by. */
  readonly id: string;
  /** The text `enter` and `c` copy: the spelling the row wrote. */
  readonly name: string;
  /** That text as the copy confirmation draws it: collapsed and trimmed. */
  readonly shownName: string;
  /** The picture line the placement sits on: `(row - 1) * (1 + rowGap)`. */
  readonly lineIndex: number;
  /** The columns the instrument's own text takes, or `undefined` when it drew none (design D4). */
  readonly anchor?: { readonly start: number; readonly width: number } | undefined;
  /** Whether the host gave it no columns while it had text to draw (design D4). */
  readonly squeezed: boolean;
  /** The card's title: the spelling the row wrote, collapsed and trimmed. */
  readonly cardTitle: string;
  /** The painting colour the card is framed in. */
  readonly cardColour: GroupColour;
  readonly fields: readonly ReferenceCardField[];
}

/** Where the footer comes from, under the card: its outcome, the path, and any reason (design D7). */
export interface ReferencePictureStatement {
  readonly label: string;
  readonly separator: string;
  readonly path: string;
  /** A rejection's reason, or the default row's own sentence; wrapped to its own row cap. */
  readonly detail?: string | undefined;
  /** Whether the label is drawn in italics, which `read from` is and the other states are not. */
  readonly italicLabel: boolean;
}

/** One picture's body: the footer as it renders, the placements it holds, and its statement (D7). */
export interface ReferencePictureBody {
  readonly kind: "picture";
  readonly caption: string;
  /** The columns each picture line draws: what the footer was rendered at inside the frame. */
  readonly pictureWidth: number;
  /** The columns the `row N` label takes, its trailing gap included. */
  readonly labelWidth: number;
  readonly pictureLines: readonly ReferencePictureRow[];
  readonly items: readonly ReferencePictureItem[];
  readonly statement: ReferencePictureStatement;
}

/** One source's tab: its label, and the body it draws — a table or the footer's picture (design D3). */
export interface ReferenceTab {
  /**
   * The source the tab was built from: the extension's registered name, `OWN_EXTENSION`, or
   * `undefined` in a section with no sources (design D10, D13).
   */
  readonly source: string | undefined;
  /** What the tab strip calls it, or `undefined` in a section with no sources. */
  readonly label: string | undefined;
  readonly body: ReferenceTableBody | ReferencePictureBody;
}

/** One frame's content: every source that has something to show, and the visible tab. */
export interface ReferenceContent {
  readonly sources: readonly ReferenceSource[];
  readonly tab: ReferenceTab;
}
