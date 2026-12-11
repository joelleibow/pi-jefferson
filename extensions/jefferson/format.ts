/**
 * The format language: literal text, `$variables`, a `$calc(...)` calculation, `$bar(...)` and
 * `|modifiers`. Every name is resolved through the variable lookup the caller hands in, and the
 * lookup's answer decides which refusals the parse makes and which wait for a provider (design D1,
 * D5, D8, D12, D13; `format-arithmetic` design, "The piece and its grammar").
 */
import type { Theme, ThemeColor, ThemeStyle } from "@earendil-works/pi-coding-agent";
import { parseColor, visibleWidth } from "@earendil-works/pi-tui";
import toLower from "lodash-es/toLower.js";
import toUpper from "lodash-es/toUpper.js";
import upperFirst from "lodash-es/upperFirst.js";

import { formatNumber, type NumberSpec } from "./number-format.ts";
import { drawBar } from "./components/visuals/bar.ts";
import { expiresAt, timed } from "./components/visuals/timed.ts";
import {
  OWN_EXTENSION, splitVariableKey, type InternalVariable, type VariableLookup,
} from "./components/variables/variable.ts";
import type { ComposedSet } from "./instrument-contract.ts";
import type { InstrumentDeclaration } from "./components/instruments/instrument.ts";
import type { Readings } from "./data/session-data-store.ts";

/**
 * One token of a calculation, in the order it was written: a number literal, an operand's variable
 * name, or one of the four operators (design, "The parse's shape").
 */
type CalculationToken =
  | { kind: "number"; value: number }
  | { kind: "name"; name: string }
  | { kind: "operator"; operator: "+" | "-" | "*" | "/" };

/**
 * One calculation as the parse read it: its ordered tokens, the identity its spellings spell, and the
 * text the format wrote from `$` to the piece's `)`. The key keeps `100` and `100.0` two bars, so it
 * is never rebuilt from `tokens`, whose number carries only its value (design, "The parse's shape").
 */
interface Calculation {
  readonly tokens: readonly CalculationToken[];
  readonly key: string;
  readonly written: string;
}

export type FormatSegment =
  | { kind: "literal"; text: string; modifiers: readonly Modifier[]; colour?: ThemeColor }
  | { kind: "variable"; name: string; form?: string; modifiers: readonly Modifier[]; colour?: ThemeColor }
  | { kind: "bar"; calculation: Calculation }
  // A calculation is its own piece, written `$calc(...)`, and it carries a chain as a variable does.
  | { kind: "calc"; calculation: Calculation; modifiers: readonly Modifier[]; colour?: ThemeColor }
  // A chain after `$timed(...)` reads as one written after the variable, so the segment carries the
  // variable's members plus the seconds the format writes (design D11; owner-rulings.md, 2026-11-30).
  | { kind: "timed"; name: string; seconds: number; form?: string; modifiers: readonly Modifier[]; colour?: ThemeColor };

/**
 * What one format's parse answered: what it renders, every name it writes by full name, the one
 * `$bar` argument, each namespace whose answer was pending, and the text it was handed. Every key is
 * always present, `bar` included, because a threshold's settings are layered over the top level's one
 * level deep (design D8; `thresholds.ts`'s `layerThreshold`).
 */
export interface Parsed {
  readonly segments: FormatSegment[];
  readonly names: readonly string[];
  readonly bar: Calculation | undefined;
  readonly pending: readonly string[];
  /**
   * The text the parse was handed, before its collapse and trim: the file's own string for the state,
   * which Rows shows and no reading changes (design D4).
   */
  readonly written: string;
}

type StyleAttribute = Exclude<keyof ThemeStyle, "fg" | "bg">;

/** The slots a chain's number modifiers fill, read off the number formatter's spec (design D1). */
type NumberSlot = keyof NumberSpec;

/**
 * One number modifier's line: the name as a format writes it, which a refusal names, and the one slot
 * of the spec it fills, with the one value it puts there. Both come from `NumberSpec`, so a slot or a
 * value the spec gains or loses is felt here rather than left behind in a second declaration of it
 * (design D1).
 */
type NumberFilling = { readonly written: string } & {
  readonly fills: {
    readonly [S in NumberSlot]-?: { readonly slot: S; readonly value: NonNullable<NumberSpec[S]> };
  }[NumberSlot];
};

type Modifier =
  | { readonly style: StyleAttribute; readonly meaning: string }
  | { readonly mutate: (text: string) => string; readonly meaning: string }
  | (NumberFilling & { readonly meaning: string });

/**
 * The one table of every name a `|` may carry, with the slot and value each number name fills. A chain
 * of number modifiers becomes one formatting of the number, so an order between them never shows
 * (design D1, D2; owner-rulings.md, R6).
 */
const MODIFIERS: ReadonlyMap<string, Modifier> = new Map<string, Modifier>([
  ["bold", { style: "bold", meaning: "Adds the bold text attribute" }],
  ["dim", { style: "dim", meaning: "Adds the dim (faint) attribute" }],
  ["italic", { style: "italic", meaning: "Adds the italic text attribute" }],
  ["underline", { style: "underline", meaning: "Adds the underline attribute" }],
  ["inverse", { style: "inverse", meaning: "Swaps foreground and background" }],
  ["strikethrough", { style: "strikethrough", meaning: "Adds the strikethrough attribute" }],
  // lodash's `capitalize` lowercases the rest of the string; the ruling is first letter only,
  // which is `upperFirst`. Swapping these two silently breaks owner-rulings.md, 2026-11-06.
  ["capitalize", { mutate: upperFirst, meaning: "Upper-cases the first character only" }],
  ["upper", { mutate: toUpper, meaning: "Upper-cases the whole value" }],
  ["lower", { mutate: toLower, meaning: "Lower-cases the whole value" }],
  ["group", { written: "group", fills: { slot: "grouping", value: "always" }, meaning: "Adds locale separators to a number" }],
  ["compact", { written: "compact", fills: { slot: "notation", value: "short" }, meaning: "Short compact form of a number" }],
  ["long", { written: "long", fills: { slot: "notation", value: "long" }, meaning: "Long word form of a number" }],
  ["currency", { written: "currency", fills: { slot: "style", value: "currency" }, meaning: "Formats US dollars in the locale" }],
  ["percent", { written: "percent", fills: { slot: "style", value: "percent" }, meaning: "Formats a 0–100 number as %" }],
  ["bytes", { written: "bytes", fills: { slot: "style", value: "bytes" }, meaning: "Formats bytes on a base-1000 scale" }],
  ["duration", { written: "duration", fills: { slot: "style", value: "duration" }, meaning: "Formats seconds into d, h, m, s" }],
  ["round", { written: "round", fills: { slot: "digits", value: 0 }, meaning: "Rounds a number to nearest whole" }],
  ["decimal", { written: "decimal", fills: { slot: "digits", value: 2 }, meaning: "Fixes a number to two decimals" }],
  ["sign", { written: "sign", fills: { slot: "plus", value: "always" }, meaning: "Shows + or - on a non-zero number" }],
  ["accounting", { written: "accounting", fills: { slot: "accounting", value: "always" }, meaning: "Locale accounting form on a number" }],
]);

/** The three kinds of modifier the table holds, in the order a reader groups them (design D3). */
export type ModifierKind = "string" | "attribute" | "number";

/** One entry of the table as a reader sees it: the name a format writes, its kind, and its meaning. */
export interface ListedModifier {
  readonly name: string;
  readonly kind: ModifierKind;
  readonly meaning: string;
}

/**
 * Which kind one entry is, exhausted over `Modifier`: a fourth variant fails `pnpm typecheck` here
 * until it is mapped, so a modifier added to the table cannot go ungrouped (design D3).
 */
function modifierKind(modifier: Modifier): ModifierKind {
  if ("style" in modifier) return "attribute";
  if ("mutate" in modifier) return "string";
  if ("fills" in modifier) return "number";
  return modifier satisfies never;
}

/**
 * The table as a list, in table order: the one projection a reader outside this file gets, so the
 * names, their kinds and their meanings have one home and no second list can drift from it (D3).
 */
export function listedModifiers(): readonly ListedModifier[] {
  return [...MODIFIERS.entries()].map(([name, entry]) => ({ name, kind: modifierKind(entry), meaning: entry.meaning }));
}

/** What a slot is called in a refusal: the three a chain may fill twice, and every other slot's own name. */
const SLOT_WORDS: Readonly<Partial<Record<NumberSlot, string>>> = {
  style: "style", notation: "notation", digits: "digit count",
};

/** The refusal a chain's two number names take, written in the order the format wrote them. */
function numberError(first: string, second: string, reason: string): Error {
  return formatError(`cannot apply |${first} and |${second}: ${reason}`);
}

/** The four cross-slot rules D1 lists, for one earlier-written name and the one being added. */
function crossSlot(a: NumberFilling, b: NumberFilling): string | undefined {
  const notation = a.fills.slot === "notation" || b.fills.slot === "notation";
  const style = a.fills.slot === "style" ? a.fills : b.fills.slot === "style" ? b.fills : undefined;
  if (notation && style !== undefined) {
    if (style.value === "bytes") return "bytes scales its own number and a notation would scale it again";
    if (style.value === "duration") return "duration splits its own number and a notation would scale it again";
  }
  const accounting = a.fills.slot === "accounting" || b.fills.slot === "accounting";
  if (accounting && style !== undefined && style.value !== "currency") {
    return "accounting is written beside |currency or beside no style";
  }
  if (accounting && notation) return "the platform writes no parentheses beside a notation";
  return undefined;
}

/**
 * Whether a chain's number modifiers can apply together, and the sentence that refuses them when they
 * cannot: the slot clash first — which carries "at most one style", "one notation" and "one digit
 * count" alike — then the cross-slot rules in the order D1 lists them, naming the earlier-written
 * name and the one being added (design D1, D2).
 */
function numberRefusal(held: readonly NumberFilling[], added: NumberFilling): Error | undefined {
  const clash = held.find(fill => fill.fills.slot === added.fills.slot && fill.fills.value !== added.fills.value);
  if (clash !== undefined) {
    return numberError(clash.written, added.written,
      `a chain takes at most one ${SLOT_WORDS[clash.fills.slot] ?? clash.fills.slot}`);
  }
  for (const fill of held) {
    const reason = crossSlot(fill, added);
    if (reason !== undefined) return numberError(fill.written, added.written, reason);
  }
  return undefined;
}

/** The number names a segment's chain holds, in the order the format wrote them. */
function numberFills(modifiers: readonly Modifier[]): NumberFilling[] {
  return modifiers.flatMap(modifier => "fills" in modifier ? [modifier] : []);
}

/**
 * The one formatting a chain's number names ask for: each slot filled with the value its name puts
 * there, so the order they are written in leaves no trace (design D2, D3).
 */
function numberSpec(modifiers: readonly Modifier[]): NumberSpec | undefined {
  const fills = numberFills(modifiers);
  if (fills.length === 0) return undefined;
  const spec: { -readonly [K in keyof NumberSpec]: NumberSpec[K] } = {};
  for (const { fills: fill } of fills) {
    switch (fill.slot) {
      case "grouping": spec.grouping = fill.value; break;
      case "notation": spec.notation = fill.value; break;
      case "style": spec.style = fill.value; break;
      case "digits": spec.digits = fill.value; break;
      case "plus": spec.plus = fill.value; break;
      case "accounting": spec.accounting = fill.value; break;
      default: fill satisfies never;
    }
  }
  return spec;
}

/**
 * The one name grammar: a run of letters, digits and underscores, then at most one dot and a second
 * run that begins with a letter or a digit. One regex reads a name after `$`, inside `$bar(...)` and
 * inside `$timed(...)`.
 */
const NAME = /^[A-Za-z0-9_]+(?:\.[A-Za-z0-9][A-Za-z0-9_]*)?/;

/**
 * The rest of a name that carries a second namespace, for the sentence that refuses it. A dot joins
 * a name only when a letter or a digit follows it, so `$model._x` is a name and then literal text
 * (owner-rulings.md, 2026-11-30; statusline, "A variable's name carries at most one namespace").
 */
const DEEPER_NAME = /^(?:\.[A-Za-z0-9][A-Za-z0-9_]*)+/;

export function collapse(text: string): string {
  return text.replace(/[\u0000-\u001F\u007F-\u009F]/g, " ");
}

/**
 * Provider or file text at the trust edge: one line, its control characters collapsed to spaces and
 * its edges trimmed, and absent when nothing is left. Never a string a terminal would interpret
 * (design D9). It sits beside `collapse`, the rule it applies, because the reference's builders call
 * it and none of them may import the seam at runtime (design D15).
 */
export function plainText(text: string | undefined): string | undefined {
  if (text === undefined) return undefined;
  const collapsed = collapse(text).trim();
  return collapsed === "" ? undefined : collapsed;
}

/**
 * A parse fault, without the instrument's name: the reader names the instrument as the document
 * wrote the key, as it already does for a style the theme refuses (design D13; RD-01).
 */
function formatError(detail: string): Error {
  return new Error(`format ${detail}`);
}

/**
 * The name a `$` at `index` starts, refused under `subject`: `format` for an instrument's format, the
 * kind for a composed variable's text, so a refusal points at the key the user wrote (design D13).
 */
function nameAt(format: string, index: number, subject: string): string {
  const name = format.slice(index + 1).match(NAME)?.[0];
  if (name === undefined) {
    throw new Error(`${subject} has a bare $; escape a literal dollar as \\$`);
  }
  const deeper = format.slice(index + 1 + name.length).match(DEEPER_NAME)?.[0];
  if (deeper !== undefined) {
    throw new Error(`${subject} names a variable more than one namespace deep: ${JSON.stringify("$" + name + deeper)}`);
  }
  return name;
}

/** The name a `|` at `index` starts, or nothing when what follows starts no name. */
function pipeNameAt(format: string, index: number): string | undefined {
  return format.slice(index + 1).match(/^[A-Za-z0-9_]+/)?.[0];
}

/** The bar's refusal, whichever shape the format wrote it in. */
function barError(written: string): Error {
  return formatError(
    `writes a bar it cannot read: ${JSON.stringify(written)}; a bar is written $bar(name) or $bar(calculation)`,
  );
}

/**
 * Where a `$calc` at `index` writes its `(`: directly after the name, or after whitespace, which is
 * the space-before shape. Nothing when the format writes no piece there, so `$calc` is a bare name.
 */
function calculationPiece(format: string, index: number): number | undefined {
  const open = index + "$calc".length;
  if (format[open] === "(") return open;
  const argumentAt = open + format.slice(open).match(/^\s*/)![0].length;
  return format[argumentAt] === "(" ? argumentAt : undefined;
}

/**
 * The characters a calculation does not read, each with the sentence its own reason earns. A `)`
 * closes the piece and is never scanned here; `+`, `-`, `*` and `/` are the operators, and `.` is
 * judged where it stands (design, "The refusals a user reads").
 */
const UNREAD_CHARACTERS: Readonly<Record<string, string>> = {
  "(": "writes parentheses inside a calculation",
  ",": "writes a comma inside a calculation",
  "$": "writes a dollar sign inside a calculation",
  "\\": "writes a backslash inside a calculation",
  "|": "puts a modifier inside a calculation",
  "^": "writes an operator a calculation does not have",
  "%": "writes an operator a calculation does not have",
};

/** Whether one name-grammar match is a number literal rather than a variable name. */
const NUMBER_LITERAL = /^[0-9]+(?:\.[0-9]+)?$/;

/**
 * A character named by its code point, because a refusal's quote cannot show an invisible one: `U+`
 * and at least four uppercase hexadecimal digits, read whole. The case change is the declared
 * dependency's, as every other one in this file is.
 */
function codePointOf(text: string, index: number): string {
  return "U+" + toUpper(text.codePointAt(index)!.toString(16)).padStart(4, "0");
}

/**
 * One `$calc(...)` or `$bar(...)` piece as its tokens, in the design's three passes, so one reason
 * earns one sentence: the piece's characters and tokens left to right, then its names, then its
 * literals. The caller judges the piece's extent, because only it knows where the `(` stands. A shape
 * fault inside `$bar(` takes the bar's one sentence; a name's fault and a literal's own keep theirs
 * wherever they sit, so a provider's name defers to the check that knows the registration.
 */
function readCalculation(
  argument: string, written: string, piece: "calc" | "bar", readOperand: (name: string) => void,
): Calculation {
  /** A fault in the piece's shape: the bar's one sentence, or the calculation's own reason. */
  const shape = (reason: string): Error =>
    piece === "bar" ? barError(written) : formatError(`${reason}: ${JSON.stringify(written)}`);
  /** A fault of the piece's own names or literals, which keeps its sentence in either piece. */
  const own = (reason: string): Error => formatError(`${reason}: ${JSON.stringify(written)}`);
  if (argument.trim() === "") throw shape("writes an empty calculation");
  const tokens: CalculationToken[] = [];
  // Each token's spelling as written, and the deeper name one leaves behind, both kept beside the
  // tokens so the key is the identity's and the name pass can raise a fault found in the shape pass.
  const spellings: string[] = [];
  const deepers: (string | undefined)[] = [];
  let index = 0;
  while (index < argument.length) {
    const character = argument[index]!;
    if (/\s/.test(character)) {
      index++;
      continue;
    }
    const operator = character === "+" || character === "-" || character === "*" || character === "/"
      ? character : undefined;
    if (operator !== undefined) {
      const previous = tokens[tokens.length - 1];
      // There is no unary operator: a minus where an operand belongs takes its own sentence.
      if (previous === undefined) {
        throw shape(operator === "-" ? "writes a minus with nothing before it" : "starts a calculation with an operator");
      }
      if (previous.kind === "operator") throw shape("writes two operators in a row");
      tokens.push({ kind: "operator", operator });
      spellings.push(operator);
      deepers.push(undefined);
      index++;
      continue;
    }
    const name = argument.slice(index).match(NAME)?.[0];
    if (name === undefined) {
      const reason = UNREAD_CHARACTERS[character] ?? (character === "."
        ? "writes a decimal mark with no digit beside it"
        : `writes a character a calculation does not read (${codePointOf(argument, index)})`);
      throw shape(reason);
    }
    const rest = argument.slice(index + name.length);
    const deeper = rest.match(DEEPER_NAME)?.[0];
    // A dot joins a name only when a letter or a digit follows it: after a name it is a dot no name
    // takes, and after a literal it is a decimal mark with no digit beside it (design, grammar).
    if (rest.startsWith(".") && deeper === undefined) {
      throw shape(NUMBER_LITERAL.test(name) ? "writes a decimal mark with no digit beside it" : "writes a dot no name takes");
    }
    const previous = tokens[tokens.length - 1];
    if (previous !== undefined && previous.kind !== "operator") throw shape("writes two operands with no operator");
    tokens.push(NUMBER_LITERAL.test(name) ? { kind: "number", value: Number(name) } : { kind: "name", name });
    spellings.push(name);
    deepers.push(deeper === undefined ? undefined : name + deeper);
    index += name.length + (deeper?.length ?? 0);
  }
  const last = tokens[tokens.length - 1];
  if (last === undefined) throw shape("writes an empty calculation");
  if (last.kind === "operator") throw shape("ends a calculation with an operator");
  // The third pass: every name's fault comes before any literal's, each in the order it was written.
  for (const [position, token] of tokens.entries()) {
    const deeper = deepers[position];
    // A name's fault names the name, as it does after `$`, and never quotes the piece.
    if (deeper !== undefined) {
      throw formatError(`names a variable more than one namespace deep: ${JSON.stringify(`$${deeper}`)}`);
    }
    if (token.kind === "name") readOperand(token.name);
  }
  for (const [position, token] of tokens.entries()) {
    if (token.kind !== "number") continue;
    if (!Number.isFinite(token.value)) throw own("writes a number too large to calculate with");
    const before = tokens[position - 1];
    if (before?.kind === "operator" && before.operator === "/" && token.value === 0) throw own("divides by zero");
  }
  return { tokens, key: spellings.join(" "), written };
}

/**
 * The timed piece's refusal, whichever shape the format wrote it in: the one accepted shape is
 * `$timed(name, seconds)`, with seconds written with no leading zero, between the two bounds below
 * (design D13; spec "$timed names the variable it shows and for how long").
 */
function timedError(written: string): Error {
  return formatError(
    `writes a timed piece it cannot read: ${JSON.stringify(written)}; a timed piece is written $timed(name, seconds), with seconds a whole number from ${MIN_SECONDS} to ${MAX_SECONDS}, written with no leading zero`,
  );
}

/** What a timed piece writes after its name: one comma, one space, then the seconds. */
const TIMED_SECONDS = /^, ([1-9][0-9]?)$/;

/** The most, and the fewest, seconds a timed piece may write. */
const MAX_SECONDS = 60;
const MIN_SECONDS = 1;

/**
 * Parse a format against the shared set, or in plain mode a composed variable's kind text against
 * its values. A plain format carries no modifier, no form and no visual: its text is one colour,
 * styled at the cell (design D13, D18; ADR 0012).
 */
export function parseFormat(lookup: VariableLookup, format: string, check: ForegroundCheck): Parsed {
  // The written text is configuration and not a reading: it travels with the parse as the file wrote
  // it, while the parse below reads its collapsed and trimmed form (design D4).
  const written = format;
  // A format's outer whitespace is not text (ADR 0006); collapse first so a trailing control character becomes a space the trim removes.
  format = collapse(format).trim();
  const segments: FormatSegment[] = [];
  const names: string[] = [];
  const pending: string[] = [];
  let literal = "";
  let bar: Calculation | undefined;
  let afterName = false;
  const flush = (): void => {
    if (literal !== "") segments.push({ kind: "literal", text: collapse(literal), modifiers: [] });
    literal = "";
  };
  const note = (name: string): void => {
    if (!names.includes(name)) names.push(name);
  };
  /** The lookup, with a pending namespace collected in the order it was met. */
  const answerOf = (name: string): ReturnType<VariableLookup> => {
    const answer = lookup(name);
    if (answer.kind === "pending" && !pending.includes(answer.namespace)) pending.push(answer.namespace);
    return answer;
  };
  /**
   * One name in an instrument's format. Jefferson's own names are the bare ones and are refused
   * when nothing answers them; a declared extension's may still be pending, and the check that knows
   * what it declares refuses an unknown one later (design D12).
   */
  const readName = (name: string): void => {
    // A bare name is Jefferson's own, and so is one written under its namespace: the only spelling
    // of Jefferson's own is the bare one, so a dotted one is refused like an unknown bare name.
    const own = name.includes(".") ? splitVariableKey(name).extension === OWN_EXTENSION : true;
    if (own) {
      if (answerOf(name).kind !== "known") {
        throw formatError(`names a variable Jefferson does not provide: ${JSON.stringify("$" + name)}`);
      }
      return;
    }
    answerOf(name);
  };

  for (let index = 0; index < format.length; index++) {
    const character = format[index]!;
    // A backslash yields the character after it, whatever it is, so `\$`, `\|` and `\m` render
    // `$`, `|` and `m`; a trailing backslash has no character after it and stays itself.
    if (character === "\\" && format[index + 1] !== undefined) {
      literal += format[index + 1];
      afterName = false;
      index++;
    } else if (character === "$") {
      const name = nameAt(format, index, "format");
      flush();
      if (name === "timed") {
        // `$timed(name, seconds)` names exactly one variable and one whole number of seconds, and
        // nothing else; the refusal quotes from the `$` to the first `)`, or to the format's end.
        const open = index + "$timed".length;
        const close = format.indexOf(")", open);
        const written = close === -1 ? format.slice(index) : format.slice(index, close + 1);
        if (format[open] !== "(" || close === -1) throw timedError(written);
        // The name is read by the one name grammar, as inside `$bar(...)`, and only the seconds after it
        // are the timed piece's own.
        const argument = format.slice(open + 1, close);
        const inner = argument.match(NAME)?.[0];
        const secondsWritten = inner === undefined ? undefined : argument.slice(inner.length).match(TIMED_SECONDS)?.[1];
        if (inner === undefined || secondsWritten === undefined) throw timedError(written);
        const seconds = Number(secondsWritten);
        if (seconds < MIN_SECONDS || seconds > MAX_SECONDS) throw timedError(written);
        // An extension's variable carries no last-change instant, so no piece can count from it,
        // whether or not that extension has registered (design D13).
        if (splitVariableKey(inner).extension !== OWN_EXTENSION) {
          throw formatError(`times an extension's variable, which carries no change to count from: ${JSON.stringify(written)}`);
        }
        readName(inner);
        note(inner);
        segments.push({ kind: "timed", name: inner, seconds, modifiers: [] });
        index = close;
        afterName = true;
      } else if (name === "bar") {
        // `$bar` is the visual and never a name: its argument is a calculation, and a lone name is a
        // calculation of one operand read by the same rule. The refusal quotes what was written, from
        // the `$` to the first `)`, or to the format's end when none follows (design D13; `$bar draws
        // a variable or a calculation`).
        const open = index + "$bar".length;
        const spaced = open < format.length && format[open] !== "(" && /\s/.test(format[open]!);
        const argumentAt = spaced ? open + format.slice(open).match(/^\s*/)![0].length : open;
        // `$bar` followed by anything but whitespace and then `(` quotes its own name, as it does
        // today; followed by whitespace and then `(`, it quotes the piece from `$` to its first `)`.
        if (format[argumentAt] !== "(") throw barError("$bar");
        if (spaced) {
          const close = format.indexOf(")", argumentAt);
          throw barError(close === -1 ? format.slice(index) : format.slice(index, close + 1));
        }
        const close = format.indexOf(")", open);
        // An unclosed argument is never rendered with its parenthesis.
        if (close === -1) throw barError(format.slice(index));
        const written = format.slice(index, close + 1);
        // A second bar in one format is a refusal whatever its argument: the instrument has one bar,
        // and its identity is the one the states compare (design, "The bar").
        if (bar !== undefined) throw formatError(`draws a second bar: ${JSON.stringify(written)}`);
        const calculation = readCalculation(format.slice(open + 1, close), written, "bar", name_ => {
          readName(name_);
          note(name_);
        });
        bar = calculation;
        segments.push({ kind: "bar", calculation });
        index = close;
        afterName = true;
      } else if (name === "calc" && calculationPiece(format, index) !== undefined) {
        // A calculation is its own piece, delimited by `$calc(` and its first `)`. Whitespace between
        // `$calc` and its `(` is the space-before shape; `$calc` followed by anything else is a bare
        // name and takes the unknown-name sentence (design, "Which sentence a piece gets").
        const open = calculationPiece(format, index)!;
        const close = format.indexOf(")", open);
        if (close === -1) throw formatError(`never closes a calculation: ${JSON.stringify(format.slice(index))}`);
        const written = format.slice(index, close + 1);
        if (open !== index + "$calc".length) {
          throw formatError(`puts a space before a calculation: ${JSON.stringify(written)}`);
        }
        const calculation = readCalculation(format.slice(open + 1, close), written, "calc", name_ => {
          readName(name_);
          note(name_);
        });
        segments.push({ kind: "calc", calculation, modifiers: [] });
        index = close;
        afterName = true;
      } else {
        readName(name);
        segments.push({ kind: "variable", name, modifiers: [] });
        note(name);
        index += name.length;
        afterName = true;
      }
    } else if (character === "|") {
      const name = pipeNameAt(format, index);
      const subject = segments[segments.length - 1];
      if (name === undefined) {
        literal += character;
        afterName = false;
      } else {
        index += name.length;
        // The first `|name` directly after a variable, before any modifier or colour, may be that
        // variable's declared form: a known variable's own forms decide it, in either namespace.
        const formable = subject?.kind === "variable" || subject?.kind === "timed";
        const first = afterName && formable && subject.form === undefined
          && subject.colour === undefined && subject.modifiers.length === 0;
        const answer = formable ? lookup(subject.name) : { kind: "unknown" as const };
        const namespaced = formable && subject.name.includes(".");
        if (first && formable) {
          const forms = answer.kind === "known" ? answer.variable.forms : undefined;
          if (forms !== undefined && Object.hasOwn(forms, name)) {
            segments[segments.length - 1] = { ...subject, form: name };
            afterName = true;
            continue;
          }
          // A name in an extension's namespace waits for the registration that declares it, so it is
          // kept as the segment's form and refused by nothing (design D12).
          if (namespaced && answer.kind !== "known") {
            segments[segments.length - 1] = { ...subject, form: name };
            afterName = true;
            continue;
          }
        }
        // Jefferson's own names come before the theme, so `|dim` keeps its meaning where the theme
        // also carries a `dim` colour, and a later pipe name joins the reserved set by joining the
        // table (owner-rulings.md, 2026-11-24).
        const modifier = MODIFIERS.get(name);
        const colour = modifier === undefined && check(name) ? name : undefined;
        if (modifier === undefined && colour === undefined) {
          // A name in an extension's namespace that is none of the three waits: the check that knows
          // what that extension declares reads it later, so the parse keeps it and refuses nothing
          // (design D12).
          if (first && namespaced) {
            segments[segments.length - 1] = { ...subject, form: name };
            afterName = true;
            continue;
          }
          throw formatError(
            `names neither a modifier Jefferson implements nor a foreground colour of the theme: ${JSON.stringify("|" + name)}`,
          );
        }
        if (afterName && subject !== undefined) {
          if (subject.kind === "bar") {
            throw formatError(`puts a modifier on ${JSON.stringify(subject.calculation.written)}: ${JSON.stringify("|" + name)}`);
          }
          if (modifier !== undefined) {
            // A number name fills one slot of the chain's one formatting, checked as it is written.
            if ("fills" in modifier) {
              const refusal = numberRefusal(numberFills(subject.modifiers), modifier);
              if (refusal !== undefined) throw refusal;
            }
            segments[segments.length - 1] = { ...subject, modifiers: [...subject.modifiers, modifier] };
          }
          else if (colour !== undefined) segments[segments.length - 1] = { ...subject, colour };
        } else {
          const text = collapse(literal);
          const run = text.match(/\S+$/)?.[0];
          if (run === undefined) {
            throw formatError(`has a modifier with nothing before it: ${JSON.stringify("|" + name)}`);
          }
          const prefix = text.slice(0, text.length - run.length);
          if (prefix !== "") segments.push({ kind: "literal", text: prefix, modifiers: [] });
          segments.push({
            kind: "literal", text: run, modifiers: modifier === undefined ? [] : [modifier],
            ...(colour === undefined ? {} : { colour }),
          });
          literal = "";
        }
        afterName = true;
      }
    } else {
      literal += character;
      afterName = false;
    }
  }
  flush();
  return { segments, names, bar, pending, written };
}

/**
 * Parse a composed variable's kind text: a plain format, whose names are that set's values and
 * nothing else. It carries no modifier and no visual, and its sentences name the kind (design D13).
 */
export function parsePlain(values: readonly string[], kind: string, format: string): FormatSegment[] {
  const subject = `formats.${kind}`;
  format = collapse(format).trim();
  const segments: FormatSegment[] = [];
  let literal = "";
  const flush = (): void => {
    if (literal !== "") segments.push({ kind: "literal", text: collapse(literal), modifiers: [] });
    literal = "";
  };
  for (let index = 0; index < format.length; index++) {
    const character = format[index]!;
    if (character === "\\" && format[index + 1] !== undefined) {
      literal += format[index + 1];
      index++;
    } else if (character === "$") {
      const name = nameAt(format, index, subject);
      // Only `$bar(` is a visual here: a bare `$bar` is a name the set does not carry, and takes the
      // value row below like any other unknown name (design D13).
      if ((name === "bar" || name === "timed") && format[index + name.length + 1] === "(") {
        const close = format.indexOf(")", index);
        const written = close === -1 ? format.slice(index) : format.slice(index, close + 1);
        throw new Error(`${subject} puts a visual in a plain format: ${JSON.stringify(written)}`);
      }
      // A calculation is refused whatever values the set carries, as a visual is, and a bare `$calc`
      // with no `(` stays a value name the set must hold (design, "Plain formats, the timed piece and
      // the word calc").
      if (name === "calc" && format[index + name.length + 1] === "(") {
        const close = format.indexOf(")", index);
        const written = close === -1 ? format.slice(index) : format.slice(index, close + 1);
        throw new Error(`${subject} puts a calculation in a plain format: ${JSON.stringify(written)}`);
      }
      if (!values.includes(name)) {
        throw new Error(`${subject} names a value its composed variable does not carry: ${JSON.stringify("$" + name)}`);
      }
      flush();
      segments.push({ kind: "variable", name, modifiers: [] });
      index += name.length;
    } else if (character === "|") {
      const name = pipeNameAt(format, index);
      if (name === undefined) {
        literal += character;
      } else {
        throw new Error(`${subject} puts a modifier in a plain format: ${JSON.stringify("|" + name)}`);
      }
    } else {
      literal += character;
    }
  }
  flush();
  return segments;
}

const STYLE_KEYS = {
  fg: true, bg: true, bold: true, dim: true, italic: true, underline: true, inverse: true, strikethrough: true,
} satisfies Record<keyof ThemeStyle, true>;

/** Whether a name is a foreground colour of the theme it was built from. */
export type ForegroundCheck = (name: string) => name is ThemeColor;

/**
 * The one foreground probe: a name is a colour of this theme when its accessor answers, and not when
 * it throws. pi publishes no list of its names, so the theme itself is asked, at the pin through
 * `getFgAnsi` alone (`theme.js:212-216`, `:234`); every theme pi loads carries the same 49 names,
 * which needs no guard at render (design, "The theme's name set is invariant at the pin").
 */
export function foregroundCheck(theme: Theme): ForegroundCheck {
  return (name: string): name is ThemeColor => {
    try {
      theme.getFgAnsi(name as Parameters<Theme["getFgAnsi"]>[0]);
      return true;
    } catch {
      return false;
    }
  };
}

/**
 * Validate one style-shaped option and answer it as the theme styles it. The option's name is the
 * caller's, so a `fill` fault names `fill` and never "style" (design DEC-14).
 */
export function validateStyle(raw: unknown, theme: Theme, option: "style" | "fill" = "style"): ThemeStyle {
  if (raw === undefined) return {};
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error(`has a ${option} that is not an object`);
  }
  const isForeground = foregroundCheck(theme);
  /** The background half of the same question: only a style's `bg` asks it, never a `|name`. */
  const isBackground = (name: string): boolean => {
    try {
      theme.getBgAnsi(name as Parameters<Theme["getBgAnsi"]>[0]);
      return true;
    } catch {
      return false;
    }
  };
  const validated: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!Object.hasOwn(STYLE_KEYS, key)) {
      throw new Error(`has a ${option} key that pi's ThemeStyle does not have: ${JSON.stringify(key)}`);
    }
    if (key === "fg" || key === "bg") {
      // A name of this key's own slot is kept as the name; anything else may still be a concrete
      // colour, which only pi's parser can accept.
      if (typeof value === "string" && (key === "fg" ? isForeground(value) : isBackground(value))) {
        validated[key] = value;
        continue;
      }
      const message = `has a ${option} whose ${key} is neither a ${key === "fg" ? "foreground" : "background"}-slot theme token nor a color pi's parser accepts: ${JSON.stringify(value)}`;
      if (typeof value !== "string" && typeof value !== "number") throw new Error(message);
      try {
        validated[key] = parseColor(value);
      } catch {
        throw new Error(message);
      }
    } else {
      if (typeof value !== "boolean") {
        throw new Error(`has a ${option} attribute that is not a boolean: ${JSON.stringify(key)}`);
      }
      validated[key] = value;
    }
  }
  return validated as ThemeStyle;
}

function styledPiece(text: string, style: ThemeStyle, theme: Theme): string {
  if (text === "") return "";
  return Object.keys(style).length === 0 ? text : theme.style(text, style);
}

function mergedStyle(style: ThemeStyle, modifiers: readonly Modifier[]): ThemeStyle {
  return modifiers.reduce(
    (merged, modifier) => "style" in modifier ? { ...merged, [modifier.style]: true } : merged,
    style,
  );
}

/** A plain format's text: each literal and value joined, an absent value as nothing. */
export function resolvePlain(
  composed: ComposedSet<Readings>,
  segments: FormatSegment[],
  readings: Readings,
): string {
  return segments.map(segment => {
    if (segment.kind === "literal") return segment.text;
    // Neither visual is a plain format's, and neither carries a name the set holds: `parsePlain`
    // refuses a piece, so a `calc` segment reaches here only through a hand-built format.
    if (segment.kind === "bar" || segment.kind === "calc") return "";
    const value = composed.values[segment.name]?.(readings);
    return value === undefined ? "" : collapse(value);
  }).join("");
}

/**
 * A composed variable's text now: the kind its set selects, composed from that kind's own segments,
 * and nothing for a kind the segments do not hold. A key is looked up as an own key, never through
 * `Object.prototype`, so an inherited name is no kind at all.
 */
export function composeSelected(
  composed: ComposedSet<Readings>,
  plain: Readonly<Record<string, FormatSegment[]>>,
  readings: Readings,
): string {
  const key = composed.select(readings);
  const chosen = key === undefined || !Object.hasOwn(plain, key) ? undefined : plain[key];
  return chosen === undefined ? "" : resolvePlain(composed, chosen, readings);
}

/** What a resolution may be handed: an already-composed text, and the number the bar draws. */
export interface ResolveOptions {
  /** A composed variable's text, keyed by the variable's full name. */
  readonly preResolved?: Readonly<Record<string, string>>;
  /** The state in force's one number and fill, when that state draws the bar. */
  readonly bar?: { readonly number: number; readonly fill: ThemeStyle };
  /**
   * How many leading segments are the label the binding prepended, 0 or 1. The label is no content:
   * the hidden piece's two rules never trim it and never take it away (design D11).
   */
  readonly labelCount: number;
  /** The document's locale, absent when it sets none, so the platform's own default decides (D5). */
  readonly locale?: string;
}

/** What a resolution answered: the text it renders, and the hide instant of each timed piece it showed. */
export interface ResolvedFormat {
  readonly text: string;
  readonly expiries: readonly number[];
}

/**
 * The number a number modifier reads for one variable: a Boolean is no number, so its reading never
 * runs, and an answer that is not a finite number is no number either. The one home of the rule, so
 * `resolveFormat` and the reference's `Number` column cannot drift apart (design D4).
 */
export function numberOf(variable: InternalVariable, readings: Readings): number | undefined {
  const reading = variable.isBoolean?.() === true ? undefined : variable.number?.(readings);
  return reading === undefined || reading === null || !Number.isFinite(reading) ? undefined : reading;
}

/**
 * The one evaluator: a calculation's finite result, or no number when an operand has none — the
 * registry does not know it at this render, its reading is a `null` or missing number, it is a
 * Boolean, or its value is not finite — or when the result is not finite (a divisor that reads 0, a
 * `0 / 0`, an overflow). Each operand's number is read only through `numberOf`, and no text is read:
 * whether an operand's text is known is the blanking loop's question, never this one's. Exported
 * because the binding's once-per-sample slot calls it from another file (design, O1).
 */
export function calculatedNumber(
  calculation: Calculation, lookup: VariableLookup, readings: Readings,
): number | undefined {
  // One flattened list of operands and operators, in written order: a name's answer is its number or
  // no number, and the grammar has already promised an operator between any two operands.
  type Step = number | undefined | "+" | "-" | "*" | "/";
  const operands: Step[] = calculation.tokens.map(token => {
    if (token.kind === "operator") return token.operator;
    if (token.kind === "number") return token.value;
    const answer = lookup(token.name);
    return answer.kind === "known" ? numberOf(answer.variable, readings) : undefined;
  });
  // `*` and `/` bind before `+` and `-`, and each level reads left to right. A no-number operand
  // makes every product and sum it joins no number, so one answer carries the whole expression.
  let index = 0;
  const product = (): number | undefined => {
    let total = operands[index++] as number | undefined;
    while (index < operands.length) {
      const operator = operands[index];
      if (operator !== "*" && operator !== "/") break;
      index++;
      const right = operands[index++] as number | undefined;
      if (total === undefined || right === undefined) total = undefined;
      else total = operator === "*" ? total * right : total / right;
    }
    return total;
  };
  const sum = (): number | undefined => {
    let total = product();
    while (index < operands.length) {
      const operator = operands[index];
      if (operator !== "+" && operator !== "-") break;
      index++;
      const right = product();
      if (total === undefined || right === undefined) total = undefined;
      else total = operator === "+" ? total + right : total - right;
    }
    return total;
  };
  const result = sum();
  return result === undefined || !Number.isFinite(result) ? undefined : result;
}

export function resolveFormat(
  lookup: VariableLookup,
  segments: FormatSegment[],
  style: ThemeStyle,
  readings: Readings,
  width: number,
  theme: Theme,
  options: ResolveOptions,
): ResolvedFormat {
  /** The text a name arrives as: the composed text the binding handed in, else its own text or form. */
  const arrivedText = (variable: InternalVariable, name: string, form: string | undefined): string | undefined => {
    const pre = form === undefined && options.preResolved !== undefined && Object.hasOwn(options.preResolved, name)
      ? options.preResolved[name] : undefined;
    return pre !== undefined ? pre : form === undefined ? variable.text?.(readings) : variable.forms?.[form]?.(readings);
  };
  /**
   * Whether every operand of a calculation is known at this render, by the text each arrives as: a
   * composed operand is known by the kind text the binding pre-resolved (design, "The evaluator and
   * the results", answer 1).
   */
  const operandsKnown = (calculation: Calculation): boolean => calculation.tokens.every(token => {
    if (token.kind !== "name") return true;
    const answer = lookup(token.name);
    return answer.kind === "known" && arrivedText(answer.variable, token.name, undefined) !== undefined;
  });
  // Only what the format names is resolved, so only that can blank the instrument: a variable the
  // format leaves out has no bearing on this render (owner-rulings.md, 2026-11-16).
  const values = new Map<string, string>();
  for (const segment of segments) {
    if (segment.kind !== "variable") continue;
    const key = segment.form === undefined ? segment.name : `${segment.name}|${segment.form}`;
    if (values.has(key)) continue;
    const answer = lookup(segment.name);
    // A name is unknown when its extension provides no such variable, and a format naming one
    // renders nothing at all (ADR 0020; design D13).
    if (answer.kind !== "known") return { text: "", expiries: [] };
    const value = arrivedText(answer.variable, segment.name, segment.form);
    if (value === undefined) return { text: "", expiries: [] };
    values.set(key, collapse(value));
  }
  // A calculation blanks on the same rule a variable does: any operand the registry does not know at
  // this render, or whose text is unknown, leaves the instrument nothing (design, the reader table).
  for (const segment of segments) {
    if (segment.kind !== "calc") continue;
    if (!operandsKnown(segment.calculation)) return { text: "", expiries: [] };
  }
  /**
   * One timed piece: its text and the instant it hides at while it shows, and nothing when its
   * variable is unknown, carries no instant, or its seconds have run out. The piece never blanks the
   * instrument, because only what the format names outside `$timed(...)` can (design D11).
   */
  const timedPiece = (segment: Extract<FormatSegment, { kind: "timed" }>): { text: string; expiry: number } | undefined => {
    const answer = lookup(segment.name);
    if (answer.kind !== "known") return undefined;
    const changedAt = answer.variable.changedAt?.(readings);
    if (changedAt === undefined) return undefined;
    const value = arrivedText(answer.variable, segment.name, segment.form);
    if (value === undefined) return undefined;
    const shown = timed(collapse(value), changedAt, segment.seconds, readings.sampledAt);
    return shown === undefined ? undefined : { text: shown, expiry: expiresAt(changedAt, segment.seconds) };
  };
  const timedPieces = new Map<number, { text: string; expiry: number } | undefined>();
  for (const [index, segment] of segments.entries()) {
    if (segment.kind === "timed") timedPieces.set(index, timedPiece(segment));
  }
  // Each calculation's number, computed once per resolve: `arrived` writes it through the empty spec
  // and `texts` writes the same number through the chain's, so no text reads it twice (design, "The
  // evaluator and the results").
  const calculated = new Map<number, number | undefined>();
  for (const [index, segment] of segments.entries()) {
    if (segment.kind === "calc") calculated.set(index, calculatedNumber(segment.calculation, lookup, readings));
  }
  /** Whether this render hid a segment's text, which only a timed piece can do. */
  const hidden = (index: number): boolean => segments[index]!.kind === "timed" && timedPieces.get(index) === undefined;
  // The text a variable arrived as, before any modifier changed it: the colour reads this one.
  const arrived = segments.map((segment, index) => {
    if (segment.kind === "bar") return "";
    if (segment.kind === "timed") return timedPieces.get(index)?.text ?? "";
    if (segment.kind === "calc") {
      const number = calculated.get(index);
      return number === undefined ? "?" : formatNumber({}, number, options.locale);
    }
    return segment.kind === "literal" ? segment.text
      : values.get(segment.form === undefined ? segment.name : `${segment.name}|${segment.form}`)!;
  });
  /**
   * One variable's number, read the first time a piece whose chain writes a number modifier asks for
   * it, through the one rule the reference's `Number` column also reads (design D3, D4).
   */
  const numbers = new Map<string, number | undefined>();
  const numberNamed = (name: string): number | undefined => {
    if (numbers.has(name)) return numbers.get(name);
    const answer = lookup(name);
    const number = answer.kind === "known" ? numberOf(answer.variable, readings) : undefined;
    numbers.set(name, number);
    return number;
  };
  /**
   * One segment's text before styling: its chain's number formatting first, then each mutation in the
   * order the format writes it. `arrived` is left alone, so the variable's own colour still reads the
   * text it handed out (design D3; statusline, "A number modifier changes the value's text alone").
   */
  const texts = segments.map((segment, index) => {
    if (segment.kind === "bar" || hidden(index)) return "";
    const spec = numberSpec(segment.modifiers);
    // Literal text carries no number, so a number modifier on it changes nothing (owner-rulings R3),
    // and a calculation's number is the one this resolve already read for it.
    const number = spec === undefined || segment.kind === "literal" ? undefined
      : segment.kind === "calc" ? calculated.get(index) : numberNamed(segment.name);
    const base = spec === undefined || number === undefined ? arrived[index]! : formatNumber(spec, number, options.locale);
    return segment.modifiers.reduce((piece, modifier) => "mutate" in modifier ? modifier.mutate(piece) : piece, base);
  });
  // The content is every segment after the label, and a hidden piece's two rules are about it alone
  // (design D11 (a), (b)). A format with no timed piece in its content keeps every byte it had.
  const content = segments.map((_, index) => index).slice(options.labelCount);
  if (content.some(index => segments[index]!.kind === "timed")) {
    /** One edge: drop the whitespace a hidden piece left there, one literal at a time. */
    const trimEdge = (order: readonly number[], trim: (text: string) => string): void => {
      for (const index of order) {
        if (hidden(index)) continue;
        if (segments[index]!.kind !== "literal") return;
        texts[index] = trim(texts[index]!);
        if (texts[index] !== "") return;
      }
    };
    trimEdge(content, text => text.trimStart());
    trimEdge([...content].reverse(), text => text.trimEnd());
    // (b) When everything the content holds that is not whitespace is a timed piece that hid, the
    // label and its gap go too: a known empty value, or a bar at no width, still keeps them.
    const onlyHidden = content.every(index => hidden(index)
      || segments[index]!.kind === "literal" && texts[index]!.trim() === "");
    if (onlyHidden) return { text: "", expiries: [] };
  }
  // A bar draws the one number the binding normalised, and never reads a text for it. Its operands
  // are the names the format writes, so an unknown one blanks the instrument as any other's does,
  // and each is known exactly as any name the format writes is: by the text it arrives as (D7).
  const barSegment = segments.find(segment => segment.kind === "bar");
  let drawn = "";
  if (barSegment !== undefined) {
    // A bar the state in force draws blanks on the same rule a text piece does: some operand's text
    // is unknown, judged once the state in force is resolved and never at bind (design, the bar).
    if (options.bar === undefined || !operandsKnown(barSegment.calculation)) return { text: "", expiries: [] };
    const nonBar = texts.reduce((sum, piece) => sum + visibleWidth(piece), 0);
    const barWidth = Math.max(0, width - nonBar);
    drawn = drawBar(barWidth, options.bar.number, style, options.bar.fill)
      .map(part => styledPiece(part.text, part.style, theme))
      .join("");
  }
  const text = segments.map((segment, index) => {
    if (segment.kind === "bar") return drawn;
    if (hidden(index)) return "";
    const merged = mergedStyle(style, segment.modifiers);
    // The format's own colour is the strongest, so the variable's foreground is asked only for a
    // piece the format does not colour: a provider's colour the user's format covers never runs,
    // and a colour it would have thrown about is never reported (owner-rulings.md, 2026-11-24).
    const answer = segment.kind === "variable" || segment.kind === "timed"
      ? lookup(segment.name) : { kind: "unknown" as const };
    const declared = answer.kind === "known" ? answer.variable.foreground : undefined;
    const token = segment.colour === undefined && declared !== undefined ? declared(arrived[index]!, theme) : undefined;
    const foreground = segment.colour ?? token;
    return styledPiece(texts[index]!, foreground === undefined ? merged : { ...merged, fg: foreground }, theme);
  }).join("");
  // The instants a showing piece hides at reach the store; a text of nothing has nothing to expire.
  const expiries = text === "" ? [] : [...timedPieces.values()].flatMap(piece => piece === undefined ? [] : [piece.expiry]);
  return { text, expiries };
}

/** What one instrument's parsed formats answer about it, or the one fault that refuses it. */
export type FormatInspection =
  | { readonly names: readonly string[]; readonly bar: Calculation | undefined; readonly composed: string | undefined }
  | { readonly refused: "second-bar" | "second-composed"; readonly second: string };

/**
 * One state's three formats: the text it renders, and the two a reported flag's value picks instead.
 * A state is the top level or one honoured threshold layered on it (design D1). The shape is the same
 * whether the formats are parsed or bound, so the record that names them and the walk over them have
 * one home.
 */
export interface StateFormats<F = Parsed> {
  readonly format: F;
  readonly active?: F;
  readonly inactive?: F;
}

/**
 * The formats an instrument-wide reader walks, in the one order every such reader takes: the state
 * list as it stands, and within each state `format`, then `active`, then `inactive`. The inspector
 * and every reader of `names`, `bar` and `pending` read this list, so which formats an instrument
 * answers for is stated once (design D4, D7).
 */
export function stateFormats<F>(states: readonly StateFormats<F>[]): F[] {
  return states.flatMap(state => [state.format,
    ...(state.active === undefined ? [] : [state.active]),
    ...(state.inactive === undefined ? [] : [state.inactive])]);
}

/**
 * The one inspector over an instrument's formats: every name they write, the one bar, and the
 * composed variable among them — or a second of either. It is the single home of "the formats name
 * a variable", and every rule that turns on that question reads it (design D8).
 */
export function inspectFormats(parsed: readonly Parsed[], lookup: VariableLookup): FormatInspection {
  const names: string[] = [];
  const composed: string[] = [];
  let bar: Calculation | undefined;
  for (const format of parsed) {
    for (const name of format.names) if (!names.includes(name)) names.push(name);
    if (format.bar === undefined) continue;
    // Two arguments are one bar when their identity keys match, so whitespace makes no second bar
    // and `100` against `100.0` does (design, "The bar").
    if (bar !== undefined && format.bar.key !== bar.key) return { refused: "second-bar", second: format.bar.written };
    bar = format.bar;
  }
  for (const name of names) {
    const answer = lookup(name);
    if (answer.kind === "known" && answer.variable.composed !== undefined) composed.push(name);
  }
  if (composed.length > 1) return { refused: "second-composed", second: `$${composed[1]}` };
  return { names, bar, composed: composed[0] };
}

/**
 * The one home of the provider-name rules: an instrument's formats naming a variable its extension
 * does not provide, or a `|name` directly after one that is no form that extension declares. The
 * sentence comes without the instrument; its caller puts that in front (design D12; D13's
 * `unknown-provider-name` rows).
 */
export function providerNameFault(
  parsed: readonly Parsed[], lookup: VariableLookup, namespaces: readonly string[],
): string | undefined {
  /** One name's fault, or nothing when its extension provides it (or is no provider of this read). */
  const nameFault = (name: string): string | undefined => {
    const { extension } = splitVariableKey(name);
    if (!namespaces.includes(extension)) return undefined;
    const answer = lookup(name);
    // A pending answer is never a fault: this check runs only when no key is pending.
    if (answer.kind === "pending") return undefined;
    if (answer.kind === "unknown") return `names $${name}, which ${extension} does not provide`;
    return undefined;
  };
  for (const format of parsed) {
    for (const segment of format.segments) {
      if (segment.kind === "literal") continue;
      if (segment.kind === "calc" || segment.kind === "bar") {
        // A calculation's operand names are the names its piece writes, and no segment carries one:
        // the piece carries its tokens.
        for (const token of segment.calculation.tokens) {
          if (token.kind !== "name") continue;
          const fault = nameFault(token.name);
          if (fault !== undefined) return fault;
        }
        continue;
      }
      const fault = nameFault(segment.name);
      if (fault !== undefined) return fault;
      if (segment.kind !== "variable" || segment.form === undefined) continue;
      // Only a name this check judges, and one the registry knows, has forms to judge: a name outside
      // the namespaces, or a pending one, is another check's to refuse.
      const { extension } = splitVariableKey(segment.name);
      const answer = lookup(segment.name);
      if (!namespaces.includes(extension) || answer.kind !== "known") continue;
      const forms = answer.variable.forms;
      if (forms !== undefined && Object.hasOwn(forms, segment.form)) continue;
      return `puts |${segment.form} after $${segment.name}, which is no form ${extension} declares for it, no modifier and no colour of the theme`;
    }
  }
  return undefined;
}
