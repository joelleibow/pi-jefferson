/** A row's shape, and the alignments a cell's padding may take. */
import type { Instrument } from "../instruments/instrument.ts";

/** The values a cell's `align` may take. The type and every message derive from this tuple. */
export const ALIGNMENTS = ["left", "right", "center"] as const;
export type CellAlign = (typeof ALIGNMENTS)[number];

/** The values a row's `distribution` may take. The type and every message derive from this tuple. */
export const DISTRIBUTIONS = ["content", "equal"] as const;
export type Distribution = (typeof DISTRIBUTIONS)[number];

/**
 * A single cell of a row: the holder a registration can fill after the tree is built, and the
 * alignment its text is padded against. It carries no `instrument` key, because the holder is the one
 * copy of what the cell renders, and no name, because nothing outside the holder asks which
 * instrument a cell holds (design 9, D10).
 *
 * The instrument type is a parameter so the footer's own tree and the reference's picture can each
 * hold what they were handed with no cast, while the default keeps every other reader on `Instrument`
 * (design D4).
 */
export interface Cell<T extends Instrument = Instrument> {
  holder: { current: T };
  align: CellAlign;
}

/** A normalized statusline row: one footer line, its cells sized by `distribution`. */
export interface Row<T extends Instrument = Instrument> {
  distribution: Distribution;
  cells: Cell<T>[];
}
