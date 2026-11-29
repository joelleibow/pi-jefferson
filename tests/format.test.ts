import assert from "node:assert/strict";
import { test } from "node:test";

import type { Theme, ThemeStyle } from "@earendil-works/pi-coding-agent";
import { parseColor, stripTerminalSequences, visibleWidth } from "@earendil-works/pi-tui";

import {
  foregroundCheck, inspectFormats, parseFormat, parsePlain, providerNameFault, resolveFormat, resolvePlain, validateStyle,
  type FormatSegment,
} from "../extensions/jefferson/format.ts";
import type { InstrumentDeclaration } from "../extensions/jefferson/components/instruments/instrument.ts";
import type { InternalVariable, VariableLookup } from "../extensions/jefferson/components/variables/variable.ts";
import { SHIPPED } from "../extensions/jefferson/shipped.ts";
import { shippedInstrument } from "./shipped-instrument.ts";
import { answering, lookupWith } from "./lookup.ts";
import { createFooter } from "../extensions/jefferson/components/row/row-renderer.ts";
import { instrumentBindings } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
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
  instants: zeroInstants,
  sampledAt: 0,
};

const fgCheck = foregroundCheck(fakeTheme());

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
 * binding's own path, and `label: ""` keeps the bound label out of a case that formats its own text.
 */
function rendered(name: string, format: string, options: {
  readings?: Readings; width?: number; style?: ThemeStyle; theme?: Theme;
} = {}): string {
  const declaration = named(name);
  const theme = options.theme ?? fakeTheme();
  const check = foregroundCheck(theme);
  const lookup = lookupWith();
  const bound = instrumentBindings(check, lookup, new Map([
    [declaration.name, { parsed: parseFormat(lookup, format, check), style: options.style ?? {}, label: "" }],
  ]))(declaration);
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
    assert.deepEqual(parsed(format), [{ kind: "literal", text: "hello", modifiers: [{ style: "dim" }] }], JSON.stringify(format));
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
    render: (r: Readings, width: number, theme: Theme) => resolveFormat(lookup, segments, {}, r, width, theme),
  };
  const footer = createFooter([0, 1, 2].map(() => ({ distribution: "equal" as const, cells: [{ name: "jefferson.default.model", holder: { current: instrument }, align: "left" }] })), () => readings, fakeTheme(), 1);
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
  assert.equal(resolveFormat(priceLookup, segments, {}, seed, 80, fakeTheme()), "the form");
});

test("that name after another modifier is the colour, not the form", () => {
  const segments = parsed("$price|bold|accent", priceLookup);
  assert.deepEqual(segments, [{ kind: "variable", name: "price", modifiers: [{ style: "bold" }], colour: "accent" }]);
  const theme = fakeTheme();
  assert.equal(resolveFormat(priceLookup, segments, {}, seed, 80, theme), theme.style("4.10", { bold: true, fg: "accent" }));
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
    [{ kind: "variable", name: "model", modifiers: [{ style: "dim" }] }]);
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
  assert.equal(resolveFormat(set, segments, {}, seed, 80, second), second.style("claude-opus-4", { fg: "muted" }));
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
  notice: { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" }, shownUntil: 1 },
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
  assert.equal(resolveFormat(set, segments, {}, shown, 80, theme), "",
    "the composed variable's own text yields nothing");
  assert.equal(resolveFormat(set, segments, {}, shown, 80, theme, { preResolved: { notice: "Cache miss: 20k" } }),
    theme.style("Cache miss: 20k", { fg: "warning" }), "the composed text takes the cell's warning colour");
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

test("Two width-taking variables", () => {
  for (const [format, second] of [
    ["$bar(contextPercent) $bar(contextTokens)", "$bar(contextTokens)"],
    ["$bar(contextPercent) $bar(contextPercent)", "$bar(contextPercent)"],
  ] as const) {
    assert.throws(() => parseFormat(set, format, fgCheck),
      { message: `format names a second width-taking variable: "${second}"` }, format);
  }
});

test("S4a A bare bar", () => {
  assert.throws(() => parseFormat(set, "$contextPercent $bar", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar"; a bar is written $bar(name)' });
});

test("An empty argument", () => {
  assert.throws(() => parseFormat(set, "$bar()", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar()"; a bar is written $bar(name)' });
});

test("An unclosed argument", () => {
  assert.throws(() => parseFormat(set, "$bar(contextPercent", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar(contextPercent"; a bar is written $bar(name)' });
});

test("A space inside the argument", () => {
  for (const format of ["$bar( contextPercent )", "$bar (contextPercent)"]) {
    assert.throws(() => parseFormat(set, format, fgCheck), (error: unknown) =>
      error instanceof Error && error.message.startsWith("format writes a bar it cannot read: "), format);
  }
});

test("Two arguments", () => {
  assert.throws(() => parseFormat(set, "$bar(a,b)", fgCheck),
    { message: 'format writes a bar it cannot read: "$bar(a,b)"; a bar is written $bar(name)' });
});

test("$bar names the variable it draws and the inspector reports it", () => {
  const one = parseFormat(set, "$contextPercent $bar(contextPercent)", fgCheck);
  assert.deepEqual(one.names, ["contextPercent"]);
  assert.equal(one.bar, "contextPercent");
  assert.deepEqual(inspectFormats([one], set), { names: ["contextPercent"], bar: "contextPercent", composed: undefined });
});

test("the inspector reports a second bar as a refusal and quotes the second call", () => {
  const top = parseFormat(set, "$contextPercent $bar(contextPercent)", fgCheck);
  const threshold = parseFormat(set, "$contextPercent $bar(contextTokens)", fgCheck);
  const answer = inspectFormats([top, threshold], set);
  assert.deepEqual(answer, { refused: "second-bar", second: "$bar(contextTokens)" });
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
