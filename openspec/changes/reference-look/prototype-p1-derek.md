# Prototype P1 — Rows' picture as the footer's own tree

**Answer: yes on all three gates, and the reopen list holds. Rows' picture can be the footer's own layout — one `createFooter` over `planRow` and pi-tui's `HStack`, a reader parameter that calls `drawn` instead of `render`, and a per-render record of each cell's span. The footer's own bytes do not move, the picture hands the store no instant, spans are the host's own columns at 78, 100 and 140, the three codes the ruling measured are the whole reopen set, and a fresh tree per frame costs no more than the footer's own render.**

Nothing of this ships. Everything below was built in a throwaway copy and the copy is gone; the diff is in the appendix so the design can cite it.

## How the prototype ran

- Base: branch `reference-look` at `7e505a9`, in `/Users/joelleibow/Projects/pi-jefferson`. `git status` there showed only the untracked change directory.
- Copy: `mktemp -d`, then `git clone --quiet --no-hardlinks --branch reference-look . <tmp>/p1`, then `pnpm install --frozen-lockfile` inside the copy (`Packages: +125`, `reused 125`, `downloaded 0`). Its `node_modules` points into its own `.pnpm`.
- Toolchain: node 26.13.1, `@earendil-works/pi-tui` 1.4.0, `@earendil-works/pi-coding-agent` 1.4.0, typescript 7.0.2.
- Baseline before any edit in the copy: `pnpm typecheck` clean, `pnpm test` `tests 1217 / pass 1217 / fail 0`.
- No model call is made by the prototype code or by any command here.
- The copy was removed at the end (`rm -rf`); the project checkout is unchanged at `7e505a9` with only `openspec/changes/reference-look/` untracked.

What was built, in the ruling's terms:

- `createFooter` gained two optional trailing parameters: `readText` (defaulting to the footer's own `render`) and `spans`, a per-render record.
- Each cell's span is the width the host actually rendered it at, keyed on the order `HStack` uses: one measure pass at the row's whole width, then one draw pass at the allocated widths (`h-stack.js`: `entries.map(measure)` completes before `allocated`/`rendered`). No second allocator runs.
- The fixture document, `tests/proto-p1-fixture.ts`, holds left, right and center cells; a `content` row; a spacer and a `$bar`; an instrument whose `style` sets `bg`; two `|underline` pieces; a showing `$timed`; an eleven-instrument row; a row that squeezes one cell to no columns; `rowGap` 1; and the read is driven through both a live store and a released one.

## Result 1 — the existing suite and typecheck, with no expectation edited: **yes**

```
$ pnpm typecheck
$ tsc --noEmit
```

(no further output: clean.)

```
$ pnpm test
✔ W4 the art renders in the codes 256 colours give, and no 24-bit code (2.403666ms)
ℹ tests 1230
ℹ suites 0
ℹ pass 1230
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2531.308917
```

1217 of those are the base's, all passing; 13 are the prototype's own.

```
$ node --test tests/row-renderer.test.ts
ℹ tests 57
ℹ pass 57
ℹ fail 0

$ node --test tests/footer-setup.test.ts
✔ S13a one render schedules one callback at the piece's instant (3.258167ms)
✔ S13b the callback requests the one repaint that hides the piece (0.481042ms)
✔ S13c a render after the piece hid schedules nothing (0.45475ms)
✔ A timed piece over a datum other than the notice (0.500042ms)
✔ A value present when the session starts (0.373583ms)
✔ A pulled value read again unchanged (0.387417ms)
ℹ tests 6
ℹ pass 6
ℹ fail 0
```

No expectation was edited anywhere. Against `7e505a9` the copy shows one changed tracked file and three added test-support files:

```
 .../jefferson/components/row/row-renderer.ts       |  65 +++-
 tests/proto-p1-bench.ts                            | 104 +++++++
 tests/proto-p1-fixture.ts                          | 183 +++++++++++
 tests/proto-p1.test.ts                             | 344 +++++++++++++++++++++
 4 files changed, 694 insertions(+), 2 deletions(-)
```

The footer's own output is byte-for-byte what it was: `P1-1` renders the same document through the plain tree and through a tree given the span record, and `deepEqual`s the lines at 78, 100 and 140, with `readText` left at its default.

## Result 2 — expiries on the picture path: **yes, zero**, and the footer still hands its instant

`P1-2`, verbatim expectation:

```
assert.equal(read.expired.length, afterRead, `the picture handed the store nothing at ${width}`);   // 78, 100, 140
store.rendered();
assert.equal(timer.pending(), 0, "a picture frame commits nothing to arm");
footer.render(RENDERS[1]);
store.rendered();
assert.deepEqual(read.expired.slice(afterRead), [5_000, 5_000, 5_000],
  "the footer's own render hands the piece's instant, once per width it resolves");
assert.equal(timer.pending(), 1, "and its commit arms the one repaint");
```

Three picture frames over a live store whose document holds a showing `$timed` piece add no instant to the read's `expireAt` capture, and the store commits nothing to arm — the piece is showing in the picture at that instant, so with `render` it would have asked for 5 000.

The footer's own render hands **the same instant three times, not once**: the timed cell is resolved at width 0 (the probe the width plan takes), at the row's whole width (the host's measure), and at its allocation. That is pre-existing behaviour and the prototype does not change it: the store keeps the earliest and arms one callback, which is `S13b` passing unchanged.

## Result 3 — spans are the host's own columns: **yes**, at 78, 100 and 140

`P1-3` runs the same five checks at each render:

```
assert.deepEqual(frame.lines, own, "the picture's rows equal the footer's own at the same width");
assert.equal(frame.spans.length, 19, "19 of the 20 cells with a holder: the squeezed one takes none");
for (const span of frame.spans) {
  assert.equal(slice, sliceByColumn(own[span.line] ?? "", span.start, span.width),
    `row ${span.row} at ${span.start}: the footer's own columns`);
  assert.equal(visibleWidth(slice), span.width, "the span is exactly the columns it claims");
  ...
  assert.equal(placements.length, 1, "one span, one placement");
  assert.equal(placements[0]!.row, span.row + 1, "and the placement is in that row");
}
// and per row: each span starts where the one before it ended, and the row is covered to the width.
```

- **Byte equality with the footer.** The picture's every line equals `createFooter(...).render(w)` at 78, 100 and 140, `$timed` piece and all. That is ruling 2 item 3's new test, measured now rather than asserted.
- **Span equals clipped text.** For every span, `sliceByColumn(line, start, width)` equals the same columns of the footer's own render and is exactly `width` visible columns. Nineteen of the fixture's twenty held cells report a span at every width.
- **Zero columns.** The squeezed placement (`note`, 3 columns of content beside a 200-column cell) gets no columns at any of the three renders — pi-tui's shrink is proportional, so the small cell reaches 0 while the large one absorbs the deficit — and reports no span while keeping its holder. The eleventh placement of the eleven-instrument row has no holder and reports no span.
- **Mapping.** Each span's `holder` is `Placement.holder` for exactly one placement, and the placement's 1-based `row` is the span's row + 1.
- **A released store.** The same document read over a disposed store reports 15 spans: the four cells that draw nothing and the squeezed one take no basis. The row's first cell then takes the whole width and draws blanks, and its span slices to `FRAME + " ".repeat(width)`.
- **One hazard for the view.** `sliceByColumn` re-emits codes written *before* the span: the span of the cell after an underlined one carries that neighbour's `\x1b[4m` although its own draw has none (`P1-3`, "a span's slice carries codes written before it"). So the view must draw the band into the line at the span's byte offset, where the earlier cell's codes are behind it; re-slicing the line and wrapping the slice lets the neighbour's open win.

## Result 4 — which bytes end the band or the underline, and whether reopening holds

The inventory, measured on the fixture and identical at 78, 100 and 140:

| span | the codes inside it that end a band or an underline |
|---|---|
| a plain draw (`path`, `timed`) | `["\x1b[0m"]` — the host's frame |
| a format using `\|underline` | `["\x1b[0m", "\x1b[0m", "\x1b[24m"]` — the frame, one more reset, and the attribute's close |
| an instrument whose `style` sets `bg`, placed after it | `["\x1b[0m", "\x1b[0m", "\x1b[24m", "\x1b[0m", "\x1b[49m", "\x1b[0m"]` — the frame, the neighbour's left-open attribute, the resets, and the style's own close |
| a clipped styled draw | `["\x1b[0m", "\x1b[0m"]` — the frame, and the reset `truncateToWidth` writes, with the style's own close clipped away |

So the three codes the ruling measured are the whole set, and a span can hold several of them.

Reopening the band and the underline after each of `\x1b[0m`, `\x1b[24m` and `\x1b[49m` **keeps both across the whole span**, measured per column on the line rather than on a re-slice:

- `P1-4` (bg): from the instrument's own close on, all 94 remaining columns of a 103-column span are the selection band and underlined.
- `P1-4` (underline): from the point both are opened, the underline holds to the span's end.
- `P1-4` (clipped): band and underline hold across every column of the clipped span.
- `P1-4c`: a 256-colour band is `\x1b[48;5;\d+m` and the same reopen survives a `\x1b[0m`.

Two things the council row does not yet say, both measured:

1. **Reopening only after `\x1b[0m` is not enough.** With the regex narrowed to `\x1b[0m` alone — today's table-row rule — the underline test fails: the `\x1b[24m` ends the attribute and the next `\x1b[0m` comes after the span's own text. CR-10's extension is load-bearing, not tidiness. (For the `bg` fixture span the trailing pad's reset happens to follow the `\x1b[49m` immediately, so that span survives; the underline span does not.)
2. **An instrument's own background *open* displaces the band's colour.** The band's colour is in force for the span's first column, then the instrument's `48;2;16;48;80m` covers its own nine columns, and the band returns at its `\x1b[49m` (map: `BxxxxxxxxxBBBB…`). R2 item 8's "underlined on the band" therefore holds in the band's *own* colour only where nothing opens a background after it. Reopening after a background open too, or laying the band differently, is a mechanism the design would have to add — I did not build it, because item 4 asks which bytes *end* the band, not which override it.

## Result 5 — cost: no measurable difference from the footer's own render

`node tests/proto-p1-bench.ts`, 30 warm-up frames and 300 measured frames per row, medians in milliseconds on this machine:

```
### joel's footer shape: file accepted; 6 rows, 12 placements, 12 with a holder, rowGap 0
width 78
  footer, one tree     median 0.180 ms   mean 0.210 ms
  footer, fresh tree   median 0.157 ms   mean 0.187 ms
  picture, fresh tree  median 0.155 ms   mean 0.182 ms
width 140
  footer, one tree     median 0.193 ms   mean 0.221 ms
  footer, fresh tree   median 0.203 ms   mean 0.236 ms
  picture, fresh tree  median 0.212 ms   mean 0.255 ms
width 78: 27 drawn calls for 12 held placements = 2.25 per placement per frame
  cells by call count: 1 call(s) x 1 cell(s), 2 call(s) x 7 cell(s), 3 call(s) x 4 cell(s); widths asked: 0 x 7, 78 x 12, 44 x 1, 27 x 1, 7 x 1, 26 x 3, 22 x 1, 56 x 1
width 140: 27 drawn calls for 12 held placements = 2.25 per placement per frame
  cells by call count: 1 call(s) x 1 cell(s), 2 call(s) x 7 cell(s), 3 call(s) x 4 cell(s); widths asked: 0 x 7, 140 x 12, 106 x 1, 27 x 1, 7 x 1, 47 x 2, 46 x 1, 84 x 1, 56 x 1

### thirty placements: file accepted; 3 rows, 30 placements, 30 with a holder, rowGap 1
width 78
  footer, one tree     median 0.472 ms   mean 0.573 ms
  footer, fresh tree   median 0.460 ms   mean 0.564 ms
  picture, fresh tree  median 0.447 ms   mean 0.558 ms
width 140
  footer, one tree     median 0.584 ms   mean 0.704 ms
  footer, fresh tree   median 0.591 ms   mean 0.720 ms
  picture, fresh tree  median 0.592 ms   mean 0.733 ms
width 78: 90 drawn calls for 30 held placements = 3.00 per placement per frame
  cells by call count: 3 call(s) x 30 cell(s); widths asked: 0 x 30, 78 x 30, 1 x 3, 3 x 3, 4 x 3, 5 x 3, 7 x 3, 8 x 3, 10 x 3, 12 x 3, 13 x 3, 15 x 3
width 140: 90 drawn calls for 30 held placements = 3.00 per placement per frame
  cells by call count: 3 call(s) x 30 cell(s); widths asked: 0 x 30, 140 x 30, 7 x 3, 9 x 3, 10 x 3, 13 x 3, 14 x 3, 15 x 3, 17 x 3, 18 x 6, 19 x 3
```

- **`drawn` calls.** Three per placement per frame at 30 placements: the probe at width 0, the host's measure at the row's whole width, and the allocation — exactly the ruling's "up to three widths". Joel's shape takes 2.25: 27 calls for 12 cells, made up of 7 probes at width 0 (a fill cell's content is never read, so it takes none), 12 measures at the row width, and 8 draws — the four cells the allocator gave no columns are measured and never drawn.
- **Wall time.** The picture's fresh tree per frame sits inside the footer's own spread at both widths and both shapes: at 140 columns and 30 placements, 0.592 ms against 0.584 ms for the footer's long-lived tree (+1.4 %), and at Joel's shape 0.212 ms against 0.193 ms. The fresh tree *alone* costs nothing measurable either: `footer, fresh tree` and `footer, one tree` are within noise of each other.
- **Against a frame.** pi-tui 1.4.0's `TuiBase.MIN_RENDER_INTERVAL_MS` is 16 ms, so the picture's share of a repaint is 1–4 % at thirty placements and about 1 % at Joel's.
- **What is not in these numbers:** drawing the picture in the overlay (the frame's inner width, Rows' body and card), the read, and anything above 140 columns.

## Gaps: what the design must settle, and where the ruling did not survive contact

1. **`Cell.holder` has no `drawn`.** `Cell.holder` is `{ current: Instrument }` (`components/row/row.ts`), while `Placement.holder` is `{ current: DrawnInstrument }` (`configuration.ts:132`) — the same object at runtime, but the reader parameter cannot reach `drawn` without a cast. The prototype narrows with one, commented. The design decides the seam: widen `Cell`'s holder, or type the reader's parameter as the drawn shape.
2. **An `equal` row cannot come from a document.** `configuration.ts` yields `distribution: "content"` for every read row, and `distribution` is a retired document key. The fixture's `equal` row was built by hand from a second read of the same source, so its holders have no placement and the mapping check skips them. The ruling's fixture list asks for one; the document cannot express it.
3. **The span record reads the host's render order.** It is not a second allocator, but it does depend on `HStack` rendering every child at the row width before rendering any at its allocation (pi-tui 1.4.0's `h-stack.js`). A future pi that interleaved the two passes would make the record silently wrong. The design should either state that dependency or have the cell report its own allocated width instead of being observed.
4. **An instrument's own background open beats the band's colour** (result 4, second finding). Not covered by the ruling's reopen list, and not built.
5. **`blank`'s default format is the placeholder text,** so the eleven-instrument row draws lorem ipsum in ten columns. Fine for the ceiling case, but the design's picture of an unplaceable row will not look blank.
6. **A zero-column cell needs a size disparity,** not merely a narrow render: pi-tui's shrink is proportional, so only a small cell beside a very large one reaches 0 (the fixture's 3-column `note` beside a 200-column cell, at all three widths).
7. **Joel's own file reads only through pi's real `Theme`.** `tests/fake-theme.ts`'s token set is a handful, and his formats name live theme tokens — `|syntaxFunction`, `|mdCode`, `|mdQuoteBorder`, `|bashMode` — so the read is rejected through the fake theme (`"path"'s format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|syntaxFunction"`). The bench reads it through `themeFor("truecolor")`. His file also names `$taiknr.*`, so the bench registers a three-variable stand-in for that extension; nothing of Jefferson's reads it. His shape is 6 rows and **12** placements, not about ten.
8. **`sliceByColumn` re-emits earlier cells' codes** inside a span (result 3's last finding), so the band must be drawn into the line at the span's byte offset. This is a constraint on the view, not on the tree.
9. **Two new exports from `components/row/row-renderer.ts`** (`CellText`, `CellSpan`) and two optional parameters on `createFooter`. Whether the record is a parameter or a returned handle is the design's call; the prototype took the parameter because the ruling words it that way.

No documentation this prototype makes false: it ships nothing, and `tasks.md` for this change does not exist yet.

## Not verified

- No real terminal: no light theme, no 256-colour *render* of the picture (only the code shape of a 256-colour band), no laptop width, no short terminal.
- The picture was measured as a tree alone, never inside the overlay with Rows' labels, edges, pointer and card around it.
- Nothing above 30 placements or above 140 columns.
- Timing is one machine (macOS, node 26.13.1), microsecond scale, 300 frames per row; the medians move by a few hundredths of a millisecond between runs and the ranking between the three patterns does not.
- I read `h-stack.js`, `stack.js`, `v-stack.js` and `utils.js` in pi-tui 1.4.0 for the allocation order and `sliceWithWidth`'s re-emission; I did not check any other version.

## Appendix — the prototype's diff against `7e505a9`

Taken in the copy with `git add -A && git diff --cached 7e505a9`. Only `row-renderer.ts` is production code; the three other files are the prototype's fixture, tests and bench, kept whole so the design and Implement can read the mechanism and the checks.

```diff
diff --git a/extensions/jefferson/components/row/row-renderer.ts b/extensions/jefferson/components/row/row-renderer.ts
index cfbe897..89801e7 100644
--- a/extensions/jefferson/components/row/row-renderer.ts
+++ b/extensions/jefferson/components/row/row-renderer.ts
@@ -18,12 +18,38 @@ function leavesStyleOpen(text: string): boolean {
   return text.includes("\x1b") && !text.endsWith(RESET);
 }
 
+/**
+ * How a cell reads its text. The footer passes nothing and gets `render`, which hands the store the
+ * instants its showing pieces hide at; the reference's picture passes `drawn`, which drops them
+ * (prototype P1; design D4).
+ */
+export type CellText = (cell: Cell, readings: Readings, width: number, theme: Theme) => string;
+
+/** The footer's own reader: the cell's instrument rendered for this frame's sample. */
+const renderedText: CellText = (cell, readings, width, renderTheme) => cell.holder.current.render(readings, width, renderTheme);
+
+/** Where one cell's clipped text sits in its row's line, as the host allocated it. */
+export interface CellSpan {
+  /** The holder its placement shares, which is how a span is told from its neighbours. */
+  readonly holder: Cell["holder"];
+  /** The row's 0-based index in the footer. */
+  readonly row: number;
+  /** The line that row is drawn on in this render's list, the gaps between rows counted. */
+  readonly line: number;
+  /** The column the cell's allocated slot starts at. */
+  readonly start: number;
+  /** The columns the host gave the cell; never 0, because a cell given none reports no span. */
+  readonly width: number;
+}
+
 /** A cell component, plus what the row needs to know about it before it renders. */
 interface CellView extends Component {
   /** Whether the cell fills the columns its row leaves. */
   readonly fills: boolean;
   /** The columns its text needs, measured at width 0 and unpadded: its probe. */
   contentWidth(): number;
+  /** The widths this cell was rendered at this frame, in call order: the tree's own allocation. */
+  readonly widths: number[];
 }
 
 export function createFooter(
@@ -31,6 +57,9 @@ export function createFooter(
   sampleReadings: () => Readings,
   theme: Theme,
   rowGap: number,
+  readText: CellText = renderedText,
+  /** Where each render leaves every cell's span, appended in row and cell order; absent, nothing is recorded. */
+  spans?: CellSpan[],
 ): Footer {
   let current: Readings = sampleReadings();
 
@@ -39,6 +68,7 @@ export function createFooter(
     // measure and the cell's allocation, and a repeat render of the same sample asks for nothing.
     let sample: Readings | undefined;
     let texts = new Map<number, string>();
+    const widths: number[] = [];
     const textAt = (width: number): string => {
       if (sample !== current) {
         sample = current;
@@ -46,7 +76,7 @@ export function createFooter(
       }
       const cached = texts.get(width);
       if (cached !== undefined) return cached;
-      const text = cell.holder.current.render(current, width, theme);
+      const text = readText(cell, current, width, theme);
       texts.set(width, text);
       return text;
     };
@@ -59,7 +89,12 @@ export function createFooter(
         return fills();
       },
       contentWidth: () => fills() ? 0 : visibleWidth(textAt(0)),
+      widths,
       render(cellWidth) {
+        // The host renders a row's cells twice: once at the row's whole width to measure them, then
+        // once at the columns it allocated. The second width is the cell's span (pi-tui 1.4.0's
+        // `h-stack.js`, whose `x` advances by each allocated width and the gap between).
+        widths.push(cellWidth);
         const lead = joint() ? " " : "";
         const clipped = truncateToWidth(lead + textAt(cellWidth), cellWidth);
         const pad = Math.max(0, cellWidth - visibleWidth(clipped));
@@ -84,6 +119,7 @@ export function createFooter(
     const components = row.cells.map((cell, index) => cellView(cell, () => seats[index]?.joint ?? false));
     const stack = new HStack([], { gap: GAP });
     return {
+      cells: row.cells,
       components,
       stack,
       plan: (width: number): PlannedCell[] => planRow(
@@ -120,6 +156,28 @@ export function createFooter(
   });
   const tree = new VStack(rowViews.map(({ stack }) => stack), { gap: rowGap });
 
+  /**
+   * Append this render's spans, in row and cell order, reading the widths the host actually asked
+   * for: the first call is the measure at the row's width and the second is the allocation, so a
+   * cell the host gave no columns made one call. No second allocator runs here.
+   */
+  const record = (into: CellSpan[], lineCount: number): void => {
+    into.length = 0;
+    // A frame's lines include the gaps between rows, so a row's own line is counted, not assumed.
+    let line = 0;
+    for (const [index, view] of rowViews.entries()) {
+      let start = 0;
+      for (const [cellIndex, component] of view.components.entries()) {
+        const allocated = component.widths.length < 2 ? 0 : component.widths[1]!;
+        if (allocated > 0 && line < lineCount) {
+          into.push({ holder: view.cells[cellIndex]!.holder, row: index, line, start, width: allocated });
+        }
+        start += allocated + GAP;
+      }
+      line += 1 + rowGap;
+    }
+  };
+
   return {
     render(width) {
       current = sampleReadings();
@@ -128,8 +186,11 @@ export function createFooter(
       for (const view of rowViews) {
         const plan = view.plan(width);
         if (!view.seated(plan)) view.seat(plan);
+        for (const component of view.components) component.widths.length = 0;
       }
-      return tree.render(width);
+      const lines = tree.render(width);
+      if (spans !== undefined) record(spans, lines.length);
+      return lines;
     },
     invalidate() {
       for (const { components } of rowViews) {
diff --git a/tests/proto-p1-bench.ts b/tests/proto-p1-bench.ts
new file mode 100644
index 0000000..e11e603
--- /dev/null
+++ b/tests/proto-p1-bench.ts
@@ -0,0 +1,104 @@
+/**
+ * Prototype P1's cost measurement (reference-look, `michael-council-rulings.md`, result 5): `drawn`
+ * calls per placement per frame, and the wall time a frame takes for the footer's own pattern, for
+ * the picture's (a fresh tree each frame), and for a footer tree rebuilt each frame, over Joel's own
+ * footer shape and over thirty placements. Not a `*.test.ts`: `node --test` never runs it.
+ *
+ * Run: `node tests/proto-p1-bench.ts`
+ */
+import { createFooter, type CellSpan } from "../extensions/jefferson/components/row/row-renderer.ts";
+import type { Cell } from "../extensions/jefferson/components/row/row.ts";
+import type { DrawnInstrument } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
+import type { Configuration } from "../extensions/jefferson/configuration.ts";
+import type { Readings } from "../extensions/jefferson/data/session-data-store.ts";
+import { fakeTheme } from "./fake-theme.ts";
+import { joelRead, fixtureRead, fixtureStore, THIRTY, type FixtureRead } from "./proto-p1-fixture.ts";
+
+const WIDTHS = [78, 140] as const;
+const WARMUP = 30;
+const FRAMES = 300;
+
+const theme = fakeTheme();
+
+/** The reference's reader, counting the draws it asks for, per cell and in total. */
+function countingReader(): {
+  text: (cell: Cell, r: Readings, w: number, t: typeof theme) => string;
+  calls: number[];
+  perCell: Map<Cell, number>;
+} {
+  const calls: number[] = [];
+  const perCell = new Map<Cell, number>();
+  return {
+    calls,
+    perCell,
+    text: (cell, readings, width, renderTheme) => {
+      calls.push(width);
+      perCell.set(cell, (perCell.get(cell) ?? 0) + 1);
+      return (cell.holder.current as DrawnInstrument).drawn(readings, width, renderTheme).text;
+    },
+  };
+}
+
+/** The median and the mean of one measured run, in milliseconds, at the wider of the two widths. */
+function measure(frame: (width: number) => string[], width: number): { median: number; mean: number } {
+  for (let i = 0; i < WARMUP; i++) frame(width);
+  const times: number[] = [];
+  for (let i = 0; i < FRAMES; i++) {
+    const started = process.hrtime.bigint();
+    frame(width);
+    times.push(Number(process.hrtime.bigint() - started) / 1e6);
+  }
+  times.sort((a, b) => a - b);
+  return { median: times[Math.floor(times.length / 2)]!, mean: times.reduce((a, b) => a + b, 0) / times.length };
+}
+
+function report(name: string, read: FixtureRead, sample: () => Readings): void {
+  const { configuration } = read;
+  const theme = read.theme;
+  const state = configuration.file.kind;
+  const held = configuration.placements.filter(one => one.holder !== undefined).length;
+  console.log(`\n### ${name}: file ${state}; ${configuration.rows.length} rows, `
+    + `${configuration.placements.length} placements, ${held} with a holder, rowGap ${configuration.rowGap}`);
+
+  for (const width of WIDTHS) {
+    const footer = createFooter(configuration.rows, sample, theme, configuration.rowGap);
+    const pictureFrame = (w: number): string[] => {
+      const spans: CellSpan[] = [];
+      return createFooter(configuration.rows, sample, theme, configuration.rowGap,
+        (cell, readings, cellWidth, renderTheme) =>
+          (cell.holder.current as DrawnInstrument).drawn(readings, cellWidth, renderTheme).text,
+        spans).render(w);
+    };
+    const footerFresh = (w: number): string[] =>
+      createFooter(configuration.rows, sample, theme, configuration.rowGap).render(w);
+    console.log(`width ${width}`);
+    for (const [label, frame] of [
+      ["footer, one tree", (w: number) => footer.render(w)],
+      ["footer, fresh tree", footerFresh],
+      ["picture, fresh tree", pictureFrame],
+    ] as const) {
+      const { median, mean } = measure(frame, width);
+      console.log(`  ${label.padEnd(20)} median ${median.toFixed(3)} ms   mean ${mean.toFixed(3)} ms`);
+    }
+  }
+
+  for (const width of WIDTHS) {
+    const reader = countingReader();
+    createFooter(configuration.rows, sample, theme, configuration.rowGap, reader.text, []).render(width);
+    const widths = new Map<number, number>();
+    for (const asked of reader.calls) widths.set(asked, (widths.get(asked) ?? 0) + 1);
+    const byCell = new Map<number, number>();
+    for (const count of reader.perCell.values()) byCell.set(count, (byCell.get(count) ?? 0) + 1);
+    console.log(`width ${width}: ${reader.calls.length} drawn calls for ${held} held placements = `
+      + `${(reader.calls.length / Math.max(1, held)).toFixed(2)} per placement per frame`);
+    console.log(`  cells by call count: ${[...byCell.entries()].sort((a, b) => a[0] - b[0])
+      .map(([count, cells]) => `${count} call(s) x ${cells} cell(s)`).join(", ")}; `
+      + `widths asked: ${[...widths.entries()].map(([asked, count]) => `${asked} x ${count}`).join(", ")}`);
+  }
+}
+
+const joelStore = fixtureStore();
+report("joel's footer shape", joelRead(joelStore.store), () => joelStore.store.sample());
+
+const thirtyStore = fixtureStore();
+report("thirty placements", fixtureRead(THIRTY, thirtyStore.store, { theme }), () => thirtyStore.store.sample());
diff --git a/tests/proto-p1-fixture.ts b/tests/proto-p1-fixture.ts
new file mode 100644
index 0000000..9b4ce6d
--- /dev/null
+++ b/tests/proto-p1-fixture.ts
@@ -0,0 +1,183 @@
+/**
+ * Prototype P1's fixture: one document holding every shape the ruling lists, a store over an
+ * injected clock, and the three footers over that one document — the footer's own, the reference's
+ * picture, and a fresh picture tree per frame for the cost measurement. Not a `*.test.ts`, so
+ * `node --test` never runs it.
+ */
+import { mkdtempSync, writeFileSync } from "node:fs";
+import { homedir, tmpdir } from "node:os";
+import { join } from "node:path";
+
+import type { Theme } from "@earendil-works/pi-coding-agent";
+
+import { readConfiguration, type Configuration } from "../extensions/jefferson/configuration.ts";
+import type { Registry } from "../extensions/jefferson/registration.ts";
+import type { CellSpan, Footer } from "../extensions/jefferson/components/row/row-renderer.ts";
+import { createFooter } from "../extensions/jefferson/components/row/row-renderer.ts";
+import type { Cell, Row } from "../extensions/jefferson/components/row/row.ts";
+import type { DrawnInstrument } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
+import type { InternalVariable } from "../extensions/jefferson/components/variables/variable.ts";
+import {
+  createSessionDataStore, type Readings, type SessionDataStore,
+} from "../extensions/jefferson/data/session-data-store.ts";
+import { clock } from "./clock.ts";
+import { configurationSource } from "./configuration-source.ts";
+import { fakeTheme, themeFor } from "./fake-theme.ts";
+
+/** A long literal no instrument names a variable for, so the row it sits in must shrink. */
+const LONG = "x".repeat(200);
+
+/**
+ * The ruling's fixture document: left, right and center cells; a spacer and a `$bar`; a format using
+ * `|underline`; an instrument whose `style` sets `bg`; a showing `$timed` piece; an eleven-instrument
+ * row; a row that squeezes one of its two cells to no columns at the narrow render; and `rowGap` 1.
+ */
+export const FIXTURE_DOCUMENT = {
+  rowGap: 1,
+  instruments: {
+    under: { label: "", format: "$model|underline $provider|underline" },
+    banded: { label: "", format: "$provider", style: { bg: "#103050" } },
+    timed: { label: "", format: "$timed(model, 5)" },
+    gauge: { label: "", format: "$bar(contextPercent) $contextPercent" },
+    note: { label: "", format: "ok" },
+    wide: { label: "", format: LONG, style: { bg: "#103050" } },
+  },
+  rows: [
+    [{ instrument: "path" }, { instrument: "model", align: "right" }, { instrument: "thinking", align: "center" }],
+    [{ instrument: "spacer" }, { instrument: "gauge", align: "right" }],
+    [{ instrument: "timed" }, { instrument: "under" }, { instrument: "banded" }],
+    Array.from({ length: 11 }, () => ({ instrument: "blank" })),
+    [{ instrument: "note" }, { instrument: "wide" }],
+  ],
+};
+
+/** The store a fixture installs, over the clock the test moves. */
+export interface FixtureStore {
+  readonly store: SessionDataStore;
+  readonly timer: ReturnType<typeof clock>;
+  readonly repaints: () => number;
+}
+
+export function fixtureStore(options: { contextUsage?: Readings["contextUsage"]; released?: boolean } = {}): FixtureStore {
+  const timer = clock();
+  let repaints = 0;
+  const store = createSessionDataStore({
+    seed: {
+      provider: "anthropic", model: "claude-opus-4", thinkingLevel: "high",
+      cwd: "/Users/joel/Projects/pi-jefferson", home: "/Users/joel", sessionName: "p1",
+    },
+    requestRender: () => void repaints++,
+    readUsage: () => ({
+      contextUsage: options.contextUsage ?? { tokens: 86_400, percent: 43.2, contextWindow: 200_000 },
+      sessionId: "session-1", leafId: null,
+    }),
+    readEntries: () => [],
+    readBranch: () => [],
+    now: timer.now,
+    schedule: timer.schedule,
+    cacheReadRate: () => 0,
+  });
+  if (options.released === true) store.dispose();
+  return { store, timer, repaints: () => repaints };
+}
+
+/** Every instant the read and the store were handed, in order, and the instant count after the read. */
+export interface FixtureRead {
+  readonly configuration: Configuration;
+  /** The theme the read parsed its formats through, and the one its trees must draw with. */
+  readonly theme: Theme;
+  readonly expired: number[];
+  readonly afterRead: number;
+}
+
+/** One file-backed read of a document, through the suite's own source, handing instants to the store. */
+export function fixtureRead(document: unknown, store: SessionDataStore, options: {
+  theme?: Theme;
+  /** A path read in place instead of `document` written into a fresh directory: Joel's own file. */
+  agentPath?: string;
+  /** What registers before the read, as an extension's own payload does. */
+  before?: (registry: Registry) => void;
+} = {}): FixtureRead {
+  const dir = mkdtempSync(join(tmpdir(), "jefferson-p1-"));
+  const agentPath = options.agentPath ?? join(dir, "pi-jefferson.json");
+  if (options.agentPath === undefined) writeFileSync(agentPath, JSON.stringify(document));
+  const bundle = configurationSource({
+    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false,
+    theme: options.theme ?? fakeTheme(),
+  });
+  options.before?.(bundle.registry);
+  const configuration = readConfiguration({
+    ...bundle.source,
+    expireAt: instant => {
+      bundle.expired.push(instant);
+      store.expireAt(instant);
+    },
+  });
+  return { configuration, theme: options.theme ?? fakeTheme(), expired: bundle.expired, afterRead: bundle.expired.length };
+}
+
+/** The reference's reader: the cell's instrument drawn, which hands the store no instant. */
+export const drawnText = (cell: Cell, readings: Readings, width: number, theme: Theme): string =>
+  // The cell's holder is the placement's holder, which the reference reads as a drawn instrument.
+  // `Cell` types it as `Instrument`, so the prototype narrows it here; the design decides the seam.
+  (cell.holder.current as DrawnInstrument).drawn(readings, width, theme).text;
+
+/** What one frame of a footer asks for: its lines, the spans it recorded, and the reader it used. */
+export interface Frame {
+  readonly lines: string[];
+  readonly spans: CellSpan[];
+}
+
+export function picture(
+  rows: Row[], sample: () => Readings, theme: Theme, rowGap: number, fresh = false,
+): { footer: Footer; spans: CellSpan[]; frame: (width: number) => Frame } {
+  const spans: CellSpan[] = [];
+  let footer = createFooter(rows, sample, theme, rowGap, drawnText, spans);
+  return {
+    spans,
+    footer,
+    // `fresh` is the Rows mechanism: a tree built for this frame and dropped when it ends (ruling 2,
+    // part 4). Otherwise the one tree is reused, as the footer's own install reuses it.
+    frame(width: number): Frame {
+      if (fresh) footer = createFooter(rows, sample, theme, rowGap, drawnText, spans);
+      const lines = footer.render(width);
+      return { lines, spans: [...spans] };
+    },
+  };
+}
+
+/** Joel's own footer shape: his file, read in place and never written to. */
+export const JOEL_PATH = join(homedir(), ".pi/agent/pi-jefferson.json");
+
+export function joelRead(store: SessionDataStore, options: { theme?: Theme } = {}): FixtureRead {
+  return fixtureRead(undefined, store, {
+    // His file names the live theme's own foreground colours, so it reads through pi's real `Theme`
+    // and not the fake one, whose token set is a handful.
+    theme: themeFor("truecolor"),
+    ...options,
+    agentPath: JOEL_PATH,
+    // His file names `$taiknr.*`; the extension is not installed here, so its declaration set is
+    // stood in for and nothing else of the document is touched.
+    before: registry => registry.accept("taiknr", taiknrVariables, []),
+  });
+}
+
+/** Thirty placements in one footer: three rows of the default row's ten cells. */
+export const THIRTY: unknown = {
+  rowGap: 1,
+  rows: Array.from({ length: 3 }, () =>
+    Array.from({ length: 10 }, () => ({ instrument: "model" }))),
+};
+
+/**
+ * The `taiknr` extension's variables as that extension declares them, stood in for here: Joel's own
+ * file reads those names, and the extension is not installed in this copy. Nothing of Jefferson's
+ * reads them.
+ */
+export const taiknrVariables: Readonly<Record<string, InternalVariable>> = Object.fromEntries(
+  ["recallRunning", "tokensHeldBackTurn", "pendingArchive"].map(name => [name, {
+    text: () => "1",
+    isBoolean: () => false,
+    booleanValue: () => true,
+  }]),
+);
diff --git a/tests/proto-p1.test.ts b/tests/proto-p1.test.ts
new file mode 100644
index 0000000..b9cf7b0
--- /dev/null
+++ b/tests/proto-p1.test.ts
@@ -0,0 +1,344 @@
+/**
+ * Prototype P1 (reference-look, `michael-council-rulings.md`, the ruling whose `ruling` is
+ * "prototype"): the footer's own tree over a `drawn` reader reports each placement's span, hands the
+ * store no instant, and agrees with the footer's own render byte for byte. Each test names the
+ * ruling's result it answers, and the fixture is `tests/proto-p1-fixture.ts`.
+ */
+import assert from "node:assert/strict";
+import { test } from "node:test";
+
+import type { Theme } from "@earendil-works/pi-coding-agent";
+import {
+  backgroundAnsi, parseColor, sliceByColumn, stripTerminalSequences, visibleWidth,
+} from "@earendil-works/pi-tui";
+
+import { createFooter, type CellSpan } from "../extensions/jefferson/components/row/row-renderer.ts";
+import type { Cell } from "../extensions/jefferson/components/row/row.ts";
+import type { DrawnInstrument } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
+import { fakeTheme } from "./fake-theme.ts";
+import { FIXTURE_DOCUMENT, fixtureRead, fixtureStore, picture } from "./proto-p1-fixture.ts";
+
+/** The framing the host wraps around each child it composes: a style reset and a hyperlink reset. */
+const FRAME = "\x1b[0m\x1b]8;;\x07";
+
+/** The selection band's colour, the mock's `selBg`, drawn on the theme's own styling primitive (T1). */
+const SELECTION = "#2b1f42";
+
+/** The three renders the ruling names. */
+const RENDERS = [78, 100, 140] as const;
+
+/** One fixture read and the two trees over it: the footer's own, and the reference's picture. */
+function fixture(released = false) {
+  const theme = fakeTheme();
+  const { store, timer, repaints } = fixtureStore({ released });
+  const read = fixtureRead(FIXTURE_DOCUMENT, store, { theme });
+  const sample = () => store.sample();
+  return {
+    theme,
+    store,
+    timer,
+    repaints,
+    read,
+    sample,
+    picture: picture(read.configuration.rows, sample, theme, read.configuration.rowGap),
+    footer: createFooter(read.configuration.rows, sample, theme, read.configuration.rowGap),
+  };
+}
+
+type Trees = ReturnType<typeof fixture>;
+
+/** The cell a span belongs to, found by the holder the placement and its cell share. */
+function cellOf(read: Trees["read"], span: CellSpan): Cell {
+  const cell = read.configuration.rows[span.row]!.cells.find(one => one.holder === span.holder);
+  assert.ok(cell !== undefined, `row ${span.row} has a cell holding the span's holder`);
+  return cell;
+}
+
+/** The span a placement draws in, by the holder the two share: result 3's mapping. */
+function spanOf(frame: { spans: CellSpan[] }, trees: Trees, written: string): CellSpan {
+  const placement = trees.read.configuration.placements.find(one => one.written === written)!;
+  const span = frame.spans.find(one => one.holder === placement.holder);
+  assert.ok(span !== undefined, `the ${written} placement has a span`);
+  return span;
+}
+
+// ── Result 1: the footer's own bytes are what they were ─────────────────────────────────────────
+
+test("P1-1 the footer's own render is unchanged by the reader parameter and the span record", () => {
+  const { read, sample } = fixture();
+  const plain = createFooter(read.configuration.rows, sample, fakeTheme(), read.configuration.rowGap);
+  const spans: CellSpan[] = [];
+  const recorded = createFooter(read.configuration.rows, sample, fakeTheme(), read.configuration.rowGap, undefined, spans);
+  for (const width of RENDERS) {
+    assert.deepEqual(recorded.render(width), plain.render(width), `the same lines at ${width}`);
+    assert.ok(spans.length > 0, "and the record was filled");
+  }
+});
+
+// ── Result 2: the picture hands the store no instant; the footer still does ─────────────────────
+
+test("P1-2 the picture hands the store no instant, and the footer's own render still does", () => {
+  const { read, store, timer, picture: pic, footer } = fixture();
+  const afterRead = read.expired.length;
+  for (const width of RENDERS) {
+    pic.frame(width);
+    assert.equal(read.expired.length, afterRead, `the picture handed the store nothing at ${width}`);
+  }
+  // The store's one repaint is armed by a footer render's commit, so the picture must arm none: the
+  // timed piece is showing in the picture at this instant and would ask for 5 000 without `drawn`.
+  store.rendered();
+  assert.equal(timer.pending(), 0, "a picture frame commits nothing to arm");
+
+  footer.render(RENDERS[1]);
+  store.rendered();
+  // One instant per width the timed cell is resolved at: the probe at 0, the host's measure, and the
+  // cell's allocation. The same instant three times is one arm, because `expireAt` keeps the earliest.
+  assert.deepEqual(read.expired.slice(afterRead), [5_000, 5_000, 5_000],
+    "the footer's own render hands the piece's instant, once per width it resolves");
+  assert.equal(timer.pending(), 1, "and its commit arms the one repaint");
+});
+
+test("P1-2b the picture shows the timed piece's text, so both readers agree on the value", () => {
+  const trees = fixture();
+  const frame = trees.picture.frame(RENDERS[1]);
+  const span = spanOf(frame, trees, "timed");
+  const drawn = (cellOf(trees.read, span).holder.current as DrawnInstrument)
+    .drawn(trees.sample(), span.width, trees.theme).text;
+  const slice = sliceByColumn(frame.lines[span.line] ?? "", span.start, span.width);
+  assert.equal(visibleWidth(slice), span.width, "the span is the piece's own width");
+  assert.equal(stripTerminalSequences(slice).trim(), drawn, "and holds the very text the footer draws");
+});
+
+// ── Result 3: spans are the host's own columns, and they map to placements ──────────────────────
+
+for (const width of RENDERS) {
+  test(`P1-3 at ${width} every span is the placement's own columns in the footer's render`, () => {
+    const { read, picture: pic, footer } = fixture();
+    const frame = pic.frame(width);
+    const own = footer.render(width);
+    assert.deepEqual(frame.lines, own, "the picture's rows equal the footer's own at the same width");
+    assert.equal(frame.spans.length, 19, "19 of the 20 cells with a holder: the squeezed one takes none");
+
+    for (const span of frame.spans) {
+      const slice = sliceByColumn(frame.lines[span.line] ?? "", span.start, span.width);
+      assert.equal(slice, sliceByColumn(own[span.line] ?? "", span.start, span.width),
+        `row ${span.row} at ${span.start}: the footer's own columns`);
+      assert.equal(visibleWidth(slice), span.width, "the span is exactly the columns it claims");
+      assert.ok(slice.includes(FRAME), "the host's frame is in the slice");
+      const placements = read.configuration.placements.filter(one => one.holder === span.holder);
+      assert.equal(placements.length, 1, "one span, one placement");
+      assert.equal(placements[0]!.row, span.row + 1, "and the placement is in that row");
+    }
+    // The spans tile their row: each starts where the one before it ended.
+    for (const row of read.configuration.rows.keys()) {
+      let at = 0;
+      for (const span of frame.spans.filter(one => one.row === row)) {
+        assert.equal(span.start, at, `row ${row}: the span at ${span.start} follows its neighbour`);
+        at += span.width;
+      }
+      assert.equal(at, width, `row ${row} is covered to the render's width`);
+    }
+  });
+}
+
+test("P1-3 a span's slice carries codes written before it, so the band goes into the line", () => {
+  const trees = fixture();
+  const frame = trees.picture.frame(RENDERS[1]);
+  const span = spanOf(frame, trees, "banded");
+  const slice = sliceByColumn(frame.lines[span.line] ?? "", span.start, span.width);
+  const own = (cellOf(trees.read, span).holder.current as DrawnInstrument)
+    .drawn(trees.sample(), span.width, trees.theme).text;
+  assert.ok(!own.includes("\x1b[4m"), "the cell's own draw carries no underline");
+  assert.ok(slice.includes("\x1b[4m"), "yet the slice carries the cell before it, which left one open");
+  // So a span is drawn into the line at its byte offset, where the earlier cell's codes are behind it:
+  // re-slicing and wrapping would let the neighbour's open win over the band.
+});
+
+test("P1-3 a cell the host gives no columns reports no span, and keeps its holder", () => {
+  const trees = fixture();
+  for (const width of RENDERS) {
+    const frame = trees.picture.frame(width);
+    const note = trees.read.configuration.placements.find(one => one.written === "note")!;
+    assert.ok(note.holder !== undefined, "the squeezed placement has a holder");
+    assert.equal(frame.spans.filter(one => one.holder === note.holder).length, 0,
+      `at ${width} the squeezed cell reports no span`);
+    const past = trees.read.configuration.placements.find(one => one.written === "blank" && one.position === 11)!;
+    assert.equal(past.holder, undefined, "the eleventh placement has no holder");
+    assert.equal(frame.spans.filter(one => one.holder === undefined).length, 0, "and no span");
+  }
+});
+
+test("P1-3 a released store reports spans only for the cells that keep columns", () => {
+  const trees = fixture(true);
+  const frame = trees.picture.frame(RENDERS[2]);
+  assert.equal(frame.spans.length, 15, "15 spans: a cell that draws nothing takes no basis");
+  const without = trees.read.configuration.placements
+    .filter(one => one.holder !== undefined && !frame.spans.some(span => span.holder === one.holder))
+    .map(one => one.written);
+  assert.deepEqual(without, ["model", "thinking", "under", "banded", "note"],
+    "exactly the empty draws and the squeezed cell");
+  // With no sample the row's first cell takes the whole width and draws nothing, so its span is blank.
+  const first = spanOf(frame, trees, "timed");
+  assert.equal(sliceByColumn(frame.lines[first.line] ?? "", first.start, first.width),
+    FRAME + " ".repeat(first.width), "a cell with no sample and all the columns draws blanks");
+});
+
+// ── Result 4: which bytes end the band or the underline, and whether reopening holds ────────────
+
+/** One SGR code. */
+const SGR = /\x1b\[([0-9;]*)m/g;
+
+/** Every escape code the host writes, the hyperlink reset included: what occupies no column. */
+const ANY_CODE = /\x1b\[[0-9;]*m|\x1b\][^\x07]*\x07/g;
+
+/** The code a state carries, as the terminal applies it: the band's own code, and the underline. */
+interface State {
+  readonly band: string | undefined;
+  readonly underline: boolean;
+}
+
+/** The band and underline in force at each visible column of `text`, read from its own codes. */
+function stateAcross(text: string): State[] {
+  const states: State[] = [];
+  let band: string | undefined;
+  let underline = false;
+  let i = 0;
+  while (i < text.length) {
+    // Every escape takes no column, the hyperlink reset included; only an SGR changes the state.
+    ANY_CODE.lastIndex = i;
+    const code = ANY_CODE.exec(text);
+    if (code !== null && code.index === i) {
+      if (code[0].endsWith("m")) {
+        const listed = code[0].slice(2, -1);
+        const params = listed === "" ? ["0"] : listed.split(";");
+        if (params.includes("0")) { band = undefined; underline = false; }
+        if (params.includes("49")) band = undefined;
+        if (params.includes("24")) underline = false;
+        if (params[0] === "48") band = code[0];
+        if (params.includes("4")) underline = true;
+      }
+      i = ANY_CODE.lastIndex;
+      continue;
+    }
+    states.push({ band, underline });
+    i += 1;
+  }
+  return states;
+}
+
+/** Every code in `text` that ends the band or the underline. */
+function enders(text: string): string[] {
+  SGR.lastIndex = 0;
+  return [...text.matchAll(SGR)]
+    .map(match => ({ code: match[0], params: match[1] === "" ? ["0"] : match[1]!.split(";") }))
+    .filter(one => one.params.includes("0") || one.params.includes("49") || one.params.includes("24"))
+    .map(one => one.code);
+}
+
+/** The theme's own opens for the band and the underline, in the order it writes them. */
+function bandOpen(theme: Theme): string {
+  const styled = theme.style("|", { bg: parseColor(SELECTION), underline: true });
+  return styled.slice(0, styled.indexOf("|"));
+}
+
+/** The codes the reopen follows: every one that can end either (council ruling: "Band and underline reopen"). */
+const ENDER = /\x1b\[(?:0|24|49)m/g;
+
+/** The line as the view draws it picked: the band and underline over the span, reopened inside it. */
+function pick(line: string, span: CellSpan, theme: Theme): string {
+  const at = byteIndex(line, span.start);
+  const end = at + byteLength(line, at, span.width);
+  const open = bandOpen(theme);
+  const spanText = line.slice(at, end).replaceAll(ENDER, code => code + open);
+  return line.slice(0, at) + open + spanText + line.slice(end);
+}
+
+/** The byte a visible column starts at, and how many bytes that many columns take. */
+function byteIndex(line: string, column: number): number {
+  ANY_CODE.lastIndex = 0;
+  let at = 0;
+  let seen = 0;
+  while (at < line.length && seen < column) {
+    ANY_CODE.lastIndex = at;
+    const code = ANY_CODE.exec(line);
+    if (code !== null && code.index === at) { at = ANY_CODE.lastIndex; continue; }
+    seen += 1;
+    at += 1;
+  }
+  return at;
+}
+
+function byteLength(line: string, at: number, column: number): number {
+  ANY_CODE.lastIndex = 0;
+  let length = 0;
+  let seen = 0;
+  while (at + length < line.length && seen < column) {
+    ANY_CODE.lastIndex = at + length;
+    const code = ANY_CODE.exec(line);
+    if (code !== null && code.index === at + length) { length = ANY_CODE.lastIndex - at; continue; }
+    seen += 1;
+    length += 1;
+  }
+  return length;
+}
+
+/** The band and underline at each column of a picked span, read over the line the terminal draws. */
+function picked(trees: Trees, written: string, width: number): { enders: string[]; states: State[] } {
+  const frame = trees.picture.frame(width);
+  const span = spanOf(frame, trees, written);
+  const line = frame.lines[span.line] ?? "";
+  const drawn = pick(line, span, trees.theme);
+  return {
+    enders: enders(sliceByColumn(line, span.start, span.width)),
+    states: stateAcross(drawn).slice(span.start, span.start + span.width),
+  };
+}
+
+test("P1-4 an instrument whose style sets bg: `\\x1b[49m` ends the band, and the reopen holds it", () => {
+  const trees = fixture();
+  const span = spanOf(trees.picture.frame(RENDERS[2]), trees, "banded");
+  const one = picked(trees, "banded", RENDERS[2]);
+  // Measured at all three renders: the frame's reset, the cell before it (which left an underline
+  // open), the reset the frame puts after that, the instrument's own close, and one more reset.
+  assert.deepEqual(one.enders, ["\x1b[0m", "\x1b[0m", "\x1b[24m", "\x1b[0m", "\x1b[49m", "\x1b[0m"]);
+  assert.equal(one.states.length, span.width, "one state per column of the span");
+  const bandCode = backgroundAnsi(parseColor(SELECTION), "truecolor");
+  // The instrument opens its own background over the band and its text is nine columns, so the band's
+  // own colour is displaced for those columns only: after the instrument's own close the reopen puts
+  // the band back, and nothing ends it again before the span does.
+  const lastOther = one.states.findLastIndex(state => state.band !== bandCode);
+  assert.equal(lastOther, 9, "the instrument's own background covers exactly its own nine columns");
+  assert.ok(one.states.slice(lastOther + 1).every(state => state.band === bandCode && state.underline),
+    "from the instrument's close on, the band and the underline hold to the span's end");
+});
+
+test("P1-4 an instrument whose format uses |underline: `\\x1b[24m` ends it, and the reopen holds both", () => {
+  const trees = fixture();
+  const span = spanOf(trees.picture.frame(RENDERS[2]), trees, "under");
+  const one = picked(trees, "under", RENDERS[2]);
+  assert.deepEqual(one.enders, ["\x1b[0m", "\x1b[0m", "\x1b[24m"], "the frame's reset and the attribute's close");
+  assert.equal(one.states.length, span.width);
+  const from = one.states.findIndex(state => state.underline && state.band !== undefined);
+  assert.ok(from >= 0, "the band and the underline are both in force inside the span");
+  assert.ok(one.states.slice(from).every(state => state.underline), "the underline holds to the span's end");
+});
+
+test("P1-4 a clipped span's own reset ends both, and the reopen restores both", () => {
+  const trees = fixture();
+  const span = spanOf(trees.picture.frame(RENDERS[0]), trees, "wide");
+  const one = picked(trees, "wide", RENDERS[0]);
+  assert.deepEqual(one.enders, ["\x1b[0m", "\x1b[0m"],
+    "the frame's reset and the reset the clip writes, with the style's own close clipped away");
+  assert.ok(one.states.every(state => state.band !== undefined && state.underline),
+    "band and underline hold across a clipped span");
+});
+
+test("P1-4c a 256-colour band writes its own code, and the reopen survives a reset", () => {
+  const band = backgroundAnsi(parseColor(SELECTION), "256color");
+  assert.match(band, /^\x1b\[48;5;\d+m$/);
+  const line = `${band}\x1b[4mab\x1b[0mcd`.replaceAll(ENDER, code => code + band + "\x1b[4m");
+  assert.deepEqual(stateAcross(line), [
+    { band, underline: true }, { band, underline: true },
+    { band, underline: true }, { band, underline: true },
+  ], "the band and the underline survive the reset when both are reopened");
+});
```

