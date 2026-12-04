/**
 * The plain shapes the reference's content builder hands the view, and nothing else. Types only, so
 * this file contributes no runtime key: the seam is declared once, in the process-flow file that
 * builds the content and in the component directory that draws it, and neither restates it
 * (design D8).
 */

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

/** One selectable line: a variable, or one of its forms. */
export interface ReferenceLine {
  readonly kind: "line";
  /** The text `enter` copies, and the name the view holds the highlight by. No indent. */
  readonly name: string;
  /** The `Variable` column's text; a form's carries its two-space indent. */
  readonly variable: string;
  /** The `Shows` column's text, collapsed and trimmed, and `""` when unknown. */
  readonly shows: string;
  /** The `Number` column's text, and `""` when the variable carries no number. */
  readonly number: string;
  /** The `Meaning` column's text, collapsed and trimmed, and `""` when absent. */
  readonly meaning: string;
}

/** One source's tab: its label, the sentence an extension's tab opens with, and its lines. */
export interface ReferenceTab {
  /** The source the tab was built from: the extension's registered name, or `OWN_EXTENSION`. */
  readonly source: string;
  readonly label: string;
  readonly sentence: string | undefined;
  readonly lines: readonly (ReferenceHeading | ReferenceLine)[];
}

/** One frame's content: every source that has something to show, and the visible tab. */
export interface ReferenceContent {
  readonly sources: readonly ReferenceSource[];
  readonly tab: ReferenceTab;
}
