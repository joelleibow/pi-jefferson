import assert from "node:assert/strict";
import { test } from "node:test";

import type { Theme, ThemeStyle } from "@earendil-works/pi-coding-agent";
import { parseColor, stripTerminalSequences, visibleWidth } from "@earendil-works/pi-tui";

import {
  foregroundCheck, inspectFormats, listedModifiers, parseFormat, parsePlain, providerNameFault, resolveFormat,
  resolvePlain, stateFormats, validateStyle, type FormatSegment,
} from "../extensions/jefferson/format.ts";
import type { InstrumentDeclaration } from "../extensions/jefferson/components/instruments/instrument.ts";
import type { InternalVariable, VariableLookup } from "../extensions/jefferson/components/variables/variable.ts";
import { SHIPPED } from "../extensions/jefferson/shipped.ts";
import { shippedInstrument } from "./shipped-instrument.ts";
import { answering, lookupWith } from "./lookup.ts";
import { resolveHidden, within } from "./hidden-edges.ts";
import { createFooter } from "../extensions/jefferson/components/row/row-renderer.ts";
import { adaptProvidedVariables, instrumentBindings } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
import { createFaultLedger } from "../extensions/jefferson/faults.ts";
import { INSTANT_NAMES, type Instants, type Readings } from "../extensions/jefferson/data/session-data-store.ts";
import { fakeTheme } from "./fake-theme.ts";

/** Every instant a store created at 0 holds: these fixtures read values, not times. */
const zeroInstants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants;

const seed: Readings = {
  provider: "anthropic", model: "claude-opus-4", thinkingLevel: "high",
  cwd: "/Users/joelleibow/Projects/pi-jefferson", home: "/Users/joelleibow",
  branch: "main", sessionName: "refactor footer", statuses: undefined,
  contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 },
  totals: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 },
  latestResponseUsage: undefined,
  messageCounts: { total: 0, user: 0, assistant: 0, toolCalls: 0, toolResults: 0 },
  cacheRebilling: { cost: 0, tokens: 0, misses: 0 },
  compactionLimit: undefined,
  compactions: 0,
  instants: zeroInstants,
  sampledAt: 0,
};

const fgCheck = foregroundCheck(fakeTheme());

/**
 * One modifier's meaning, read from the table's own projection: the parse expectations below carry
 * the meaning a segment holds without restating its words, so rewording one leaves them green while
 * a segment that lost its entry's meaning still fails them (design D3).
 */
const meaningOf = (name: string): string | undefined => listedModifiers().find(one => one.name === name)?.meaning;

/** The set every case parses against: Jefferson's own, as the extension registers it. */
const set = lookupWith();

/** The composed value names a notice kind's text may write, and its own set. */
const noticeValues = Object.keys(SHIPPED.variables.notice!.composed!.values);

function named(name: string): InstrumentDeclaration {
  const declaration = shippedInstrument(name);
  assert.ok(declaration);
  return declaration;
}

/** One parse's segments, against the shared set or a table a case hands in. */
function parsed(format: string, lookup: VariableLookup = set, check = fgCheck): FormatSegment[] {
  return parseFormat(lookup, format, check).segments;
}

/**
 * One render through the real binding, fresh per call: the defaults and the bar's fill come from the
 * binding's own path. The first parameter is a shipped instrument's bare name or a declaration a case
 * owns, and `label` keeps the bound label out of a case that formats its own text.
 */
function rendered(written: string | InstrumentDeclaration, format: string, options: {
  readings?: Readings; width?: number; style?: ThemeStyle; theme?: Theme; label?: string;
  /** The locale every number modifier writes in, as the document's `locale` reaches the binding. */
  locale?: string;
  /** The set both the parse and the render read, when a case hands in a provider's variables. */
  lookup?: VariableLookup;
} = {}): string {
  const declaration = typeof written === "string" ? named(written) : written;
  const theme = options.theme ?? fakeTheme();
  const check = foregroundCheck(theme);
  const lookup = options.lookup ?? lookupWith();
  const bound = instrumentBindings(check, lookup, () => {}, new Map([
    [declaration.name, { parsed: parseFormat(lookup, format, check), style: options.style ?? {}, label: options.label ?? "" }],
  ]), options.locale)(declaration);
  return bound.render(options.readings ?? seed, options.width ?? 80, theme);
}

test("an escaped dollar is literal text, not a variable", () => {
  assert.equal(rendered("model", "\\$"), "$");
  assert.equal(rendered("model", "\\$bar"), "$bar");
});

test("brackets and parentheses are literal text rather than groups", () => {
  assert.equal(rendered("model", "[a](b)"), "[a](b)");
});

test("Markdown characters in formats and values remain literal", () => {
  assert.equal(rendered("model", "**bold**"), "**bold**");
  assert.equal(rendered("model", "$model", { readings: { ...seed, model: "**bold**" } }), "**bold**");
});

test("an unknown variable rejects naming the instrument and variable", () => {
  assert.throws(() => parseFormat(answering({}), "$nope", fgCheck),
    { message: 'format names a variable Jefferson does not provide: "$nope"' });
});

test("A full stop after a name", () => {
  assert.equal(rendered("model", "on $model."), "on claude-opus-4.");
  // A dot joins a name only when a letter or a digit follows it, so an underscore after one is a
  // full stop too (owner-rulings.md, 2026-11-30).
  assert.equal(rendered("model", "on $model._x"), "on claude-opus-4._x");
});

test("An escaped dot", () => {
  assert.equal(rendered("model", "$model\\.x"), "claude-opus-4.x");
});

test("Two levels", () => {
  assert.throws(() => parseFormat(set, "$taiknr.a.b", fgCheck),
    { message: 'format names a variable more than one namespace deep: "$taiknr.a.b"' });
});

test("A name under Jefferson's", () => {
  assert.throws(() => parseFormat(set, "$jefferson.x", fgCheck),
    { message: 'format names a variable Jefferson does not provide: "$jefferson.x"' });
});

test("The name run reads past the dot", () => {
  const theme = fakeTheme();
  assert.equal(rendered("model", "$model|dim.v2", { theme }), theme.style("claude-opus-4", { dim: true }) + ".v2");
});

test("A dot after a modifier", () => {
  const theme = fakeTheme();
  assert.equal(rendered("model", "$model|dim.v2", { theme }), theme.style("claude-opus-4", { dim: true }) + ".v2");
});

test("a namespaced variable's first |name is its form when the extension declares one", () => {
  const lookup = answering({
    "taiknr.saved": { kind: "known", full: "taiknr.saved", variable: { text: () => "x", forms: { warning: () => "form" } } },
  });
  assert.deepEqual(parsed("$taiknr.saved|warning", lookup),
    [{ kind: "variable", name: "taiknr.saved", form: "warning", modifiers: [] }]);
});

test("a namespaced variable's |name is a modifier or a colour when the extension declares no form", () => {
  const lookup = answering({
    "taiknr.saved": { kind: "known", full: "taiknr.saved", variable: { text: () => "x" } },
  });
  assert.deepEqual(parsed("$taiknr.saved|warning", lookup),
    [{ kind: "variable", name: "taiknr.saved", modifiers: [], colour: "warning" }]);
});

test("a namespaced variable's |name it cannot settle is kept as its form", () => {
  const known = answering({
    "taiknr.saved": { kind: "known", full: "taiknr.saved", variable: { text: () => "x" } },
  });
  assert.deepEqual(parsed("$taiknr.saved|bogus", known),
    [{ kind: "variable", name: "taiknr.saved", form: "bogus", modifiers: [] }]);
  const pending = answering({ "taiknr.saved": { kind: "pending", namespace: "taiknr" } });
  assert.deepEqual(parsed("$taiknr.saved|warning", pending),
    [{ kind: "variable", name: "taiknr.saved", form: "warning", modifiers: [] }]);
});

test("a namespaced variable's second |name is judged by the modifier table", () => {
  const lookup = answering({
    "taiknr.saved": { kind: "known", full: "taiknr.saved", variable: { text: () => "x" } },
  });
  assert.throws(() => parseFormat(lookup, "$taiknr.saved|bold|bogus", fgCheck),
    { message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|bogus"' });
});

test("a bare dollar rejects with the literal-dollar escape in the message", () => {
  for (const format of ["$", "cost: $!"]) {
    assert.throws(() => parsed(format), { message: 'format has a bare $; escape a literal dollar as \\$' });
  }
});

test("variable names consume the maximal alphanumeric and underscore run", () => {
  for (const name of ["modelName", "_x", "1model"]) {
    assert.throws(() => parsed(`$${name}`), { message: `format names a variable Jefferson does not provide: "$${name}"` });
  }
});

test("an empty format has no segments and renders empty text", () => {
  assert.deepEqual(parsed(""), []);
  assert.equal(rendered("model", ""), "");
});

test("a trailing backslash is literal", () => {
  assert.equal(rendered("model", "tail\\"), "tail\\");
});

test("a format with whitespace at either edge renders as if it had none", () => {
  const expected = rendered("model", "$model");
  for (const format of ["  $model  ", "$model\n", "\u0085$model"]) {
    assert.equal(rendered("model", format), expected, JSON.stringify(format));
  }
});

test("a format with nothing but whitespace has no segments", () => {
  for (const format of ["   ", "\t\n"]) {
    assert.deepEqual(parsed(format), [], JSON.stringify(format));
  }
});

test("a literal the trim empties is dropped and the trim goes on to the next segment", () => {
  for (const format of ["  hello|dim", "hello|dim  "]) {
    assert.deepEqual(parsed(format),
      [{ kind: "literal", text: "hello", modifiers: [{ style: "dim", meaning: meaningOf("dim") }] }], JSON.stringify(format));
  }
});

test("whitespace inside a format is kept and the trim stops at a variable or at the bar", () => {
  const theme = fakeTheme();
  const line = "█".repeat(6) + theme.style("░".repeat(8), { dim: true }) + " 43.2%";
  assert.equal(rendered("context", "$bar(contextPercent) $contextPercent", { width: 20, theme }), line);
  assert.equal(rendered("context", "  $bar(contextPercent) $contextPercent  ", { width: 20, theme }), line);
  assert.equal(rendered("model", "  L $model"), "L " + rendered("model", "$model"));
});

const cellStyle: ThemeStyle = { fg: "accent", bg: "selectedBg", bold: true };

function pressure(percent: number | null): Readings {
  return { ...seed, contextUsage: { tokens: percent === null ? null : 86400, percent, contextWindow: 200000 } };
}

test("bar takes the fourteen columns left by six columns of prose", () => {
  const theme = fakeTheme();
  assert.equal(rendered("context", "$contextPercent $bar(contextPercent)", { width: 20, theme }),
    "43.2% " + "█".repeat(6) + theme.style("░".repeat(8), { dim: true }));
  assert.equal(visibleWidth(rendered("context", "😀$bar(contextPercent)", { width: 6 })), 6);
});

test("a bar with no room contributes no track or escapes and leaves prose for the cell to clip", () => {
  const theme = fakeTheme();
  assert.equal(rendered("context", "fixed$bar(contextPercent)", { width: 5, style: cellStyle, theme }), theme.style("fixed", cellStyle));
  assert.equal(rendered("context", "fixed$bar(contextPercent)", { width: 2 }), "fixed");
  assert.equal(rendered("context", "$bar(contextPercent)", { width: 0, style: cellStyle }), "");
});

test("bar placement styles each prose segment so trailing prose keeps its configured style", () => {
  const theme = fakeTheme();
  const expected = theme.style("[", cellStyle)
    + theme.style("█".repeat(5), cellStyle)
    + theme.style("░".repeat(7), { ...cellStyle, dim: true })
    + theme.style("] ", cellStyle)
    + theme.style("43.2%", cellStyle);
  assert.equal(rendered("context", "[$bar(contextPercent)] $contextPercent", { width: 20, style: cellStyle, theme }), expected);
});

test("the default thresholds replace only the foreground, from seventy and from ninety", () => {
  const theme = fakeTheme();
  for (const [percent, fg, filled] of [[69.9, "accent", 6], [70, "warning", 7], [70.1, "warning", 7], [90, "error", 9], [90.1, "error", 9]] as const) {
    const expected = theme.style("█".repeat(filled), { ...cellStyle, fg })
      + theme.style("░".repeat(10 - filled), { ...cellStyle, dim: true });
    assert.equal(rendered("context", "$bar(contextPercent)", { width: 10, readings: pressure(percent), style: cellStyle, theme }), expected, String(percent));
  }
});

test("a null estimate draws an entirely dim track beside the unknown estimate", () => {
  const theme = fakeTheme();
  const text = rendered("context", "$contextPercent/$contextWindow $bar(contextPercent)",
    { width: 20, readings: pressure(null), style: cellStyle, theme });
  assert.equal(stripTerminalSequences(text), "?/200k " + "░".repeat(13));
  assert.ok(text.endsWith(theme.style("░".repeat(13), { ...cellStyle, dim: true })));
});

test("bar-only formats fill their cell with clamped and floored pressure", () => {
  const theme = fakeTheme();
  assert.equal(rendered("context", "$bar(contextPercent)", { width: 10, readings: pressure(0), theme }), theme.style("░".repeat(10), { dim: true }));
  for (const percent of [100, 150]) {
    assert.equal(rendered("context", "$bar(contextPercent)", { width: 10, readings: pressure(percent), theme }), theme.style("█".repeat(10), { fg: "error" }));
  }
  assert.equal(rendered("context", "$bar(contextPercent)", { width: 10, readings: pressure(25), theme }), "██" + theme.style("░".repeat(8), { dim: true }));
});

test("control characters collapse per character in literals and substituted values", () => {
  const controls = "\r\n\t\u007f\u009b";
  assert.deepEqual(parsed(`L${controls}R`), [{ kind: "literal", text: "L     R", modifiers: [] }]);
  assert.equal(rendered("model", `$model`, { readings: { ...seed, model: `L${controls}R` } }), "L     R");
  assert.equal(rendered("model", "$model", { readings: { ...seed, model: controls } }), "     ");
});

test("formats and data carrying controls keep three clipped footer rows at one line each", () => {
  const declaration = named("model");
  const lookup = lookupWith();
  const segments = parseFormat(lookup, "L\n$model", fgCheck).segments;
  let readings = { ...seed, model: "a\r\t\x1bb" };
  const instrument = {
    fills: () => false,
    render: (r: Readings, width: number, theme: Theme) => resolveFormat(lookup, segments, {}, r, width, theme, { labelCount: 0 }).text,
  };
  const footer = createFooter([0, 1, 2].map(() => ({ distribution: "equal" as const, cells: [{ holder: { current: instrument }, align: "left" }] })), () => readings, fakeTheme(), 1);
  const lines = footer.render(6);
  assert.equal(lines.length, 5, "three rows, an empty line between each pair");
  for (const [index, line] of lines.entries()) {
    if (index % 2 === 1) {
      assert.equal(line, "", "a bare gap line");
      continue;
    }
    assert.equal(stripTerminalSequences(line), "L a...");
    assert.equal(visibleWidth(line), 6);
    assert.equal(line.includes("\n"), false);
  }
  readings = { ...seed, model: "\r\n\t\u007f\u009b" };
  for (const line of footer.render(3).filter((_, index) => index % 2 === 0)) {
    assert.equal(stripTerminalSequences(line), "...");
    assert.equal(visibleWidth(line), 3);
  }
});

test("collapse runs before styling so data ESC becomes a space and the cell's SGR survives", () => {
  const theme = fakeTheme();
  const style: ThemeStyle = { fg: "accent" };
  const text = rendered("model", "$model", { readings: { ...seed, model: "m\x1b[31mx" }, style, theme });
  assert.equal(text, theme.style("m [31mx", style));
  assert.ok(text.includes(theme.getFgAnsi("accent")));
  assert.equal(text.includes("\x1b[31m"), false);
  assert.equal(text.includes(theme.getFgAnsi("accent").replace("\x1b", " ")), false);
});

test("inherited object properties are unknown format variables", () => {
  for (const name of ["toString", "constructor", "hasOwnProperty", "valueOf"]) {
    assert.throws(() => parsed(`$${name}`), { message: `format names a variable Jefferson does not provide: "$${name}"` });
  }
});

test("style validation keeps slot tokens as strings and parses concrete colors once", () => {
  const theme = fakeTheme();
  assert.deepEqual(validateStyle(undefined, theme), {});
  assert.deepEqual(validateStyle({}, theme), {});
  assert.deepEqual(validateStyle({ fg: "accent", bg: "selectedBg" }, theme), { fg: "accent", bg: "selectedBg" });
  for (const value of ["#bf5700", 42, "oklch(70% 0.1 150)", "okhsl(150 80% 60%)"]) {
    assert.deepEqual(validateStyle({ fg: value, bg: value }, theme), { fg: parseColor(value), bg: parseColor(value) });
  }
});

test("style validation rejects wrong slots and invalid values at its own boundary", () => {
  const theme = fakeTheme();
  for (const [key, value] of [["fg", "selectedBg"], ["bg", "accent"], ["fg", "nope"], ["fg", {}], ["fg", true], ["fg", null], ["fg", 256], ["bg", 1.5]] as const) {
    assert.throws(() => validateStyle({ [key]: value }, theme), (error: unknown) => error instanceof Error && error.message.includes(JSON.stringify(value)));
  }
});

for (const [key, message] of [
  ["fg", 'has a style whose fg is neither a foreground-slot theme token nor a color pi\'s parser accepts: ["#bf5700"]'],
  ["bg", 'has a style whose bg is neither a background-slot theme token nor a color pi\'s parser accepts: ["#bf5700"]'],
] as const) {
  test(`style validation rejects an array-valued ${key} with its exact fragment`, () => {
    assert.throws(() => validateStyle({ [key]: ["#bf5700"] }, fakeTheme()), { message });
  });
}

test("the foreground check asks the theme, so a name the theme carries is a colour and one it lacks is not", () => {
  // The provenance test: a copied list of pi's names, or a theme file read from disk, would fail
  // the second half, because `bashMode` is a name pi has that this theme does not (ruling 13).
  const invented = foregroundCheck(fakeTheme({ invented: "\x1b[35m" }));
  assert.equal(invented("invented"), true);
  assert.equal(invented("accent"), true);
  const check = foregroundCheck(fakeTheme());
  // A pi name this theme lacks, a background name, a case variant, and three names inherited from
  // `Object.prototype`: pi's lookup and the fake's are both Maps.
  for (const name of ["bashMode", "selectedBg", "Accent", "constructor", "toString", "__proto__"]) {
    assert.equal(check(name), false, name);
  }
});

const ATTRIBUTES = {
  bold: true, dim: true, italic: true, underline: true, inverse: true, strikethrough: true,
} satisfies Record<Exclude<keyof ThemeStyle, "fg" | "bg">, true>;

test("every shipped modifier name parses", () => {
  for (const name of [...Object.keys(ATTRIBUTES), "capitalize", "upper", "lower"]) {
    assert.doesNotThrow(() => parseFormat(set, `$model|${name}`, fgCheck), name);
  }
});

test("a name neither a modifier nor a colour rejects, naming the theme and the name", () => {
  for (const name of ["bd", "fg"]) {
    assert.throws(() => parseFormat(set, `$model|${name}`, fgCheck),
      { message: `format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|${name}"` });
  }
});

test("a background colour's name is refused, naming it, because only a foreground colour is a modifier", () => {
  assert.throws(() => parseFormat(set, "$model|selectedBg", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|selectedBg"',
  });
});

test("a misspelt colour is refused, naming the misspelling", () => {
  assert.throws(() => parseFormat(set, "$model|acccent", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|acccent"',
  });
});

test("a case-different name is another name, because a colour's name is pi's spelling", () => {
  assert.throws(() => parseFormat(set, "$model|Accent", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|Accent"',
  });
});

/** A theme that carries the delta's example names, so a test can write them in a format. */
const mutedTheme = fakeTheme({ muted: "\x1b[38;5;8m" });

test("a colour on a variable draws that value in the theme's colour and nothing else changes", () => {
  const theme = fakeTheme({ toolDiffRemoved: "\x1b[38;5;1m" });
  assert.equal(rendered("model", "$model|toolDiffRemoved", { theme }),
    theme.style("claude-opus-4", { fg: "toolDiffRemoved" }));
});

test("a colour on literal text takes the non-whitespace run before it", () => {
  const theme = mutedTheme;
  assert.equal(rendered("model", "$model via|muted $provider", { theme }),
    "claude-opus-4 " + theme.style("via", { fg: "muted" }) + " anthropic");
});

test("a colour after a form draws the form in the theme's colour", () => {
  const segments = parsed("$path|relative|accent");
  assert.deepEqual(segments, [{ kind: "variable", name: "path", form: "relative", modifiers: [], colour: "accent" }]);
  const theme = fakeTheme();
  assert.equal(rendered("path", "$path|relative|accent", { theme }), theme.style("~/Projects/pi-jefferson", { fg: "accent" }));
});

/** A variable of Jefferson's own that declares a form named like a colour (2.19 (h)). */
const priceVariables: Readonly<Record<string, InternalVariable>> = {
  price: { text: () => "4.10", forms: { accent: () => "the form" } },
};

const priceLookup = lookupWith(priceVariables);

test("a form named like a colour wins directly after its variable", () => {
  const segments = parsed("$price|accent", priceLookup);
  assert.deepEqual(segments, [{ kind: "variable", name: "price", form: "accent", modifiers: [] }]);
  assert.equal(resolveFormat(priceLookup, segments, {}, seed, 80, fakeTheme(), { labelCount: 0 }).text, "the form");
});

test("that name after another modifier is the colour, not the form", () => {
  const segments = parsed("$price|bold|accent", priceLookup);
  assert.deepEqual(segments,
    [{ kind: "variable", name: "price", modifiers: [{ style: "bold", meaning: meaningOf("bold") }], colour: "accent" }]);
  const theme = fakeTheme();
  assert.equal(resolveFormat(priceLookup, segments, {}, seed, 80, theme, { labelCount: 0 }).text, theme.style("4.10", { bold: true, fg: "accent" }));
});

test("a colour and an attribute on one piece render alike in either order", () => {
  const theme = fakeTheme();
  for (const format of ["$provider|accent|bold", "$provider|bold|accent"]) {
    assert.equal(rendered("model", format, { theme }), theme.style("anthropic", { fg: "accent", bold: true }), format);
  }
});

test("a colour beats the style's foreground while literal text keeps it", () => {
  const theme = fakeTheme();
  assert.equal(rendered("model", "$model|warning via", { style: { fg: "accent" }, theme }),
    theme.style("claude-opus-4", { fg: "warning" }) + theme.style(" via", { fg: "accent" }));
});

test("a colour sets no attribute and clears none", () => {
  const theme = fakeTheme();
  assert.equal(rendered("model", "$model|accent", { theme }), theme.style("claude-opus-4", { fg: "accent" }));
  assert.equal(rendered("model", "$model|accent", { style: { bold: false }, theme }),
    theme.style("claude-opus-4", { bold: false, fg: "accent" }));
});

test("a faint colour is pass-through, exactly as the same colour through the style", () => {
  const theme = mutedTheme;
  assert.equal(rendered("model", "$model|muted", { theme }), rendered("model", "$model", { theme, style: { fg: "muted" } }));
  assert.equal(rendered("model", "$model|muted", { theme }), theme.style("claude-opus-4", { fg: "muted" }));
});

test("two colours on one piece apply in the order written, so the later wins", () => {
  const theme = fakeTheme();
  assert.equal(rendered("model", "$provider|accent|warning", { theme }), theme.style("anthropic", { fg: "warning" }));
});

test("dim keeps its meaning where the theme carries a dim colour too", () => {
  const theme = fakeTheme({ dim: "\x1b[38;5;3m" });
  assert.deepEqual(parseFormat(set, "$model|dim", foregroundCheck(theme)).segments,
    [{ kind: "variable", name: "model", modifiers: [{ style: "dim", meaning: meaningOf("dim") }] }]);
  assert.equal(rendered("model", "$model|dim", { theme }), theme.style("claude-opus-4", { dim: true }));
});

test("a form after a colour is refused, naming the form", () => {
  assert.throws(() => parseFormat(set, "$path|accent|relative", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|relative"',
  });
});

test("a modifier on the bar rejects naming the bar and the modifier", () => {
  assert.throws(() => parseFormat(set, "$bar(contextPercent)|bold", fgCheck),
    { message: 'format puts a modifier on "$bar(contextPercent)": "|bold"' });
});

test("the bar takes no colour, as it takes no attribute", () => {
  assert.throws(() => parseFormat(set, "$bar(contextPercent)|accent", fgCheck),
    { message: 'format puts a modifier on "$bar(contextPercent)": "|accent"' });
});

test("A modifier on a bar", () => {
  assert.throws(() => parseFormat(set, "$bar(contextPercent)|bold", fgCheck),
    { message: 'format puts a modifier on "$bar(contextPercent)": "|bold"' });
});

test("a plain format refuses a colour before any lookup", () => {
  assert.throws(() => parsePlain(noticeValues, "miss", "$tokens|accent"),
    { message: 'formats.miss puts a modifier in a plain format: "|accent"' });
});

test("the names are the theme's, not a copy: one the theme carries is a colour and one it lacks is not", () => {
  const invented = fakeTheme({ invented: "\x1b[35m" });
  assert.doesNotThrow(() => parseFormat(set, "$model|invented", foregroundCheck(invented)));
  assert.throws(() => parseFormat(set, "$model|bashMode", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|bashMode"',
  });
});

test("the theme at render time decides the escape, whatever theme the format was parsed against", () => {
  const first = fakeTheme({ muted: "\x1b[38;5;8m" });
  const second = fakeTheme({ muted: "\x1b[38;5;2m" });
  assert.notEqual(first.getFgAnsi("muted"), second.getFgAnsi("muted"), "two themes that disagree about one name");
  const segments = parsed("$model|muted", set, foregroundCheck(first));
  assert.equal(resolveFormat(set, segments, {}, seed, 80, second, { labelCount: 0 }).text, second.style("claude-opus-4", { fg: "muted" }));
});

test("a foreground colour of the theme is a modifier", () => {
  const theme = fakeTheme();
  assert.doesNotThrow(() => parseFormat(set, "$model|accent", fgCheck));
  assert.equal(rendered("model", "$model|accent", { theme }), theme.style("claude-opus-4", { fg: "accent" }));
});

test("a modifier after an undeclared variable reports the variable, not the modifier", () => {
  assert.throws(() => parseFormat(set, "$nope|bold", fgCheck),
    { message: 'format names a variable Jefferson does not provide: "$nope"' });
});

function occurrences(text: string, sequence: string): number {
  return text.split(sequence).length - 1;
}

test("each style modifier styles the value through one theme.style call", () => {
  for (const key of Object.keys(ATTRIBUTES)) {
    const theme = fakeTheme();
    assert.equal(rendered("model", `$model|${key}`, { theme }), theme.style("claude-opus-4", { [key]: true }), key);
  }
});

test("a modifier sets an attribute its instrument's style sets off", () => {
  const theme = fakeTheme();
  assert.equal(rendered("model", "$model|bold", { style: { bold: false }, theme }),
    theme.style("claude-opus-4", { bold: true }));
});

test("a modifier merges into the instrument's style rather than wrapping it", () => {
  const theme = fakeTheme();
  assert.equal(occurrences(rendered("model", "$model|bold", { theme }), "\x1b[1m"), 1);
  assert.equal(occurrences(rendered("model", "$model|dim", { style: { bold: true }, theme }), "\x1b[22m"), 1);
});

test("a chain extends the same segment rather than starting a new one", () => {
  const theme = fakeTheme();
  const segments = parsed("$provider|bold|underline");
  assert.equal(segments.length, 1);
  assert.equal(segments.flatMap(segment => segment.kind === "bar" ? [] : segment.modifiers).length, 2);
  assert.equal(rendered("model", "$provider|bold|underline", { theme }),
    theme.style("anthropic", { bold: true, underline: true }));
  assert.equal(occurrences(rendered("model", "$model|bold|bold", { theme }), "\x1b[1m"), 1);
});

function countingTheme(): { theme: Theme; styleCalls: () => number } {
  const base = fakeTheme();
  let calls = 0;
  return {
    theme: { ...base, style: (text: string, options: ThemeStyle) => { calls++; return base.style(text, options); } } as Theme,
    styleCalls: () => calls,
  };
}

test("no modifier and no configured style makes no style call", () => {
  const { theme, styleCalls } = countingTheme();
  assert.equal(rendered("model", "$model", { theme }), "claude-opus-4");
  assert.equal(styleCalls(), 0);
});

test("a value the format does not mutate renders character for character", () => {
  assert.equal(rendered("model", "$model", { readings: { ...seed, model: "hELLO wORLD" } }), "hELLO wORLD");
});

test("a pipe no name follows is literal text", () => {
  assert.equal(rendered("model", "$model | $provider"), "claude-opus-4 | anthropic");
  assert.equal(rendered("model", "$model|"), "claude-opus-4|");
  const theme = fakeTheme();
  assert.equal(rendered("model", "$model|bold", { theme }), theme.style("claude-opus-4", { bold: true }));
});

test("a pipe followed by a dollar, a pipe or punctuation stays literal", () => {
  assert.equal(rendered("model", "$model|$provider"), "claude-opus-4|anthropic");
  assert.equal(rendered("model", "$model||$provider"), "claude-opus-4||anthropic");
  assert.equal(rendered("model", "$model|."), "claude-opus-4|.");
});

test("an escaped pipe is a literal pipe and starts no modifier", () => {
  assert.equal(rendered("model", "a\\|b"), "a|b");
  assert.equal(rendered("model", "\\|bold"), "|bold");
});

test("a backslash ends a name run, so the name is the value and the escaped character is literal", () => {
  // `$model\m` is the value and an `m`, not a name `$modelm` the set does not carry.
  assert.equal(rendered("model", "$model\\m"), "claude-opus-4m");
});

test("a backslash yields any character, a space included", () => {
  assert.equal(rendered("model", "a\\b"), "ab");
  assert.equal(rendered("model", "a\\ b"), "a b");
});

test("the special characters keep the escape ADR 0003 gave them, and a trailing backslash stays itself", () => {
  assert.equal(rendered("model", "\\$bar"), "$bar");
  assert.equal(rendered("model", "a\\|b"), "a|b");
  // A backslash with nothing after it has no character to yield.
  assert.equal(rendered("model", "tail\\"), "tail\\");
});

test("An escaped bar", () => {
  assert.equal(rendered("model", "\\$bar(contextPercent)"), "$bar(contextPercent)");
});

test("a modifier on literal text takes the non-whitespace run before it", () => {
  const theme = fakeTheme();
  assert.equal(rendered("model", "🧠 $model via|dim $provider", { theme }),
    "🧠 claude-opus-4 " + theme.style("via", { dim: true }) + " anthropic");
  assert.equal(rendered("model", "hello world|dim", { theme }), "hello " + theme.style("world", { dim: true }));
  assert.equal(rendered("model", "a\u00a0b|dim", { theme }), "a\u00a0" + theme.style("b", { dim: true }));
  assert.equal(rendered("model", "a\u0001b|dim", { theme }), "a " + theme.style("b", { dim: true }));
});

test("a chain on literal text extends the same run", () => {
  const theme = fakeTheme();
  const text = rendered("model", "$model via|dim|bold $provider", { theme });
  assert.equal(text, "claude-opus-4 " + theme.style("via", { dim: true, bold: true }) + " anthropic");
  assert.equal(occurrences(stripTerminalSequences(text), "via"), 1);
});

test("a form is recorded on the variable's segment, apart from the modifier chain", () => {
  assert.deepEqual(parsed("$path|relative"), [
    { kind: "variable", name: "path", form: "relative", modifiers: [] },
  ]);
  assert.deepEqual(parsed("$path|base"), [
    { kind: "variable", name: "path", form: "base", modifiers: [] },
  ]);
});

test("a form after literal text rejects naming the instrument and the name", () => {
  assert.throws(() => parseFormat(set, "hello|base", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|base"',
  });
});

test("a form on a variable that does not declare it rejects naming that variable", () => {
  assert.throws(() => parseFormat(set, "$model|base", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|base"',
  });
});

test("a form after another modifier rejects naming the instrument and the form", () => {
  assert.throws(() => parseFormat(set, "$path|bold|absolute", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|absolute"',
  });
});

test("two forms on one variable reject on the second", () => {
  assert.throws(() => parseFormat(set, "$path|base|absolute", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|absolute"',
  });
});

test("a form applies to its own variable only, so two cells' forms do not swap", () => {
  const segments = parsed("$path|absolute/$path|base");
  assert.deepEqual(segments.map((segment) => segment.kind === "variable" ? segment.form : String(segment.kind)), [
    "absolute", "literal", "base",
  ]);
});

test("a modifier on text after the bar styles the text, not the bar", () => {
  const theme = fakeTheme();
  const text = rendered("context", "$bar(contextPercent) ok|bold", { width: 20, theme });
  assert.equal(stripTerminalSequences(text), "█".repeat(7) + "░".repeat(10) + " ok");
  assert.ok(text.endsWith(" " + theme.style("ok", { bold: true })));
});

test("a modifier on the text closing a bar styles that text", () => {
  const theme = fakeTheme();
  assert.equal(rendered("context", "[$bar(contextPercent)]|dim", { width: 20, theme }),
    "[" + "█".repeat(7) + theme.style("░".repeat(11), { dim: true }) + theme.style("]", { dim: true }));
});

test("a modifier after the bar and a space has nothing before it", () => {
  assert.throws(() => parseFormat(set, "$bar(contextPercent) |dim", fgCheck),
    { message: 'format has a modifier with nothing before it: "|dim"' });
});

test("a modifier with nothing before it rejects naming the instrument and the modifier", () => {
  for (const format of ["🧠 |dim $model", "|dim"]) {
    assert.throws(() => parseFormat(set, format, fgCheck),
      { message: 'format has a modifier with nothing before it: "|dim"' });
  }
});

test("capitalize upper-cases the first letter and leaves the rest", () => {
  for (const [thinkingLevel, expected] of [["high", "High"], ["HIGH", "HIGH"], ["hELLO", "HELLO"]] as const) {
    assert.equal(stripTerminalSequences(rendered("thinking", "$thinking|capitalize", { readings: { ...seed, thinkingLevel } })), expected, thinkingLevel);
  }
});

test("upper and lower change the whole value without re-tokenizing it", () => {
  assert.equal(stripTerminalSequences(rendered("thinking", "$thinking|upper", { readings: { ...seed, thinkingLevel: "high" } })), "HIGH");
  assert.equal(rendered("thinking", "$thinking|lower", { readings: { ...seed, thinkingLevel: "HIGH" } }), "high");
  assert.equal(rendered("model", "$model|upper", { readings: { ...seed, model: "straße" } }), "STRASSE");
  assert.equal(rendered("model", "$model|upper", { readings: { ...seed, model: "hELLO wORLD" } }), "HELLO WORLD");
});

test("a modifier cannot resurrect an unknown value", () => {
  const readings = { ...seed, thinkingLevel: undefined };
  assert.equal(rendered("thinking", "$thinking|capitalize", { readings }), "");
  assert.equal(rendered("thinking", "$thinking", { readings }), "");
});

test("a mutation runs before the bar measures the columns left over", () => {
  const width = 20;
  for (const format of ["straße|upper $bar(contextPercent)", "STRASSE|upper $bar(contextPercent)"]) {
    const text = rendered("context", format, { width });
    const plain = stripTerminalSequences(text);
    assert.ok(plain.startsWith("STRASSE "), format);
    assert.equal(visibleWidth(plain.slice("STRASSE ".length)), width - visibleWidth("STRASSE "), format);
    assert.equal(visibleWidth(text), width, format);
  }
});

test("a mutation runs before styling so it cannot rewrite an escape sequence", () => {
  const text = rendered("model", "$model|upper", { style: { bold: true } });
  assert.ok(text.includes("\x1b[1m"));
  assert.equal(text.includes("\x1b[1M"), false);
  assert.equal(rendered("model", "$model|lower", { style: { bold: true } }),
    rendered("model", "$model", { style: { bold: true } }));
});

test("a chain applies its string mutations in the order the format writes them", () => {
  assert.equal(rendered("thinking", "$thinking|lower|capitalize", { readings: { ...seed, thinkingLevel: "HIGH" } }), "High");
});

const shown: Readings = {
  ...seed,
  notice: { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } },
};

test("a plain format takes the same escape as a cell's format", () => {
  assert.deepEqual(parsePlain(noticeValues, "miss", "Cache miss after $idle\\m idle"), [
    { kind: "literal", text: "Cache miss after ", modifiers: [] },
    { kind: "variable", name: "idle", modifiers: [] },
    { kind: "literal", text: "m idle", modifiers: [] },
  ]);
});

test("a plain format parses the composed values and no modifier", () => {
  assert.deepEqual(parsePlain(noticeValues, "miss", "Cache miss: $tokens tokens re-billed$cost"), [
    { kind: "literal", text: "Cache miss: ", modifiers: [] },
    { kind: "variable", name: "tokens", modifiers: [] },
    { kind: "literal", text: " tokens re-billed", modifiers: [] },
    { kind: "variable", name: "cost", modifiers: [] },
  ]);
});

test("a plain format rejects a modifier, a form, the cell's own variable and the bar", () => {
  for (const [format, detail] of [
    ["$tokens|bold", 'formats.miss puts a modifier in a plain format: "|bold"'],
    ["$tokens|upper", 'formats.miss puts a modifier in a plain format: "|upper"'],
    ["$notice", 'formats.miss names a value its composed variable does not carry: "$notice"'],
    ["$bar", 'formats.miss names a value its composed variable does not carry: "$bar"'],
  ] as const) {
    assert.throws(() => parsePlain(noticeValues, "miss", format), { message: detail }, format);
  }
});

test("a kind's text names its kind when a $ starts no name or a name is two levels deep", () => {
  for (const [format, detail] of [
    ["cost $ 5", "formats.miss has a bare $; escape a literal dollar as \\$"],
    ["$tokens.a.b", 'formats.miss names a variable more than one namespace deep: "$tokens.a.b"'],
  ] as const) {
    assert.throws(() => parsePlain(noticeValues, "miss", format), { message: detail }, format);
  }
});

test("A bar in a kind's text", () => {
  assert.throws(() => parsePlain(noticeValues, "miss", "$bar(contextPercent)"),
    { message: 'formats.miss puts a visual in a plain format: "$bar(contextPercent)"' });
  assert.throws(() => parsePlain(noticeValues, "miss", "$bar(contextPercent left"),
    { message: 'formats.miss puts a visual in a plain format: "$bar(contextPercent left"' });
});

test("plain mode's own parse names the kind and the value it does not carry", () => {
  for (const format of ["$model", "$notice"]) {
    assert.throws(() => parsePlain(["tokens", "cost"], "miss", format),
      { message: `formats.miss names a value its composed variable does not carry: "${format}"` }, format);
  }
});

test("resolvePlain joins a literal and a value, an absent value as nothing", () => {
  const composed = SHIPPED.variables.notice!.composed!;
  const segments = parsePlain(noticeValues, "miss", "Cache miss: $tokens tokens re-billed$cost");
  assert.equal(resolvePlain(composed, segments, shown), "Cache miss: 20k tokens re-billed (~$0.10)");
  assert.equal(resolvePlain(composed, segments, seed), "Cache miss:  tokens re-billed",
    "an absent value is nothing, not a blank the cell blanks on");
});

test("the pre-resolved value wins over the variable's own text", () => {
  const segments = parsed("$notice");
  const theme = fakeTheme();
  assert.equal(resolveFormat(set, segments, {}, shown, 80, theme, { labelCount: 0 }).text, "",
    "the composed variable's own text yields nothing");
  assert.equal(resolveFormat(set, segments, {}, shown, 80, theme, { preResolved: { notice: "Cache miss: 20k" }, labelCount: 0 }).text,
    theme.style("Cache miss: 20k", { fg: "warning" }), "the composed text takes the cell's warning colour");
});

// ---- `$timed(name, seconds)`: the grammar, its refusals, and the piece it renders (design D11, D13;
// spec "$timed names the variable it shows and for how long") -------------------------------------

/** The one sentence every refused timed shape takes, quoting what the format wrote. */
const timedRefusal = (written: string): string =>
  `format writes a timed piece it cannot read: ${JSON.stringify(written)}; a timed piece is written $timed(name, seconds), with seconds a whole number from 1 to 60, written with no leading zero`;

test("S6a The shape the language accepts", () => {
  assert.deepEqual(parsed("$timed(notice, 8)"), [{ kind: "timed", name: "notice", seconds: 8, modifiers: [] }]);
  for (const seconds of [1, 60]) {
    assert.deepEqual(parsed(`$timed(notice, ${seconds})`),
      [{ kind: "timed", name: "notice", seconds, modifiers: [] }], String(seconds));
  }
});

test("A bare visual", () => {
  assert.throws(() => parsed("$model $timed"), { message: timedRefusal("$timed") });
});

test("No arguments", () => {
  assert.throws(() => parsed("$timed()"), { message: timedRefusal("$timed()") });
});

test("No closing parenthesis", () => {
  assert.throws(() => parsed("$timed(notice, 8"), { message: timedRefusal("$timed(notice, 8") });
});

test("A space before the comma", () => {
  assert.throws(() => parsed("$timed(notice , 8)"), { message: timedRefusal("$timed(notice , 8)") });
});

test("No space after the comma", () => {
  assert.throws(() => parsed("$timed(notice,8)"), { message: timedRefusal("$timed(notice,8)") });
});

test("A second argument", () => {
  assert.throws(() => parsed("$timed(notice, 8, 2)"), { message: timedRefusal("$timed(notice, 8, 2)") });
});

test("Seconds outside the bounds", () => {
  for (const written of ["$timed(notice, 0)", "$timed(notice, 61)", "$timed(notice, 1.5)"]) {
    assert.throws(() => parsed(written), { message: timedRefusal(written) }, written);
  }
});

test("A leading zero", () => {
  assert.throws(() => parsed("$timed(notice, 08)"), { message: timedRefusal("$timed(notice, 08)") });
});

test("A name no variable has", () => {
  // A timed piece names a variable as a bare `$name` does, so an unknown one takes its sentence.
  assert.throws(() => parsed("$timed(nosuch, 5)"),
    { message: 'format names a variable Jefferson does not provide: "$nosuch"' });
});

test("A provider's variable timed", () => {
  const message = 'format times an extension\'s variable, which carries no change to count from: "$timed(taiknr.saved, 5)"';
  assert.throws(() => parsed("$timed(taiknr.saved, 5)", lookupWith()), { message }, "while taiknr is pending");
  assert.throws(() => parsed("$timed(taiknr.saved, 5)", lookupWith({}, { taiknr: { saved: { text: () => "$4.10" } } })),
    { message }, "and once it has registered");
});

test("In a notice kind's text", () => {
  assert.throws(() => parsePlain(noticeValues, "miss", "$timed(notice, 8)"),
    { message: 'formats.miss puts a visual in a plain format: "$timed(notice, 8)"' });
});

/** The notice a timed piece shows: 3.7's shape, over `seed`'s zero instants. */
const timedNotice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };

test("A chain after it", () => {
  // A chain after `)` is read as one written after the variable the piece names, so the format's
  // colour is the strongest and the piece hides at its instant (design D11; ADR 0021).
  const readings = { ...seed, notice: timedNotice, sampledAt: 7_999 } as Readings;
  const theme = fakeTheme();
  assert.equal(rendered("model", "$timed(notice, 8)|accent", { readings }),
    theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "accent" }));
  assert.equal(rendered("model", "$timed(notice, 8)|accent", { readings: { ...readings, sampledAt: 8_000 } }), "");
});

test("A form after it", () => {
  // `|base` is the text a bare `$path` renders, so only a form that differs fails a resolution that
  // drops the form.
  assert.equal(rendered("model", "$timed(path, 5)|base", { readings: { ...seed, sampledAt: 4_999 } }), "pi-jefferson");
  assert.equal(rendered("model", "$timed(path, 5)|absolute", { readings: { ...seed, sampledAt: 4_999 } }),
    "/Users/joelleibow/Projects/pi-jefferson");
  assert.equal(rendered("model", "$timed(path, 5)|base", { readings: { ...seed, sampledAt: 5_000 } }), "");
});

// ---- A hidden piece takes nothing with it (design D11; spec "A hidden piece takes nothing with it")

/** A document's own definition, which carries no default label, as a definition carries none (D14). */
const llm: InstrumentDeclaration = { name: "jefferson.custom.llm", defaultFormat: "$model", options: [] };

/** A notice held at instant 0, in the shape the store hands a format. */
const engineNotice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };

test("The rest of the format and the label stay", () => {
  const theme = fakeTheme();
  const shown = { ...seed, notice: engineNotice, sampledAt: 7_999 } as Readings;
  assert.equal(rendered(llm, "$model $timed(notice, 8)", { label: "LLM:", readings: shown }),
    `LLM: claude-opus-4 ${theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" })}`,
    "before its time the piece shows");
  assert.equal(rendered(llm, "$model $timed(notice, 8)", { label: "LLM:", readings: { ...shown, sampledAt: 8_000 } }),
    "LLM: claude-opus-4", "eight seconds past it, only that piece hid");
});

test("The label of a format whose only content hid", () => {
  // The label and its gap go too: nothing of the format's content showed (design D11 (b)).
  const past = { ...seed, notice: engineNotice, sampledAt: 10_000 } as Readings;
  assert.equal(rendered(llm, "$timed(notice, 10)", { label: "Notice:", readings: past }), "");
});

test("S6d A known empty value keeps the label", () => {
  // The pin CR9-1 guards: `$path` is known and empty, and no timed piece hid, so the label stays.
  assert.equal(rendered("path", "$path", { label: "Path:", readings: { ...seed, cwd: "/" } }), "Path: ");
});

test("A hidden piece at the front", () => {
  const past = { ...seed, notice: engineNotice, sampledAt: 8_000 } as Readings;
  assert.equal(rendered(llm, "$timed(notice, 8) $model", { label: "LLM:", readings: past }), "LLM: claude-opus-4",
    "the space the piece left at the content's edge does not render");
});

test("A hidden piece between two that show", () => {
  const past = { ...seed, notice: engineNotice, sampledAt: 8_000 } as Readings;
  assert.equal(rendered(llm, "$model $timed(notice, 8) $provider", { label: "LLM:", readings: past }),
    "LLM: claude-opus-4  anthropic", "the two spaces as written");
});

test("A hidden piece trims only the literal at the content's edge", () => {
  // The whitespace the piece leaves goes, and the whitespace between two literals that render stays.
  const theme = fakeTheme();
  const past = { ...seed, notice: engineNotice, sampledAt: 8_000 } as Readings;
  assert.equal(rendered(llm, "$model a b|dim $timed(notice, 8)", { readings: past }),
    `claude-opus-4 a ${theme.style("b", { dim: true })}`);
});

test("Literal text beside a hidden piece at an edge", () => {
  assert.equal(resolveHidden("⚠ $timed(notice, 10)"), "⚠");
  assert.equal(resolveHidden("$timed(notice, 10) ⚠"), "⚠");
});

test("A timed piece whose variable is unknown", () => {
  // No notice has arrived, so the piece renders nothing on its own, as an expired one does.
  assert.equal(rendered(llm, "$model $timed(notice, 8)", { label: "LLM:" }), "LLM: claude-opus-4");
});

test("a timed piece beside the bar keeps the bar's columns", () => {
  const theme = fakeTheme();
  const track = theme.style("░".repeat(12), { dim: true });
  for (const format of ["$timed(notice, 10) $bar(contextPercent)", "$bar(contextPercent) $timed(notice, 10)"]) {
    const piece = rendered(llm, format, { width: 20 });
    assert.equal(visibleWidth(piece), 20, format);
    assert.equal(piece, "█".repeat(8) + track, format);
  }
  // The two spaces a hidden piece leaves between two pieces that show stay, so the bar gets what is
  // left of the 20 columns: 13, of which 43.2% is 5 filled.
  assert.equal(rendered(llm, "$contextPercent $timed(notice, 10) $bar(contextPercent)", { width: 20 }),
    `43.2%  ${"█".repeat(5)}${theme.style("░".repeat(8), { dim: true })}`);
});

test("within rejects a function that never returns", async () => {
  await assert.rejects(within(300, "./hidden-edges.ts", "spin", undefined),
    { message: "spin did not return within 300 ms" });
});

test("the resolution returns, whatever a hidden piece leaves at either edge", async () => {
  // A format whose segments loop: the guard is what proves the resolution answers rather than hangs.
  for (const format of ["$timed(notice, 10) $model", "$model $timed(notice, 10)"]) {
    assert.equal(await within(5_000, "./hidden-edges.ts", "resolveHidden", format), "claude-opus-4", format);
  }
});

// ---- The message counts (statusline, "The message counts are variables") --------------------------

/** A session that counted 12,345 messages, with every role count distinct and some tool calls. */
const countedMessages: Readings = {
  ...seed,
  messageCounts: { total: 12_345, user: 7, assistant: 32, toolCalls: 5, toolResults: 27 },
};

test("each message count writes a whole number, and the format carries the noun", () => {
  assert.equal(rendered("model", "$totalMessages", { readings: countedMessages }), "12345",
    "the whole count pi's report writes");
  assert.equal(rendered("model", "$userMessages", { readings: countedMessages }), "7");
  assert.equal(rendered("model", "$assistantMessages", { readings: countedMessages }), "32");
  assert.equal(rendered("model", "$toolCalls", { readings: countedMessages }), "5");
  assert.equal(rendered("model", "$toolResults", { readings: countedMessages }), "27");
  assert.equal(rendered("model", "Msgs: $totalMessages", { readings: countedMessages }), "Msgs: 12345",
    "the format carries the word and the variable the number");
  assert.equal(rendered("model", "$totalMessages|group", { readings: countedMessages, locale: "en-US" }), "12,345",
    "a number modifier formats the count it carries");
});

test("a session with nothing counted renders 0, not unknown", () => {
  assert.equal(rendered("model", "$totalMessages"), "0", "a count of nothing is zero and not unknown");
});

// ---- The report's Input, Uncached and cached figures (statusline, "The report's Input, Uncached and
// cached figures are variables") -------------------------------------------------------------------

/** The screenshot's session: 78 input, 1,194,559 cache-read and 87,412 cache-write tokens. */
const reportTotals = (): Readings => ({
  ...seed,
  totals: { input: 78, output: 10_299, cacheRead: 1_194_559, cacheWrite: 87_412, cost: 0.42 },
});

test("pi's Input is a new name beside Jefferson's input count", () => {
  const readings = reportTotals();
  assert.equal(rendered("tokens", "$promptTokens", { readings }), "1.3M", "the two sums are compact counts");
  assert.equal(SHIPPED.variables.promptTokens?.number?.(readings), 1_282_049, "and carry the number they show");
  assert.equal(rendered("tokens", "$inputTokens", { readings }), "78", "the old name keeps its meaning");
  assert.equal(rendered("tokens", "$uncachedTokens", { readings }), "87.5k", "input plus cache-write");
});

test("the cached percentage and its number", () => {
  const readings = reportTotals();
  assert.equal(rendered("tokens", "$cachedPercent", { readings }), "93.2%");
  const number = SHIPPED.variables.cachedPercent?.number?.(readings);
  assert.ok(typeof number === "number" && Math.abs(number - (1_194_559 / 1_282_049) * 100) < 1e-9,
    "the number is the unrounded ratio on the 0-100 scale");
  assert.equal(rendered("tokens", "$cachedPercent|round", { readings, locale: "en-US" }), "93",
    "so a number modifier reads it as the percentage it is");
  assert.equal(stripTerminalSequences(rendered("context", "$bar(cachedPercent)", { readings, width: 10 })), "█████████░",
    "and a bar of the hit rate fills to it");
});

test("before the first response the percentage is unknown, so the row renders nothing", () => {
  const fresh: Readings = { ...seed, totals: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 } };
  assert.equal(rendered("tokens", "$cachedPercent", { readings: fresh, label: "Tokens:" }), "",
    "a ratio with nothing under it is unknown, and the label goes with the value");
  assert.equal(rendered("tokens", "$promptTokens $uncachedTokens", { readings: fresh }), "0 0",
    "a sum of nothing is zero, so only the percentage is unknown");
});

test("no cache activity still reads 0.0%, because a variable has no hidden state", () => {
  const uncached: Readings = { ...seed, totals: { input: 100, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 } };
  assert.equal(rendered("tokens", "$cachedPercent", { readings: uncached }), "0.0%");
});

test("each derived figure counts from the latest instant of the totals it reads", () => {
  const readings: Readings = {
    ...reportTotals(),
    instants: { ...zeroInstants, inputTokens: 100, cacheWriteTokens: 100, cacheReadTokens: 500 },
  };
  const changedAt = (name: string): number | undefined => SHIPPED.variables[name]?.changedAt?.(readings);
  assert.equal(changedAt("promptTokens"), 500, "the cache-read total is the latest of its three");
  assert.equal(changedAt("cachedPercent"), 500);
  assert.equal(changedAt("uncachedTokens"), 100, "input and cache-write did not move");
});

// ---- The cache re-billing (statusline, "The cache re-billing is variables") ------------------------

/** A session whose misses came to $0.0512, 10,697 tokens and three misses. */
const rebilled: Readings = { ...seed, cacheRebilling: { cost: 0.0512, tokens: 10_697, misses: 3 } };

test("the re-billing writes $cost's dollars text, a compact count and a whole number", () => {
  assert.equal(rendered("cost", "$rebilledCost $rebilledTokens $cacheMisses", { readings: seed }), "$0.000 0 0",
    "a session with no miss shows all three zeros");
  assert.equal(rendered("cost", "$rebilledCost $rebilledTokens $cacheMisses", { readings: rebilled }), "$0.051 10.7k 3");
  assert.equal(rendered("cost", "$rebilledCost|decimal", { readings: rebilled, locale: "en-US" }), "0.05",
    "a number modifier formats the number, not the text $cost writes");
});

test("a figure pi's report would hide still reads its own text", () => {
  const tiny: Readings = { ...seed, cacheRebilling: { cost: 0.00004, tokens: 20_000, misses: 1 } };
  assert.equal(rendered("cost", "$rebilledCost", { readings: tiny }), "$0.000",
    "pi hides the dollar part of its report there, and a variable has no hidden state");
});

test("all eleven new names carry a number and an instant, and no number reads a sibling's figure", () => {
  // Every figure distinct, so a number reading the wrong field of its own group fails here.
  const readings: Readings = {
    ...seed,
    totals: { input: 78, output: 10_299, cacheRead: 1_194_559, cacheWrite: 87_412, cost: 0.42 },
    messageCounts: { total: 12_345, user: 7, assistant: 32, toolCalls: 5, toolResults: 27 },
    cacheRebilling: { cost: 0.0512, tokens: 10_697, misses: 3 },
  };
  const figures: Array<[string, number]> = [
    ["totalMessages", 12_345], ["userMessages", 7], ["assistantMessages", 32], ["toolCalls", 5], ["toolResults", 27],
    ["promptTokens", 1_282_049], ["cachedPercent", (1_194_559 / 1_282_049) * 100], ["uncachedTokens", 87_490],
    ["rebilledCost", 0.0512], ["rebilledTokens", 10_697], ["cacheMisses", 3],
  ];
  for (const [name, figure] of figures) {
    const variable = SHIPPED.variables[name];
    assert.ok(variable !== undefined, `${name} is in the shared set`);
    assert.equal(typeof variable.changedAt, "function", `${name} hands out its instant`);
    assert.notEqual(variable.text?.(readings), undefined, `${name} writes a text`);
    const number = variable.number?.(readings);
    assert.ok(typeof number === "number" && Math.abs(number - figure) < 1e-9, `${name} answers ${figure}, got ${number}`);
  }
});

// ---- The turn variables: the latest response's counts, their sum, and the label a blanked one takes
// (statusline delta, "Five turn versions of the token totals") -------------------------------------

/** A latest response holding the four counts, over `seed`'s session. */
const responseOf = (input: number, output: number, cacheRead: number, cacheWrite: number): Readings =>
  ({ ...seed, latestResponseUsage: { input, output, cacheRead, cacheWrite } });

test("a turn total blanks its instrument before the session's first response, label included", () => {
  assert.equal(rendered("tokens", "$turnTotalTokens", { label: "Turn:", readings: { ...seed, latestResponseUsage: undefined } }),
    "", "only a variable the format names can blank it, and the label goes with the value");
  assert.equal(rendered("tokens", "$turnTotalTokens", { label: "Turn:", readings: responseOf(100_000, 18_000, 0, 0) }),
    "Turn: 118k", "and the label returns with the value");
});

test("a turn total's number, formatted", () => {
  assert.equal(rendered("tokens", "$turnTotalTokens|group", {
    readings: responseOf(100_000, 17_986, 0, 0), locale: "en-US",
  }), "117,986", "the sum carries the number it shows");
});

test("each token count's number is its own count, and each sum's number adds all four", () => {
  // Four distinct counts in every field, so a number that reads the wrong field or a sum that leaves
  // one out renders a different string (design D4; statusline "The tokens instrument" and "Five turn
  // versions of the token totals").
  const readings: Readings = {
    ...seed,
    totals: { input: 1_001, output: 20_002, cacheRead: 300_003, cacheWrite: 4_000_004, cost: 0 },
    latestResponseUsage: { input: 5_005, output: 60_006, cacheRead: 700_007, cacheWrite: 8_000_008 },
  };
  assert.equal(rendered("tokens",
    "$inputTokens|group $outputTokens|group $cacheReadTokens|group $cacheWriteTokens|group $totalTokens|group",
    { readings, locale: "en-US" }), "1,001 20,002 300,003 4,000,004 4,321,010", "the session's");
  assert.equal(rendered("tokens",
    "$turnInputTokens|group $turnOutputTokens|group $turnCacheReadTokens|group $turnCacheWriteTokens|group $turnTotalTokens|group",
    { readings, locale: "en-US" }), "5,005 60,006 700,007 8,000,008 8,765,026", "the latest response's");
});

test("a turn total times from the latest change among the four counts it adds", () => {
  // The output changed at 10,000 ms and the other three at the store's creation, so the sum counts
  // from the output's change and the input's own piece counts from its own.
  const readings: Readings = {
    ...responseOf(10, 20, 0, 0),
    instants: { ...zeroInstants, turnOutputTokens: 10_000 },
  };
  assert.equal(rendered(llm, "$timed(turnTotalTokens, 5)", { readings: { ...readings, sampledAt: 12_000 } }), "30",
    "two seconds after the output changed, the sum shows the new total");
  assert.equal(rendered(llm, "$timed(turnTotalTokens, 5)", { readings: { ...readings, sampledAt: 15_000 } }), "",
    "five seconds after that change it hides");
  assert.equal(rendered(llm, "$timed(turnInputTokens, 5)", { readings: { ...readings, sampledAt: 12_000 } }), "",
    "the input's own count did not change, so its piece does not show again");
});

test("A21 the drawing applies the fill it is handed unchanged, and chooses no colour", async () => {
  const { drawBar } = await import("../extensions/jefferson/components/visuals/bar.ts");
  const style: ThemeStyle = { bold: true };
  const fill: ThemeStyle = { fg: "accent", bg: "selectedBg" };
  for (const percent of [0, 25, 50, 69.9, 70, 90, 100] as const) {
    const [filled, track] = drawBar(10, percent, style, fill);
    assert.deepEqual(filled.style, { ...style, ...fill }, String(percent));
    assert.deepEqual(track.style, { ...style, dim: true }, "the fill never reaches the track");
  }
  assert.deepEqual(drawBar(10, 50, style, {})[0].style, style, "an empty fill is the style it was handed");
});

test("percentDrawn is the one clamp: no number is 0, and out of range is clamped", async () => {
  const { percentDrawn } = await import("../extensions/jefferson/components/visuals/bar.ts");
  assert.equal(percentDrawn(150), 100);
  for (const reading of [-5, NaN, Infinity, -Infinity, "50", null, undefined]) {
    assert.equal(percentDrawn(reading), 0, String(reading));
  }
  for (const reading of [0, 43.2, 100]) assert.equal(percentDrawn(reading), reading, String(reading));
});

test("A second bar in one format", () => {
  for (const [format, second] of [
    ["$bar(contextPercent) $bar(contextTokens)", "$bar(contextTokens)"],
    ["$bar(contextPercent) $bar(contextPercent)", "$bar(contextPercent)"],
    ["$bar(contextPercent) $bar(cost * 100)", "$bar(cost * 100)"],
  ] as const) {
    assert.throws(() => parseFormat(set, format, fgCheck),
      { message: `format draws a second bar: "${second}"` }, format);
  }
});

test("FA-B4 a second bar in one state's formats is refused, and one calculation across states is not", () => {
  // The same calculation in a state's `format` and in another state's `active` is one bar; a second,
  // different one there is the inspector's refusal (design, "The bar"; statusline's two-bar rows).
  const shared = inspectFormats(stateFormats([{
    format: parseFormat(set, "$bar(50 + 50)", fgCheck),
    active: parseFormat(set, "$bar(50 + 50)", fgCheck),
  }]), set);
  assert.equal("refused" in shared, false);
  const different = inspectFormats(stateFormats([{
    format: parseFormat(set, "$bar(50 + 50)", fgCheck),
    active: parseFormat(set, "$bar(100)", fgCheck),
  }]), set);
  assert.deepEqual(different, { refused: "second-bar", second: "$bar(100)" });
});

test("S4a A bare bar", () => {
  assert.throws(() => parseFormat(set, "$contextPercent $bar", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar"; a bar is written $bar(name) or $bar(calculation)' });
});

test("S4b a bar followed by whitespace and no parenthesis quotes its own name", () => {
  // Only a space before a real `(` is the space-before shape, whose quote runs to the `)`. A `$bar`
  // followed by anything else still quotes `$bar`, as it did before the change, so a long format's
  // tail never lands in the warning.
  for (const format of ["$contextPercent $bar foo", "$bar  x"]) {
    assert.throws(() => parseFormat(set, format, fgCheck),
      { message: 'format writes a bar it cannot read: "$bar"; a bar is written $bar(name) or $bar(calculation)' }, format);
  }
});

test("An empty argument", () => {
  assert.throws(() => parseFormat(set, "$bar()", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar()"; a bar is written $bar(name) or $bar(calculation)' });
});

test("An unclosed argument", () => {
  assert.throws(() => parseFormat(set, "$bar(contextPercent", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar(contextPercent"; a bar is written $bar(name) or $bar(calculation)' });
});

test("A space inside the argument", () => {
  // Whitespace between the tokens is free, so `$bar( contextPercent )` is the same bar as
  // `$bar(contextPercent)`; a space between the name and its `(` is still a shape the bar refuses,
  // and it quotes the piece it wrote rather than the name alone.
  assert.equal(parseFormat(set, "$bar( contextPercent )", fgCheck).bar?.key, "contextPercent");
  assert.throws(() => parseFormat(set, "$bar (contextPercent)", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar (contextPercent)"; a bar is written $bar(name) or $bar(calculation)' });
});

test("Two arguments", () => {
  assert.throws(() => parseFormat(set, "$bar(a,b)", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar(a,b)"; a bar is written $bar(name) or $bar(calculation)' });
});

test("$bar draws the calculation it writes and the inspector reports it", () => {
  const one = parseFormat(set, "$contextPercent $bar(contextPercent)", fgCheck);
  assert.deepEqual(one.names, ["contextPercent"]);
  assert.deepEqual(one.bar, { tokens: [{ kind: "name", name: "contextPercent" }], key: "contextPercent", written: "$bar(contextPercent)" });
  assert.deepEqual(inspectFormats([one], set), { names: ["contextPercent"], bar: one.bar, composed: undefined });
});

test("the inspector reports a second bar as a refusal and quotes the second call", () => {
  const top = parseFormat(set, "$contextPercent $bar(contextPercent)", fgCheck);
  const threshold = parseFormat(set, "$contextPercent $bar(contextTokens)", fgCheck);
  const answer = inspectFormats([top, threshold], set);
  assert.deepEqual(answer, { refused: "second-bar", second: "$bar(contextTokens)" });
});

test("J6 the inspector counts a second bar across a state's formats", () => {
  // A second bar across the two states: the instrument has one bar whatever state's text renders, so
  // a bar in `active` beside one in `format` is the same fault (design D7).
  const answer = inspectFormats(stateFormats([{
    format: parseFormat(set, "$contextPercent $bar(contextPercent)", fgCheck),
    active: parseFormat(set, "$bar(contextTokens)", fgCheck),
  }]), set);
  assert.deepEqual(answer, { refused: "second-bar", second: "$bar(contextTokens)" });
});

test("J7 the inspector counts a second composed variable across a state's formats", () => {
  // A second composed variable across the two states, counted as the two inside one format are:
  // the instrument composes one variable whatever state's text renders (design D7).
  const lookup = providerLookup({
    state: { composed: { select: () => "busy", values: {}, formats: { busy: "Working" } } },
  });
  const answer = inspectFormats(stateFormats([{
    format: parseFormat(lookup, "$notice", fgCheck),
    active: parseFormat(lookup, "$taiknr.state", fgCheck),
  }]), lookup);
  assert.deepEqual(answer, { refused: "second-composed", second: "$taiknr.state" });
});

test("the inspector names the composed variable a format writes", () => {
  const answer = inspectFormats([parseFormat(set, "$notice", fgCheck)], set);
  assert.deepEqual(answer, { names: ["notice"], bar: undefined, composed: "notice" });
});

test("providerNameFault is the one home of the provider name rules", () => {
  const unknown = answering({});
  assert.equal(providerNameFault([parseFormat(unknown, "$taiknr.spent", fgCheck)], unknown, ["taiknr"]),
    "names $taiknr.spent, which taiknr does not provide");
  assert.equal(providerNameFault([parseFormat(unknown, "$other.x", fgCheck)], unknown, ["taiknr"]), undefined);
  assert.equal(providerNameFault([parseFormat(unknown, "$bar(taiknr.spent)", fgCheck)], unknown, ["taiknr"]),
    "names $taiknr.spent, which taiknr does not provide");
  const declared = answering({
    "taiknr.saved": { kind: "known", full: "taiknr.saved", variable: { text: () => "x", forms: { short: () => "s" } } },
  });
  assert.equal(providerNameFault([parseFormat(declared, "$taiknr.saved|short", fgCheck)], declared, ["taiknr"]), undefined);
  assert.equal(providerNameFault([parseFormat(declared, "$taiknr.saved|toString", fgCheck)], declared, ["taiknr"]),
    "puts |toString after $taiknr.saved, which is no form taiknr declares for it, no modifier and no colour of the theme");
  const pending = answering({ "taiknr.saved": { kind: "pending", namespace: "taiknr" } });
  assert.equal(providerNameFault([parseFormat(pending, "$taiknr.saved", fgCheck)], pending, ["taiknr"]), undefined);
});

test("S5a A number below 0", () => {
  // The one normaliser clamps, so the state and the track read one number: below 0 draws an empty
  // track and the state at 0 is the one in force (design D7).
  const drawn = stripTerminalSequences(rendered("context", "$bar(contextPercent)",
    { readings: { ...seed, contextUsage: { tokens: 0, percent: -5, contextWindow: 200000 } } }));
  assert.equal(drawn, "░".repeat(80));
});

test("S5b A NaN reading", () => {
  // A reading that is no number draws empty rather than throwing: the drawing never sees `NaN`.
  const drawn = stripTerminalSequences(rendered("context", "$bar(contextPercent)",
    { readings: { ...seed, contextUsage: { tokens: 0, percent: Number.NaN, contextWindow: 200000 } } }));
  assert.equal(drawn, "░".repeat(80));
});

test("S5c A number above 100", () => {
  // Above 100 the track fills whole, and nothing is drawn past the cell's width.
  const drawn = stripTerminalSequences(rendered("context", "$bar(contextPercent)",
    { readings: { ...seed, contextUsage: { tokens: 0, percent: 150, contextWindow: 200000 } } }));
  assert.equal(drawn, "█".repeat(80));
});

// ---- Number modifiers: the table, the refusals, the chain by kind (design D1–D11; the statusline
// delta's number requirements) -------------------------------------------------------------------

/** The session B1's count cases render: a total, and a cost with three decimals in its own text. */
const totalsOf = (input: number, cost = 0) => ({ input, output: 0, cacheRead: 0, cacheWrite: 0, cost });
const counted: Readings = { ...seed, totals: totalsOf(117986, 0.0973) };

/** A provider's variables, handed in as the set a case reads through `rendered`'s own lookup. */
function providerLookup(variables: Readonly<Record<string, InternalVariable>>): VariableLookup {
  return lookupWith({}, { taiknr: variables });
}

// ---- The texts more than one datum group writes (design D7) --------------------------------------

test("F2 the shared number texts each write one rule", async () => {
  const texts = await import("../extensions/jefferson/components/variables/number-text.ts");
  assert.equal(texts.dollarsText(0.0512), "$0.051", "the dollars text $cost writes, to three decimals");
  assert.equal(texts.percentText(43.2), "43.2%", "the one-decimal-and-% text $contextPercent writes");
});

test("B1 a number modifier formats the number, never the text", () => {
  assert.equal(rendered("tokens", "$totalTokens|group", { readings: counted, locale: "en-US" }), "117,986",
    "a count, formatted");
  assert.equal(rendered("cost", "$cost|decimal", { readings: counted, locale: "en-US" }), "0.10",
    "the number, not the text: the variable's own text is $0.097");
  assert.equal(rendered("context", "$contextPercent|round", { locale: "en-US" }), "43",
    "a percentage the variable already writes as text");
  assert.equal(rendered("tokens", "$totalTokens|round", {
    readings: { ...counted, totals: totalsOf(117986.6) }, locale: "en-US",
  }), "117987", "no other modifier groups either");
  assert.equal(rendered("context", "$contextTokens|compact", {
    readings: { ...counted, contextUsage: { tokens: 117986, percent: 43.2, contextWindow: 200000 } }, locale: "en-US",
  }), "118K", "a notation writes its own pattern");
  assert.equal(rendered("tokens", "$totalTokens $totalTokens|group", { readings: counted, locale: "en-US" }),
    "118k 117,986", "one piece keeps the text the variable handed out, the other formats the number");
  assert.equal(rendered("tokens", "$totalTokens|compact $totalTokens|group", { readings: counted, locale: "en-US" }),
    "118K 117,986", "and a chain's own name reaches only its own piece");
});

test("B2 a form and a number modifier compose", () => {
  const savings = providerLookup({ saved: { text: () => "$4.10", forms: { short: () => "$4" }, number: () => 4.1 } });
  assert.equal(rendered("tokens", "$taiknr.saved|short|decimal", { lookup: savings, locale: "en-US" }), "4.10",
    "the number modifier formats the number the variable carries, not the form's text");
  assert.equal(rendered("path", "$path|relative|group", {
    readings: { ...seed, cwd: "/a/b", home: "/a" }, locale: "en-US",
  }), "~/b", "a form on a variable whose number is absent is the form's own text");
});

test("B3 a form written after a number modifier is refused", () => {
  assert.throws(() => parseFormat(set, "$path|group|relative", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|relative"',
  }, "$path|group|relative");
  const savings = providerLookup({ saved: { text: () => "$4.10", forms: { short: () => "$4" } } });
  assert.throws(() => parseFormat(savings, "$taiknr.saved|compact|short", fgCheck), {
    message: 'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|short"',
  }, "$taiknr.saved|compact|short");
});

test("B4 a chain applies its modifiers by kind, not as written", () => {
  const theme = fakeTheme();
  assert.equal(rendered("context", "$contextPercent|percent|sign", { locale: "en-US" }), "+43.2%", "as written");
  assert.equal(rendered("context", "$contextPercent|sign|percent", { locale: "en-US" }), "+43.2%", "and the other way round");
  assert.equal(rendered("tokens", "$totalTokens|accent|group", { readings: counted, locale: "en-US", theme }),
    theme.style("117,986", { fg: "accent" }), "a colour written before a number modifier");
  assert.equal(rendered("tokens", "$totalTokens|bold|group", { readings: counted, locale: "en-US", theme }),
    theme.style("117,986", { bold: true }), "a style written before one");
  assert.equal(rendered("tokens", "$totalTokens|compact|upper", { readings: counted, locale: "en-US" }), "118K",
    "a mutation after a short compaction");
  assert.equal(rendered("tokens", "$totalTokens|long|upper", { readings: counted, locale: "en-US" }), "118 THOUSAND",
    "a mutation after a long compaction");
  assert.equal(stripTerminalSequences(rendered("thinking", "$thinking|upper|lower", {
    readings: { ...seed, thinkingLevel: "high" },
  })), "high", "two mutations keep the order written");
  assert.equal(rendered("model", "$model|upper|group"), "CLAUDE-OPUS-4",
    "a number modifier that does nothing beside a mutation leaves the mutation its work");
});

test("B5 two number formattings that cannot both apply are refused, naming both", () => {
  const refusal = (format: string, detail: string): void => {
    assert.throws(() => parseFormat(set, format, fgCheck), { message: `format cannot apply ${detail}` }, format);
  };
  refusal("$cost|percent|currency", "|percent and |currency: a chain takes at most one style");
  refusal("$cost|bytes|duration", "|bytes and |duration: a chain takes at most one style");
  refusal("$cost|compact|long", "|compact and |long: a chain takes at most one notation");
  refusal("$cost|round|decimal", "|round and |decimal: a chain takes at most one digit count");
  refusal("$cost|duration|compact",
    "|duration and |compact: duration splits its own number and a notation would scale it again");
  refusal("$cost|long|duration",
    "|long and |duration: duration splits its own number and a notation would scale it again");
  refusal("$cost|bytes|compact|accounting",
    "|bytes and |compact: bytes scales its own number and a notation would scale it again");
  refusal("$cost|accounting|compact", "|accounting and |compact: the platform writes no parentheses beside a notation");
  refusal("$cost|accounting|percent", "|accounting and |percent: accounting is written beside |currency or beside no style");
  refusal("$cost|percent|accounting", "|percent and |accounting: accounting is written beside |currency or beside no style");
  // Whatever its subject: a variable that carries no number, literal text, and a timed piece.
  refusal("$model|percent|currency", "|percent and |currency: a chain takes at most one style");
  refusal("via|percent|currency $model", "|percent and |currency: a chain takes at most one style");
  refusal("$timed(contextPercent, 5)|percent|currency", "|percent and |currency: a chain takes at most one style");
});

test("B6 everything else composes", () => {
  assert.equal(rendered("cost", "$cost|currency|compact", { readings: { ...seed, totals: totalsOf(0, 117986) }, locale: "en-US" }),
    "$118K", "a style and a notation");
  assert.equal(rendered("cost", "$cost|decimal|percent", { readings: { ...seed, totals: totalsOf(0, 43.2) }, locale: "en-US" }),
    "43.20%", "a digit count and a style");
  assert.equal(rendered("cost", "$cost|sign|accounting", { readings: { ...seed, totals: totalsOf(0, 5) }, locale: "en-US" }),
    "+5.00", "sign beside accounting");
  assert.equal(rendered("cost", "$cost|accounting|sign", { readings: { ...seed, totals: totalsOf(0, -5) }, locale: "en-US" }),
    "(5.00)", "and the same written the other way round");
  assert.equal(rendered("cost", "$cost|round|round", { readings: { ...seed, totals: totalsOf(0, 43.2) }, locale: "en-US" }),
    "43", "a name written twice is no clash");
  assert.equal(rendered("tokens", "$totalTokens|compact|group", { readings: { ...seed, totals: totalsOf(1234) }, locale: "de-DE" }),
    "1.234", "a notation grouped on request");
});

test("B7 a number modifier on a value that has no number is ignored", () => {
  assert.equal(rendered("model", "$model|group", { locale: "en-US" }), "claude-opus-4", "a variable that carries no number");
  assert.equal(rendered("context", "$contextTokens|group", { readings: pressure(null), locale: "en-US" }), "?",
    "a number the store has not reported: the variable's own text");
  assert.equal(rendered("model", "via|round $model", { locale: "en-US" }), "via claude-opus-4", "literal text");
  assert.equal(rendered("model", "1234|group", { locale: "en-US" }), "1234", "literal digits, with no number parsed out");
  assert.equal(rendered("model", "$taiknr.note|group", { lookup: providerLookup({ note: { text: () => "$4.10" } }), locale: "en-US" }),
    "$4.10", "a provider's variable with no number");
});

test("B8 a number modifier cannot make known what the text leaves unknown", () => {
  const x = providerLookup({ x: { text: () => undefined, number: () => 5 } });
  assert.equal(rendered("model", "$taiknr.x|group", { lookup: x, locale: "en-US" }), "",
    "a known number beside an unknown text renders nothing, label included");
  assert.equal(rendered("thinking", "$thinking|group", { readings: { ...seed, thinkingLevel: undefined }, locale: "en-US" }), "",
    "an unknown level");
});

test("B9 a Boolean is not a number", () => {
  const flag = providerLookup({ recallRunning: { text: () => "deciding", number: () => 1, isBoolean: () => true } });
  assert.equal(rendered("model", "$taiknr.recallRunning|round", { lookup: flag, locale: "en-US" }), "deciding",
    "a flag's 1 is no number a modifier formats");
});

test("B10 a number modifier changes the value's text alone", () => {
  const theme = fakeTheme();
  // The colour answers only for the text the variable handed out, so a colour handed the formatted
  // number instead answers nothing and the assertion below fails.
  const saved = providerLookup({
    saved: { text: () => "$4.10", number: () => 4.1, foreground: value => value === "$4.10" ? "warning" : undefined },
  });
  assert.equal(rendered("tokens", "$taiknr.saved|group", { lookup: saved, locale: "en-US", theme }),
    theme.style("4.1", { fg: "warning" }), "the colour still reads the text the variable handed out");
  assert.equal(rendered("context", "$contextPercent|percent $bar(contextPercent)", { width: 20, locale: "en-US", theme }),
    "43.2% " + "█".repeat(6) + theme.style("░".repeat(8), { dim: true }), "a bar beside a formatted number");
});

test("B11 a modifier on the width-taking variable is refused", () => {
  for (const name of ["round", "percent", "group"]) {
    assert.throws(() => parseFormat(set, `$bar(contextPercent)|${name}`, fgCheck),
      { message: `format puts a modifier on "$bar(contextPercent)": "|${name}"` }, name);
  }
});

test("B12 a number modifier after a timed piece formats its number, and the piece still hides", () => {
  const showing = { ...seed, sampledAt: 4_999 } as Readings;
  assert.equal(rendered(llm, "$timed(contextPercent, 5)|round", { readings: showing, locale: "en-US" }), "43",
    "a rounded timed piece");
  assert.equal(rendered(llm, "$model $timed(contextPercent, 5)|round", {
    label: "LLM:", readings: { ...showing, sampledAt: 5_000 }, locale: "en-US",
  }), "LLM: claude-opus-4", "the piece hides at its instant and the rest of the format and the label stay");
});

test("B13 every chain the parser accepts renders text, in every locale and with none", () => {
  const names = ["group", "compact", "long", "currency", "percent", "bytes", "duration", "round", "decimal", "sign", "accounting"];
  const accepted: FormatSegment[][] = [];
  for (let mask = 1; mask < 1 << names.length; mask++) {
    const chain = names.filter((_, index) => (mask & (1 << index)) !== 0).map(name => `|${name}`).join("");
    try {
      accepted.push(parseFormat(set, `$totalTokens${chain}`, fgCheck).segments);
    } catch {
      // A chain that cannot apply is refused when the format is parsed, which is B5's to prove.
    }
  }
  assert.equal(accepted.length, 155, "the subsets that can apply number 155; the empty one writes no number modifier");
  for (const segments of accepted) {
    for (const value of [0, -0, 2.675, 1e-7, 1e21, Number.MAX_VALUE]) {
      const readings = { ...seed, totals: totalsOf(value) } as Readings;
      for (const locale of ["en-US", "de-DE", "ar-EG", undefined]) {
        const text = resolveFormat(set, segments, {}, readings, 80, fakeTheme(), {
          labelCount: 0, ...(locale === undefined ? {} : { locale }),
        }).text;
        const where = `${JSON.stringify(segments)} on ${value} in ${locale ?? "no locale"}`;
        assert.equal(typeof text, "string", where);
        assert.equal(text.includes("NaN"), false, where);
      }
    }
  }
});

test("B14 a numeric reading that fails renders the text and records one fault", () => {
  const faults = createFaultLedger();
  const variables = adaptProvidedVariables("taiknr", {
    contextTokens: { text: () => "117.9k", number: () => { throw new Error("no reading"); } },
    saved: { text: () => "$4.10", number: () => Number.NaN },
  }, () => ({}), fault => faults.record(fault), () => undefined);
  const lookup = lookupWith({}, { taiknr: variables });
  for (const pass of [1, 2]) {
    assert.equal(rendered("tokens", "$taiknr.contextTokens|group", { lookup, locale: "en-US" }), "117.9k",
      `the text taiknr hands out renders, pass ${pass}`);
    assert.equal(rendered("tokens", "$taiknr.saved|group", { lookup, locale: "en-US" }), "$4.10",
      `a reading that answers NaN leaves the text too, pass ${pass}`);
  }
  const told: string[] = [];
  faults.open(message => told.push(message));
  assert.deepEqual(told, [
    "pi-jefferson: taiknr's variable contextTokens's number threw"
    + "; taiknr's variable saved's number returned a number, where a finite number or null is declared",
  ], "one fault per failing reading, recorded once under its own variable's scope");
});

test("B15 a digit count in a modifier's name is refused", () => {
  for (const name of ["decimal2", "round1"]) {
    assert.throws(() => parseFormat(set, `$cost|${name}`, fgCheck),
      { message: `format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|${name}"` }, name);
  }
});

test("B16 a provider's negative zero renders as zero", () => {
  const saved = providerLookup({ saved: { text: () => "$0.00", number: () => -0 } });
  assert.equal(rendered("tokens", "$taiknr.saved|group", { lookup: saved, locale: "en-US" }), "0",
    "no number renders as negative zero");
});

test("B17 a bar of a Boolean draws an empty track", () => {
  // A Boolean is no number, so the bar draws 0 and the state is chosen at 0: the track is empty and
  // no threshold's fill reaches it (owner-rulings.md R1; design, "The bar").
  const theme = fakeTheme();
  const flag = providerLookup({ recallRunning: { text: () => "deciding", number: () => 100, isBoolean: () => true } });
  assert.equal(rendered("context", "$bar(taiknr.recallRunning)", { lookup: flag, width: 10, theme }),
    theme.style("░".repeat(10), { dim: true }), "a Boolean is no number, so the track is empty");
});

test("B18 a form's text decides blanking, never the number beside it", () => {
  const saved = providerLookup({ saved: { text: () => undefined, forms: { short: () => undefined }, number: () => 4.1 } });
  assert.equal(rendered("tokens", "$taiknr.saved|short|group", { lookup: saved, locale: "en-US", label: "Saved:" }), "",
    "a number cannot rescue the text a form failed to hand out");
});

test("a format that writes a number modifier renders the same text at width 0 and at width 200", () => {
  const readings = { ...seed, totals: totalsOf(117986, 0.0973) };
  for (const format of [
    "$totalTokens|compact", "$contextPercent|percent", "$cost|currency|accounting",
    "$totalTokens|bytes", "$cost|duration",
  ]) {
    const narrow = rendered("tokens", format, { readings, width: 0, locale: "en-US" });
    const wide = rendered("tokens", format, { readings, width: 200, locale: "en-US" });
    assert.equal(narrow, wide, format);
    assert.notEqual(narrow, "", format);
  }
});

test("a number modifier with nothing before it is refused, as any modifier is", () => {
  assert.throws(() => parseFormat(set, "🧠 |round $model", fgCheck),
    { message: 'format has a modifier with nothing before it: "|round"' });
});

test("K2 the state at two widths", () => {
  // The same state is in force at width 0 and at 200, and nothing a state's text contains depends on
  // the width unless it fills (design D2; AGENTS.md's width-0 rule).
  const lookup = providerLookup({ recallRunning: { text: () => "deciding", isBoolean: () => true, booleanValue: () => true } });
  const declaration = named("model");
  const bound = instrumentBindings(fgCheck, lookup, () => {}, new Map([[declaration.name, {
    parsed: parseFormat(lookup, "$taiknr.recallRunning", fgCheck),
    active: parseFormat(lookup, "on call", fgCheck),
    inactive: parseFormat(lookup, "round over", fgCheck),
    label: "Recall:",
    flag: "taiknr.recallRunning",
  }]]))(declaration);
  const at = (width: number): string => stripTerminalSequences(bound.render(seed, width, fakeTheme())).trimEnd();
  assert.equal(at(0), at(200));
  assert.equal(at(0), "Recall: on call");
});

// ---- The modifier table's projection: one list of names, kinds and meanings (design D3) ---------

test("redgreen M5 listedModifiers answers the table's twenty entries, in table order, with their kinds and meanings", () => {
  // The reference's Modifiers section groups these, so the projection is the table's own order and
  // its own words: the oracle below is design D3's table written out, not read back from the code, so
  // a modifier added to the table appears in the section with no second list to keep in step.
  const oracle: ReadonlyArray<readonly [string, string, string]> = [
    ["bold", "attribute", "Adds the bold text attribute"],
    ["dim", "attribute", "Adds the dim (faint) attribute"],
    ["italic", "attribute", "Adds the italic text attribute"],
    ["underline", "attribute", "Adds the underline attribute"],
    ["inverse", "attribute", "Swaps foreground and background"],
    ["strikethrough", "attribute", "Adds the strikethrough attribute"],
    ["capitalize", "string", "Upper-cases the first character only"],
    ["upper", "string", "Upper-cases the whole value"],
    ["lower", "string", "Lower-cases the whole value"],
    ["group", "number", "Adds locale separators to a number"],
    ["compact", "number", "Short compact form of a number"],
    ["long", "number", "Long word form of a number"],
    ["currency", "number", "Formats US dollars in the locale"],
    ["percent", "number", "Formats a 0–100 number as %"],
    ["bytes", "number", "Formats bytes on a base-1000 scale"],
    ["duration", "number", "Formats seconds into d, h, m, s"],
    ["round", "number", "Rounds a number to nearest whole"],
    ["decimal", "number", "Fixes a number to two decimals"],
    ["sign", "number", "Shows + or - on a non-zero number"],
    ["accounting", "number", "Locale accounting form on a number"],
  ];
  const listed = listedModifiers();
  assert.deepEqual(listed.map(one => [one.name, one.kind, one.meaning]), oracle,
    "the table's twenty entries, in its own order, with their kinds and meanings");
  // A projection, not the table: an entry carries the three facts a reference line draws and none of
  // the payload a parse applies, so no `mutate`, `fills` or `style` reaches a reader.
  for (const one of listed) assert.deepEqual(Object.keys(one).sort(), ["kind", "meaning", "name"], one.name);
  // Every meaning is one line a column can draw: non-empty, and inside the width the design caps.
  for (const one of listed) {
    assert.notEqual(one.meaning.trim(), "", `${one.name} carries a meaning`);
    assert.ok(visibleWidth(one.meaning) <= 40, `${one.name}'s meaning is ${visibleWidth(one.meaning)} columns`);
  }
  // A fresh projection each call, so a reader that sorts or splices what it was handed cannot change
  // what the next frame reads.
  const first = listedModifiers() as unknown as Array<{ name: string }>;
  first.push({ name: "invented" });
  assert.deepEqual(listedModifiers().map(one => one.name), oracle.map(([name]) => name));
});

/** A parse the tables below expect to refuse, and the one sentence it earns. */
function refused(format: string, message: string, lookup: VariableLookup = set): void {
  assert.throws(() => parseFormat(lookup, format, fgCheck), { message }, format);
}

test("FA-A7 every malformed calculation carries its own sentence", () => {
  // The design's refusal table, row for row, each piece quoted by `JSON.stringify` as every format
  // refusal's quote is: the piece from `$` to its first `)`, or to the format's end.
  const rows: ReadonlyArray<readonly [string, string]> = [
    ["$calc()", 'format writes an empty calculation: "$calc()"'],
    ["$calc (2 + 2)", 'format puts a space before a calculation: "$calc (2 + 2)"'],
    ["$calc(2 ^ 3)", 'format writes an operator a calculation does not have: "$calc(2 ^ 3)"'],
    ["$calc(5 % 2)", 'format writes an operator a calculation does not have: "$calc(5 % 2)"'],
    ["$calc((1 + 2))", 'format writes parentheses inside a calculation: "$calc((1 + 2)"'],
    ["$calc(-1 + 2)", 'format writes a minus with nothing before it: "$calc(-1 + 2)"'],
    ["$calc(* 2)", 'format starts a calculation with an operator: "$calc(* 2)"'],
    ["$calc(1 +)", 'format ends a calculation with an operator: "$calc(1 +)"'],
    ["$calc(1 + * 2)", 'format writes two operators in a row: "$calc(1 + * 2)"'],
    ["$calc(1 2)", 'format writes two operands with no operator: "$calc(1 2)"'],
    ["$calc(a b)", 'format writes two operands with no operator: "$calc(a b)"'],
    ["$calc(1, 2)", 'format writes a comma inside a calculation: "$calc(1, 2)"'],
    ["$calc($contextTokens)", 'format writes a dollar sign inside a calculation: "$calc($contextTokens)"'],
    ["$calc(a\\b)", 'format writes a backslash inside a calculation: "$calc(a\\\\b)"'],
    ["$calc(path|relative)", 'format puts a modifier inside a calculation: "$calc(path|relative)"'],
    ["$calc(contextTokens|group)", 'format puts a modifier inside a calculation: "$calc(contextTokens|group)"'],
    ["$calc(.5)", 'format writes a decimal mark with no digit beside it: "$calc(.5)"'],
    ["$calc(5.)", 'format writes a decimal mark with no digit beside it: "$calc(5.)"'],
    ["$calc(taiknr._saved * 2)", 'format writes a dot no name takes: "$calc(taiknr._saved * 2)"'],
    ["$calc(x.)", 'format writes a dot no name takes: "$calc(x.)"'],
    ["$calc(cost × 100)", 'format writes a character a calculation does not read (U+00D7): "$calc(cost × 100)"'],
    ["$calc(a = b)", 'format writes a character a calculation does not read (U+003D): "$calc(a = b)"'],
    ["$calc(contextTökens)", 'format writes a character a calculation does not read (U+00F6): "$calc(contextTökens)"'],
    ["$calc(cost*\u200b100)", 'format writes a character a calculation does not read (U+200B): "$calc(cost*\u200b100)"'],
    ["$calc(😀 + 1)", 'format writes a character a calculation does not read (U+1F600): "$calc(😀 + 1)"'],
    ["$calc(1 + 2", 'format never closes a calculation: "$calc(1 + 2"'],
    ["$calc(contextTokens / 0)", 'format divides by zero: "$calc(contextTokens / 0)"'],
    ["$calc(contextTokens / 0.0)", 'format divides by zero: "$calc(contextTokens / 0.0)"'],
    ["$calc(contextTokens / 00)", 'format divides by zero: "$calc(contextTokens / 00)"'],
    // A fraction too small for a double reads as 0, so it takes the zero-divisor sentence.
    [`$calc(1 / 0.${"0".repeat(400)}1)`, `format divides by zero: ${JSON.stringify(`$calc(1 / 0.${"0".repeat(400)}1)`)}`],
    // A `1` and 308 zeros is 1e308 and loads; a `2` and 308 zeros is not finite and is refused.
    [`$calc(contextTokens * 2${"0".repeat(308)})`,
      `format writes a number too large to calculate with: ${JSON.stringify(`$calc(contextTokens * 2${"0".repeat(308)})`)}`],
    ["$calc", 'format names a variable Jefferson does not provide: "$calc"'],
    ["$calc(nosuch + 1)", 'format names a variable Jefferson does not provide: "$nosuch"'],
    ["$calc(2x)", 'format names a variable Jefferson does not provide: "$2x"'],
    ["$calc(1e3)", 'format names a variable Jefferson does not provide: "$1e3"'],
    ["$calc(0x10)", 'format names a variable Jefferson does not provide: "$0x10"'],
    ["$calc(1.5.3 + 1)", 'format names a variable more than one namespace deep: "$1.5.3"'],
  ];
  for (const [format, sentence] of rows) refused(format, sentence);
  // The six pieces the design's "Which sentence a piece gets" names, each with its own sentence: the
  // first fault the three passes find is the one reported.
  refused("$calc(1 * -2)", 'format writes two operators in a row: "$calc(1 * -2)"');
  refused("$calc(-1 ^ 2)", 'format writes a minus with nothing before it: "$calc(-1 ^ 2)"');
  refused("$calc( )", 'format writes an empty calculation: "$calc( )"');
  refused("$calc(nosuch +)", 'format ends a calculation with an operator: "$calc(nosuch +)"');
  refused("$calc(nosuch / 0)", 'format names a variable Jefferson does not provide: "$nosuch"');
  refused("Use $calc (beta)", 'format puts a space before a calculation: "$calc (beta)"');
  // A timed piece refuses every shape but one name and seconds, as it does today, a calculation's
  // opening parenthesis included (owner-rulings.md R6; ruling 12).
  refused("$timed(contextTokens + 1, 5)",
    'format writes a timed piece it cannot read: "$timed(contextTokens + 1, 5)"; a timed piece is written $timed(name, seconds), with seconds a whole number from 1 to 60, written with no leading zero');
  refused("$timed($calc(2 + 2), 5)",
    'format writes a timed piece it cannot read: "$timed($calc(2 + 2)"; a timed piece is written $timed(name, seconds), with seconds a whole number from 1 to 60, written with no leading zero');
});

test("FA-A7 a digit-led token that is no number pends, exactly as it does after $", () => {
  // A token is classified once by the one name grammar, so `1.5x` is a name waiting on extension `1`
  // and reads the same in a calculation as it does in text (statusline, "A digit-led name that pends").
  const calculation = parseFormat(set, "$calc(1.5x)", fgCheck);
  assert.deepEqual(calculation.names, ["1.5x"]);
  assert.deepEqual(calculation.pending, ["1"]);
  const text = parseFormat(set, "$1.5x", fgCheck);
  assert.deepEqual(calculation.names, text.names);
  assert.deepEqual(calculation.pending, text.pending);
});

test("operator characters outside a calculation are literal text", () => {
  // The four characters divide, multiply and subtract only inside a piece, so every shipped format
  // that writes one outside it renders exactly what it did before (owner-rulings.md R6).
  assert.equal(rendered("context", "$contextPercent/$contextWindow", { width: 200 }), "43.2%/200k");
  assert.equal(rendered("context", "$contextTokens / $contextWindow * 100", { width: 200 }), "86.4k / 200k * 100");
  assert.equal(rendered("context", "$cost-$cost", { width: 200 }), "$0.000-$0.000");
});

test("FA-B9 providerNameFault names the operand a provider does not provide", () => {
  const unknown = answering({});
  assert.equal(providerNameFault([parseFormat(unknown, "$calc(taiknr.spent + 1)", fgCheck)], unknown, ["taiknr"]),
    "names $taiknr.spent, which taiknr does not provide");
});

// ---- The calculation's evaluator and its three answers ------------------------------------------

/** A provider set whose variables carry the numbers a calculation's answers turn on. */
const numbered = lookupWith({}, {
  taiknr: {
    saved: { text: () => "4.10", number: () => 4.1 },
    zero: { text: () => "0", number: () => 0 },
    big: { text: () => "1e308", number: () => 1e308 },
    recallRunning: { text: () => "deciding", number: () => 1, isBoolean: () => true },
  },
});

test("FA-A1 operators bind as the grammar says, and each level reads left to right", () => {
  assert.equal(rendered("context", "$calc(2 + 3 * 4)"), "14");
  assert.equal(rendered("context", "$calc(10 - 3 - 2)"), "5");
  assert.equal(rendered("context", "$calc(8 / 4 / 2)"), "1");
  for (const format of ["$calc(2+2)", "$calc( 2 + 2 )", "$calc(2\u00a0+\u00a02)"]) {
    assert.equal(rendered("context", format), "4", format);
  }
  // A decimal is a number literal and never a name, so a provider whose extension and variable are
  // both all digits cannot be written as an operand at all (statusline, "A decimal literal").
  assert.equal(rendered("context", "$calc(1.5 * 2)"), "3");
  assert.equal(rendered("context", "$calc(12.34 + 1)", {
    lookup: lookupWith({}, { "12": { "34": { text: () => "50", number: () => 50 } } }),
  }), "13.34");
});

test("FA-A2 an unmodified calculation formats its finite result in the active locale", () => {
  const cases: ReadonlyArray<readonly [string, string]> = [
    ["$calc(10 / 3)", "3.33"],
    ["$calc(0.1 + 0.2)", "0.3"],
    ["$calc(1234567 + 0.891)", "1234567.89"],
    ["$calc(0 - 0.001)", "0"],
    ["$calc(1 - 3)", "-2"],
    ["$calc(1000000000000000000000 * 1)", "1000000000000000000000"],
  ];
  for (const [format, expected] of cases) assert.equal(rendered("context", format, { locale: "en-US" }), expected, format);
  assert.equal(rendered("context", "$calc(10 / 3)", { locale: "de-DE" }), "3,33", "the document's locale");
});

test("FA-A3 operands read their numeric readings, and one operand is a calculation", () => {
  assert.equal(rendered("context", "$calc(contextTokens / contextWindow * 100)"), "43.2");
  assert.equal(rendered("context", "$calc(contextTokens)"), "86400");
  assert.equal(rendered("context", "$calc(5)"), "5");
  // A calculation made only of literals names no variable, so it can never blank for want of one.
  assert.equal(rendered("context", "$calc(2 + 2)", { readings: { ...seed, contextUsage: undefined } }), "4");
});

test("FA-A4 a known text with no number renders ?, and an unknown operand blanks the instrument", () => {
  // A known text with no number is no number: `model` answers a text and carries none.
  assert.equal(rendered("model", "$calc(model + 1)"), "?");
  // An operand whose text is unknown blanks the instrument, label included, as a variable's does.
  const unknownThinking = { ...seed, thinkingLevel: undefined };
  assert.equal(rendered("model", "$calc(thinking + 1)", { readings: unknownThinking, label: "Model: " }), "");
  assert.equal(rendered("model", "$calc(thinking + 1)", { readings: unknownThinking }), "");
  // A null estimate is a known text with no number, so it renders `?` rather than blanking.
  assert.equal(rendered("context", "$calc(contextTokens / contextWindow * 100)|round", { readings: pressure(null), label: "Context:" }),
    "Context: ?", "an operand with no number still renders the piece beside its label");
  // Every runtime no-number answer renders `?`: a divisor that reads 0, a `0 / 0`, an overflow, and a
  // Boolean, whose number is never read at all (statusline, "A calculation with no number renders ?").
  for (const format of [
    "$calc(taiknr.saved / taiknr.zero)",
    "$calc(taiknr.zero / taiknr.zero)",
    "$calc(taiknr.big * 10)",
    "$calc(taiknr.recallRunning * 100)",
  ]) {
    assert.equal(rendered("model", format, { lookup: numbered }), "?", format);
  }
  // A provider variable the registry does not know at that render blanks as any unknown name does,
  // and throws nothing: the same silence a lone `$taiknr.saved` keeps today.
  const declaration = named("model");
  const parsedAgainstProvider = parseFormat(numbered, "$calc(taiknr.saved * 2)", fgCheck);
  const bound = instrumentBindings(fgCheck, lookupWith(), () => {}, new Map([
    [declaration.name, { parsed: parsedAgainstProvider, style: {}, label: "" }],
  ]))(declaration);
  assert.equal(bound.render(seed, 80, fakeTheme()), "");
});

test("FA-A5 a parenthesis after the closed piece is text", () => {
  assert.equal(rendered("context", "$calc(2 + 2))"), "4)");
});

// ---- The chain after a calculation's `)` -------------------------------------------------------

test("FA-A6 modifiers after a calculation apply as they do after a variable", () => {
  const theme = fakeTheme();
  assert.equal(rendered("context", "$calc(contextTokens / contextWindow * 100)|percent", { locale: "en-US" }), "43.2%");
  assert.equal(rendered("context", "$calc(2 + 2)|accent|bold", { theme }), theme.style("4", { fg: "accent", bold: true }),
    "a colour after `)` paints the published text");
  assert.equal(rendered("context", "$calc(2 + 2)|error $calc(2 + 2)", { theme }), theme.style("4", { fg: "error" }) + " 4");
  // A number modifier where the calculation has no number is ignored, as it is on a variable.
  assert.equal(rendered("model", "$calc(taiknr.saved / taiknr.zero)|percent", { lookup: numbered }), "?");
  assert.equal(rendered("model", "$calc(model + 1)|percent"), "?");
  // No form belongs to a calculation, so a form's name after `)` is the sentence any unknown name gets.
  refused("$calc(taiknr.saved * 2)|short",
    'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|short"');
});

test("FA-A6 a calculation's text takes the chain's number spec, then each mutation, in order", () => {
  assert.equal(rendered("context", "$contextPercent $calc(2 + 2)", { locale: "en-US" }), "43.2% 4");
  assert.equal(rendered("context", "$calc(10 / 3)|percent", { locale: "en-US" }), "3.33%");
  // The bar's width reads the calculation's text, not a name: 20 columns less `4 ` leaves an 18-column
  // track, and 43.2% of it fills 7. `4 $bar(contextPercent)` renders the same track at the base.
  const drawn = stripTerminalSequences(rendered("context", "$calc(2 + 2)|upper $bar(contextPercent)",
    { width: 20, locale: "en-US" }));
  assert.equal(drawn, "4 " + "█".repeat(7) + "░".repeat(11));
  // One evaluation per resolve: a chain's number spec and the published text read one number.
  let calls = 0;
  const lookup = lookupWith({}, {
    taiknr: { saved: { text: () => "4.10", number: () => { calls += 1; return 4.1; } } },
  });
  assert.equal(rendered("context", "$calc(taiknr.saved * 2)|percent", { lookup, locale: "en-US" }), "8.2%");
  assert.equal(calls, 1, "the operand's number ran once for one render");
});

test("FA-A6 the chain's boundary cases read as they do after a variable", () => {
  // A `|` no name follows is the character it is, and two names of one slot are refused in the order
  // the format wrote them.
  assert.equal(rendered("context", "$calc(2 + 2)|"), "4|");
  refused("$calc(2 + 2)|percent|currency",
    "format cannot apply |percent and |currency: a chain takes at most one style");
  refused("$calc(2 + 2)|nosuch",
    'format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|nosuch"');
});

test("FA-P1 a plain format refuses a calculation, and a bare $calc stays a value name", () => {
  // The kind's text is no place for a calculation, whatever values the composed set carries: one home
  // for "no visual and no calculation in a plain format" (design, "Plain formats").
  assert.throws(() => parsePlain(["tokens"], "miss", "$calc(1 + 1)"),
    { message: 'formats.miss puts a calculation in a plain format: "$calc(1 + 1)"' });
  assert.throws(() => parsePlain(["calc"], "miss", "$calc(1)"),
    { message: 'formats.miss puts a calculation in a plain format: "$calc(1)"' });
  // A bare `$calc` with no `(` is a value name there, and takes the value row like any other.
  assert.throws(() => parsePlain(["tokens"], "miss", "$calc"),
    { message: 'formats.miss names a value its composed variable does not carry: "$calc"' });
  assert.deepEqual(parsePlain(["calc"], "miss", "$calc"), [{ kind: "variable", name: "calc", modifiers: [] }],
    "a set that carries a value named calc renders it");
});

// ---- The bar's argument is a calculation -------------------------------------------------------

/** A track of `width` columns with `filled` of them drawn full, styled the way a bar below 70 draws. */
function track(filled: number, width: number, theme = fakeTheme()): string {
  return "█".repeat(filled) + theme.style("░".repeat(width - filled), { dim: true });
}

test("FA-B1 a bar draws a calculation's number, and never its text", () => {
  const theme = fakeTheme();
  assert.equal(rendered("context", "$bar(contextTokens / contextWindow * 100)", { width: 20, theme }), track(8, 20),
    "43.2% of 20 columns");
  assert.equal(rendered("context", "$bar(50)", { width: 20, theme }), track(10, 20),
    "a number literal is a calculation of one operand");
  // A count is above 100, so it clamps to full and the default threshold at 90 fills the track.
  assert.equal(rendered("context", "$bar(contextTokens)", { width: 20, theme }), theme.style("█".repeat(20), { fg: "error" }),
    "a count clamps to full");
  assert.equal(rendered("context", "$bar(0 - contextTokens)", { width: 20, theme }), track(0, 20), "below 0 draws empty");
  assert.equal(rendered("context", "$bar(contextWindow - contextTokens)", { width: 20, theme }),
    theme.style("█".repeat(20), { fg: "error" }), "above 100 clamps to full");
});

test("FA-B2 a calculated bar blanks on an unknown operand's text, label included", () => {
  const unknownThinking = { ...seed, thinkingLevel: undefined };
  assert.equal(rendered("context", "$bar(thinking / 2)", { readings: unknownThinking, label: "Context: ", width: 10 }), "");
  // A composed operand is known by the kind text the binding pre-resolved, so no kind text blanks it.
  assert.equal(rendered("notice", "$bar(notice + 1)", { width: 10 }), "");
});

test("FA-B3 two arguments are one bar when their spellings match, and two otherwise", () => {
  const one = parseFormat(set, "$bar(contextTokens/contextWindow*100)", fgCheck);
  const spaced = parseFormat(set, "$bar( contextTokens / contextWindow * 100 )", fgCheck);
  const same = inspectFormats([one, spaced], set);
  assert.equal("refused" in same, false, "whitespace makes no second bar");
  assert.equal("refused" in same ? undefined : same.bar?.key, "contextTokens / contextWindow * 100",
    "the identity is the tokens' spellings joined by one space");
  assert.deepEqual(inspectFormats([one, parseFormat(set, "$bar(100 * contextTokens / contextWindow)", fgCheck)], set),
    { refused: "second-bar", second: "$bar(100 * contextTokens / contextWindow)" });
  assert.deepEqual(inspectFormats([parseFormat(set, "$bar(100)", fgCheck), parseFormat(set, "$bar(100.0)", fgCheck)], set),
    { refused: "second-bar", second: "$bar(100.0)" });
});

test("FA-B5 a bar's argument is read as a number before it is read as a name", () => {
  // Read at 200 columns, because 1.5% of a narrower track floors to the empty track no number draws.
  const digit = lookupWith({}, { "1": { "5": { text: () => "50", number: () => 50 } } });
  assert.equal(stripTerminalSequences(rendered("context", "$bar(1.5)", { width: 200, lookup: digit })),
    "█".repeat(3) + "░".repeat(197));
  const digits = lookupWith({}, { "12": { "34": { text: () => "50", number: () => 50 } } });
  assert.equal(stripTerminalSequences(rendered("context", "$bar(12.34 + 1)", { width: 200, lookup: digits })),
    "█".repeat(26) + "░".repeat(174), "13.34% and not 50 + 1");
});

test("FA-B6 a modifier on a calculation's bar quotes the piece as written", () => {
  refused("$bar(contextTokens / contextWindow * 100)|bold",
    'format puts a modifier on "$bar(contextTokens / contextWindow * 100)": "|bold"');
  // The lone-name sentence stays as it is, and it quotes the piece it wrote.
  refused("$bar(contextPercent)|bold", 'format puts a modifier on "$bar(contextPercent)": "|bold"');
});

test("FA-B8 the inspector gathers operand names and reports the bar as one calculation", () => {
  assert.deepEqual(inspectFormats([parseFormat(set, "$calc(notice + 1)", fgCheck)], set),
    { names: ["notice"], bar: undefined, composed: "notice" });
  const answer = inspectFormats([parseFormat(set, "$bar(notice + 1)", fgCheck)], set);
  assert.ok(!("refused" in answer));
  assert.deepEqual(answer.names, ["notice"]);
  assert.equal(answer.composed, "notice");
  assert.equal(answer.bar?.written, "$bar(notice + 1)");
});

test("FA-B9 providerNameFault names an operand a provider does not provide", () => {
  const unknown = answering({});
  for (const format of ["$calc(taiknr.spent + 1)", "$bar(taiknr.nosuch / 2)", "$bar(2 + taiknr.nosuch)"]) {
    const named = format.includes("spent") ? "$taiknr.spent" : "$taiknr.nosuch";
    assert.equal(providerNameFault([parseFormat(unknown, format, fgCheck)], unknown, ["taiknr"]),
      `names ${named}, which taiknr does not provide`, format);
  }
});

test("FA-B7 a bar's shape faults take the bar's sentence, and a literal's keep their own", () => {
  const sentence = (written: string): string =>
    `format writes a bar it cannot read: ${JSON.stringify(written)}; a bar is written $bar(name) or $bar(calculation)`;
  for (const [format, written] of [
    ["$bar()", "$bar()"],
    ["$bar(1, 2)", "$bar(1, 2)"],
    ["$bar(1 2)", "$bar(1 2)"],
    ["$bar(contextTokens +)", "$bar(contextTokens +)"],
    ["$bar(contextPercent", "$bar(contextPercent"],
    ["$bar((contextPercent))", "$bar((contextPercent)"],
    ["$bar (contextPercent)", "$bar (contextPercent)"],
    ["$bar(contextPercent) $bar", "$bar"],
  ] as const) {
    assert.throws(() => parseFormat(set, format, fgCheck), { message: sentence(written) }, format);
  }
  // A literal's own fault keeps its sentence wherever it sits, so a zero divisor inside a bar is the
  // same sentence it is inside a calculation, quoting the piece as written.
  refused("$bar(contextTokens / 0)", 'format divides by zero: "$bar(contextTokens / 0)"');
  const tooLarge = `$bar(contextTokens * 2${"0".repeat(308)})`;
  refused(tooLarge, `format writes a number too large to calculate with: ${JSON.stringify(tooLarge)}`);
  // A provider's name defers to the check that knows the registration, so the parse refuses nothing.
  const pending = answering({ "taiknr.nosuch": { kind: "pending", namespace: "taiknr" } });
  assert.deepEqual(parseFormat(pending, "$bar(taiknr.nosuch / 2)", fgCheck).pending, ["taiknr"]);
});
