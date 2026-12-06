/**
 * A once-built footer tree; the host allocates columns, each cell owns its clip and pad.
 *
 * Two entry points share one tree builder: `createFooter` is the live footer, whose cells read the
 * store's own `render`, and `renderFooterPicture` is the reference's stateless one-call picture of
 * the same rows, whose cells read a reader the caller hands in and which reports where each cell's
 * own text landed (design D4).
 */
import { HStack, VStack, truncateToWidth, visibleWidth, type Component } from "@earendil-works/pi-tui";
import type { Theme } from "@earendil-works/pi-coding-agent";

import type { Cell, Row } from "./row.ts";
import { planRow, type PlannedCell } from "./width-plan.ts";
import type { Instrument } from "../instruments/instrument.ts";
import type { Readings } from "../../data/session-data-store.ts";

export interface Footer {
  render(width: number): string[];
  invalidate(): void;
}

/**
 * How a cell draws its text for a picture: the instrument it holds, the readings, the width, and the
 * theme. Pure — it records nothing and expires nothing — and called at the probe width, the row's
 * width and the cell's allocation, so no caller may depend on how many times or at which widths it
 * runs (design D4).
 */
export type CellText<T extends Instrument = Instrument> =
  (instrument: T, readings: Readings, width: number, theme: Theme) => string;

/**
 * The columns one cell's own clipped text takes in `lines[line]`, excluding the alignment pad and the
 * joint, and present only when that text takes at least one column (design D4).
 */
export interface TextAnchor<T extends Instrument = Instrument> {
  readonly holder: Cell<T>["holder"];
  readonly line: number;
  readonly start: number;
  readonly width: number;
}

/**
 * One footer's lines at one width, plus what the reference needs to point at a cell: where each
 * cell's text landed, and which cells the host gave no columns while they had text to draw. Row `N`
 * is `lines[(N - 1) * (1 + rowGap)]`, and the lines between rows are gap rows (design D4).
 */
export interface FooterPicture<T extends Instrument = Instrument> {
  readonly lines: readonly string[];
  readonly anchors: readonly TextAnchor<T>[];
  readonly squeezed: ReadonlySet<Cell<T>["holder"]>;
}

const GAP = 0;
const RESET = "\x1b[0m";

function leavesStyleOpen(text: string): boolean {
  return text.includes("\x1b") && !text.endsWith(RESET);
}

/** A cell component, plus what the row needs to know about it before it renders. */
interface CellView extends Component {
  /** Whether the cell fills the columns its row leaves. */
  readonly fills: boolean;
  /** The columns its text needs, measured at width 0 and unpadded: its probe. */
  contentWidth(): number;
}

/** What one call to a cell's `render` drew, and where inside the cell its own text sits (design D4). */
interface CellRender {
  /** The columns the host gave the cell. */
  readonly cellWidth: number;
  /** The column inside the cell where its text starts, past the joint and the leading pad. */
  readonly textOffset: number;
  /** The columns the cell's own text takes, past the joint and before the trailing pad. */
  readonly textWidth: number;
  /** The text the reader answered, unclipped, so a cell given no columns still reports its own. */
  readonly text: string;
}

/** What the tree reports about each cell render, when a caller asked to hear it (design D4). */
type CellRecorder<T extends Instrument> =
  (holder: Cell<T>["holder"], one: CellRender) => void;

/**
 * The footer's tree: one row per line, each cell seated by `planRow` and rendered by the host's
 * `HStack`. It reads its sample through a thunk so the live footer follows the store, and reads each
 * cell's text through the reader it was handed, so the picture never touches the store (design D4).
 */
function buildFooterTree<T extends Instrument>(
  rows: Row<T>[],
  sampleReadings: () => Readings,
  theme: Theme,
  rowGap: number,
  readText: CellText<T>,
  record: CellRecorder<T> | undefined,
): Footer {
  let current: Readings = sampleReadings();

  const cellView = (cell: Cell<T>, joint: () => boolean): CellView => {
    // One text per width for the current sample: a frame asks for the probe's width, the host's
    // measure and the cell's allocation, and a repeat render of the same sample asks for nothing.
    let sample: Readings | undefined;
    let texts = new Map<number, string>();
    const textAt = (width: number): string => {
      if (sample !== current) {
        sample = current;
        texts = new Map();
      }
      const cached = texts.get(width);
      if (cached !== undefined) return cached;
      const text = readText(cell.holder.current, current, width, theme);
      texts.set(width, text);
      return text;
    };
    // Asked with this render's sample, on every plan and on every measure, and never copied when
    // the tree is built: a registration can swap the holder, a filled cell that took the row's slack
    // must give it back (design 9), and the state in force decides it (design DEC-7).
    const fills = (): boolean => cell.holder.current.fills(current);
    return {
      get fills() {
        return fills();
      },
      contentWidth: () => fills() ? 0 : visibleWidth(textAt(0)),
      render(cellWidth) {
        const lead = joint() ? " " : "";
        const text = textAt(cellWidth);
        const clipped = truncateToWidth(lead + text, cellWidth);
        const pad = Math.max(0, cellWidth - visibleWidth(clipped));
        const before = cell.align === "right" ? pad : cell.align === "center" ? Math.floor(pad / 2) : 0;
        const after = cell.align === "left" ? pad : cell.align === "center" ? pad - Math.floor(pad / 2) : 0;
        record?.(cell.holder, {
          cellWidth, textOffset: before + lead.length, textWidth: Math.max(0, visibleWidth(clipped) - lead.length), text,
        });
        // Only the pad after our own text needs our reset; the host resets between children.
        const trailing = after > 0 ? (leavesStyleOpen(clipped) ? RESET : "") + " ".repeat(after) : "";
        const leading = before > 0 ? " ".repeat(before) : "";
        return [leading + clipped + trailing];
      },
      invalidate() {
        sample = undefined;
        texts = new Map();
      },
    };
  };

  const rowViews = rows.map((row) => {
    // The seats this row was last laid out with. A cell reads this render's joint flag from here,
    // through the closure handed to it below, as it reads the sample from `current`.
    let seats: PlannedCell[] = [];
    const components = row.cells.map((cell, index) => cellView(cell, () => seats[index]?.joint ?? false));
    const stack = new HStack([], { gap: GAP });
    return {
      components,
      stack,
      plan: (width: number): PlannedCell[] => planRow(
        width,
        row.distribution,
        row.cells.map((cell, index) => ({
          align: cell.align,
          fills: components[index]!.fills,
          // Read on demand, so a row that distributes equally never takes the probe.
          get content(): number {
            return components[index]!.contentWidth();
          },
        })),
      ),
      /** Whether the row is already seated as this plan draws it: every field a cell reads. */
      seated(plan: PlannedCell[]): boolean {
        return seats.length === plan.length && plan.every((cell, index) => {
          const held = seats[index]!;
          // The joint is compared as well as the columns: at a row's margin a joint and a text
          // column trade one for one, so a cell reads a new joint flag from an unchanged basis.
          return cell.basis === held.basis && cell.grow === held.grow && cell.joint === held.joint;
        });
      },
      seat(plan: PlannedCell[]): void {
        seats = plan;
        stack.clear();
        for (const [index, component] of components.entries()) {
          const cell = plan[index]!;
          // Every cell may give up columns, so the allocator always reaches the row's width.
          stack.addChild(component, { basis: cell.basis, grow: cell.grow, shrink: 1, minSize: 0 });
        }
      },
    };
  });
  const tree = new VStack(rowViews.map(({ stack }) => stack), { gap: rowGap });

  return {
    render(width) {
      current = sampleReadings();
      // Every render plans its rows, because a cell's content decides its columns and its joint: a
      // row re-seats when the width or any cell's basis, grow or joint differs from its last seat.
      for (const view of rowViews) {
        const plan = view.plan(width);
        if (!view.seated(plan)) view.seat(plan);
      }
      return tree.render(width);
    },
    invalidate() {
      for (const { components } of rowViews) {
        for (const component of components) component.invalidate();
      }
    },
  };
}

/** The footer's own reader: the instrument renders itself against the store's readings (design D4). */
function renderText<T extends Instrument>(
  instrument: T, readings: Readings, width: number, theme: Theme,
): string {
  return instrument.render(readings, width, theme);
}

export function createFooter(
  rows: Row[],
  sampleReadings: () => Readings,
  theme: Theme,
  rowGap: number,
): Footer {
  return buildFooterTree(rows, sampleReadings, theme, rowGap, renderText, undefined);
}

/**
 * One stateless picture of the footer at `width`, built through the footer's own tree and dropped
 * before returning: nothing is cached, nothing is expired, and no instrument is asked for anything
 * but its text (design D4).
 *
 * `shortcut:` the anchor arithmetic below is pi-tui `1.4.0`'s `h-stack.js` two-pass render order,
 * checked against that file. `HStack.render` first renders every child at the row's width (the
 * measure pass), then renders each child again at the width the allocator gave it, skipping a child
 * whose width is `0` entirely. So a cell's first render in one tree render is the measure and its
 * second is its allocation; a cell with one render was given no columns; and the columns advance by
 * each allocation with the stack's gap. Re-check it on every pi-tui bump.
 */
export function renderFooterPicture<T extends Instrument>(
  rows: Row<T>[],
  readings: Readings,
  theme: Theme,
  rowGap: number,
  width: number,
  readText: CellText<T>,
): FooterPicture<T> {
  const calls = new Map<Cell<T>["holder"], CellRender[]>();
  const tree = buildFooterTree(rows, () => readings, theme, rowGap, readText, (holder, one) => {
    const held = calls.get(holder);
    if (held === undefined) calls.set(holder, [one]);
    else held.push(one);
  });
  const lines = tree.render(width);
  tree.invalidate();

  const anchors: TextAnchor<T>[] = [];
  const squeezed = new Set<Cell<T>["holder"]>();
  for (const [index, row] of rows.entries()) {
    const line = index * (1 + rowGap);
    let slotStart = 0;
    for (const cell of row.cells) {
      const held = calls.get(cell.holder) ?? [];
      const allocated = held[1];
      if (allocated === undefined) {
        // The host gave this cell no columns, so its text drew nowhere: the picture says so, and the
        // reference can explain the absence instead of pointing at a column that is not there.
        if ((held[0]?.text ?? "") !== "") squeezed.add(cell.holder);
        continue;
      }
      if (allocated.textWidth > 0) {
        anchors.push({ holder: cell.holder, line, start: slotStart + allocated.textOffset, width: allocated.textWidth });
      }
      slotStart += allocated.cellWidth;
    }
  }
  return { lines, anchors, squeezed };
}
