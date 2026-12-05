/**
 * The plain shapes the reference's content builders hand the view, and nothing else. Types only, so
 * this file contributes no runtime key: the seam is declared once, in the process-flow file that
 * builds the content and in the component directory that draws it, and neither restates it
 * (design D1, D9).
 */
import type { KeyId } from "@earendil-works/pi-tui";

/** The reference's sections, by the key the view holds and asks for. Each has its own letter. */
export type SectionKey = "variables" | "instruments" | "rows" | "modifiers";

/**
 * What one section's own width rule reads off the tab it plans: the widest first-column text, which
 * is the widest `visibleWidth(texts[0])` over its selectable lines — the displayed `Variable` text
 * with a form's indent in Variables, and `shownName` in Instruments and in Rows (design D1, D9).
 */
export interface SectionFacts {
  readonly widest: number;
}

/**
 * One section as data: the letter that opens it, the word the menu bar calls it, whether it has
 * sources, the texts of its column headers in drawing order, and its own width rule (design D1).
 */
export interface SectionSpec {
  /** pi-tui's own key type, so a misspelt letter is a compile error and `matchesKey` accepts it. */
  readonly letter: KeyId;
  readonly label: string;
  readonly hasSources: boolean;
  readonly headers: readonly string[];
  /** One width per header, each counted with its gap; 0 is a column that gives way. */
  readonly plan: (shared: number, facts: SectionFacts) => readonly number[];
}

/** One source the reference may show: an extension that published a variable this session. */
export interface ReferenceSource {
  /** The registered name the view holds and asks for, Jefferson's own included. */
  readonly name: string;
  /** What the tab strip calls it: `Jefferson`, or the registered name. */
  readonly label: string;
}

/** A group's line inside a table: the heading its members gather under. */
export interface ReferenceHeading {
  readonly kind: "heading";
  readonly text: string;
}

/** One selectable line: a variable or a form, an instrument, or one instrument a row places. */
export interface ReferenceLine {
  readonly kind: "line";
  /**
   * The line's identity within its tab, which the highlight is held by. A name is not enough: a row
   * may place one instrument twice, and both lines must be reachable (design D9).
   */
  readonly id: string;
  /** The text `enter` and `c` copy, exactly as the section's requirement names it. */
  readonly name: string;
  /** That text as the copy confirmation draws it: collapsed and trimmed (design D9). */
  readonly shownName: string;
  /** One text per header of its section's entry, in header order (design D9). */
  readonly texts: readonly string[];
}

/** One source's tab: its label, the two rows above the table, and its lines. */
export interface ReferenceTab {
  /**
   * The source the tab was built from: the extension's registered name, `OWN_EXTENSION`, or
   * `undefined` in a section with no sources (design D10, D13).
   */
  readonly source: string | undefined;
  /** What the tab strip calls it, or `undefined` in a section that draws `lead` there instead. */
  readonly label: string | undefined;
  /** The row under the tab strip, drawn in every section (part 1's rule). */
  readonly sentence: string | undefined;
  /** The tab strip's own row, drawn when the section has no sources (design D1, D13). */
  readonly lead: string | undefined;
  readonly lines: readonly (ReferenceHeading | ReferenceLine)[];
}

/** One frame's content: every source that has something to show, and the visible tab. */
export interface ReferenceContent {
  readonly sources: readonly ReferenceSource[];
  readonly tab: ReferenceTab;
}
