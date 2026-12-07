/**
 * The configuration reader: owns the extension's `pi-jefferson.json` surface.
 *
 * It resolves where the two documents live, then reads and parses the one that applies, reads the
 * `rows` list as rows of instruments, applies the default row and the cells ceiling, and resolves
 * each instrument at parse time through the source's registry. Every name a document writes is
 * normalized once here (design 5, 8; M12). A document it refuses renders the default row and warns;
 * that is the whole of its error handling.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  CONFIG_DIR_NAME,
  getAgentDir,
  type Theme,
  type ThemeStyle,
} from "@earendil-works/pi-coding-agent";

import {
  containProvided,
  instrumentBindings,
  type BindInstrument,
  type ConfiguredInstrument,
  type DrawnInstrument,
  type InstrumentSettings,
} from "./components/instruments/instrument-binding.ts";
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./components/instruments/instrument.ts";
import { ALIGNMENTS, DISTRIBUTIONS, type Cell, type CellAlign, type Row } from "./components/row/row.ts";
import type { ComposedSet } from "./instrument-contract.ts";
import { splitVariableKey, type VariableLookup } from "./components/variables/variable.ts";
import type { Fault } from "./faults.ts";
import {
  foregroundCheck,
  inspectFormats,
  parseFormat,
  parsePlain,
  providerNameFault,
  stateFormats,
  validateStyle,
  type ForegroundCheck,
  type FormatSegment,
  type Parsed,
  type StateFormats,
} from "./format.ts";
import { pendingSentence, unknownSentence } from "./placement.ts";
import { isProvidedName, normalizeName, writtenName } from "./registration.ts";
import { readThresholds, type Threshold, type ThresholdFault } from "./thresholds.ts";
import type { Readings } from "./data/session-data-store.ts";

/** Whether a configuration value is one of `ALIGNMENTS`. */
function isAlign(value: unknown): value is CellAlign {
  return typeof value === "string" && ALIGNMENTS.some((align) => align === value);
}

/** A tuple's values as a message spells them: `"content" or "equal"`. */
function orList(values: readonly string[]): string {
  const quoted = values.map((value) => `"${value}"`);
  return quoted.slice(0, -1).join(", ") + ` or ${quoted[quoted.length - 1]}`;
}

/** Where a document lives, what it may read, and the registry it resolves names against. */
export interface ConfigurationSource {
  agentPath: string;
  projectPath: string;
  projectTrusted: boolean;
  theme: Theme;
  /** The declaration registered under a full name, or `undefined`. */
  resolve(name: string): InstrumentDeclaration | undefined;
  /** What one variable's full name means: Jefferson's, an extension's, or a namespace not yet here. */
  variable: VariableLookup;
  /** The declaration an entry renders when no registered name answers it: `blank`. */
  fallback: InstrumentDeclaration;
  /** Open the notice path for a placed instrument that bound after the read and names `$notice`. */
  noticeNamed(): void;
  /** Hold `apply` until the name registers, or until the install whose read asked is released. */
  watch(name: string, apply: (declaration: InstrumentDeclaration) => void): void;
  /** Hold `apply` until the extension registers, or until that same install is released. */
  watchExtension(extension: string, apply: () => void): void;
  /** Keep a hide instant a render collected, which the composition root hands the live store. */
  expireAt(instant: number): void;
  /** Record a fault this read found, which the composition root delivers after startup completes. */
  report(fault: Fault): void;
}

/** One name the document wrote that no instrument answered, and the row that placed it. */
export interface UnknownName {
  /** The spelling the document used, which is the one every message quotes. */
  written: string;
  /** The name it means: a bare name is the `jefferson.default.*` one. */
  normalized: string;
  /** The 1-based row that placed it: only a row's entry is reported, because only it renders blank. */
  row: number;
}

/** One namespace a placed instrument names that has not registered, and the instrument's spelling. */
export interface PendingNamespace {
  /** The spelling the document used for the instrument, which is the one the warning quotes. */
  written: string;
  /**
   * The full name the placement means, which need not be the spelling the row used: the outcome rule
   * matches every per-name fact by this name (design D3).
   */
  normalized: string;
  /** The extension whose registration the instrument waits on. */
  extension: string;
}

/**
 * The file's own state, as the read found it: none at all, one it could not read or parse, one it
 * rejected for a reason, or one it accepted — with whether that file places any row. It is the one
 * home of why the default row may show, and each warning's words are composed from it (design D2).
 */
export type FileState =
  | { readonly kind: "none" }
  | { readonly kind: "unreadable" }
  | { readonly kind: "rejected"; readonly reason: string }
  | { readonly kind: "accepted"; readonly rows: boolean };

/**
 * One instrument a row writes, with the static facts the reference shows: the row and position it
 * sits at (counted from 1, as every message counts them), the spelling the row used, the full name
 * the registry and the definitions are keyed by, where the row put it, and the very holder object its
 * cell holds — absent past its row's tenth, where the footer draws nothing (design D2, D4, D7).
 */
export interface Placement {
  readonly row: number;
  readonly position: number;
  readonly written: string;
  readonly full: string;
  readonly holder: { readonly current: DrawnInstrument } | undefined;
  /** The alignment the document wrote for it, `left` when it wrote none (design D4). */
  readonly align: CellAlign;
}

/**
 * One instrument the file in force defines: its bare key as a row writes it, the full name the read
 * keys it by, and the top-level format exactly as the file wrote it (design D2, D14).
 */
export interface Definition {
  readonly key: string;
  readonly name: string;
  readonly format: string;
}

/** One row as it was read, with the placements it wrote, so `rows` and `placements` come from one walk. */
interface PlacedRow {
  readonly row: Row<DrawnInstrument>;
  readonly placements: readonly Placement[];
}

export interface Configuration {
  rows: Row<DrawnInstrument>[];
  /**
   * Every instrument every row writes, including the entries past each row's tenth, in row order and
   * then the row's order: one list the reference reads for the whole page (design D2).
   */
  placements: readonly Placement[];
  /**
   * Every name whose settings were refused, with the part the read or the join wrote for it, keyed by
   * the full name. Returned by reference, so the join's later write reaches the reference (design D2).
   */
  refusals: ReadonlyMap<string, string>;
  /** Every instrument the file in force defines, in the order the block wrote them (design D2). */
  definitions: readonly Definition[];
  /** The empty lines the footer renders between each pair of rows. */
  rowGap: number;
  /**
   * Whether some placed instrument's formats can name `$notice`. The composition root passes it to
   * the feed, which subscribes to no notice event and scans no entry without it (design D10).
   */
  namesNotice: boolean;
  /** The document path this read chose, which is the one its warnings print. */
  path: string;
  /** The file's state, which the reference states once and the warnings are composed from (D2). */
  file: FileState;
  /**
   * Every name the document names that no instrument answered, as data: startup drops the ones the
   * registry answers by the time startup completes and composes the rest (design 12).
   */
  unknownNames: readonly UnknownName[];
  /** Every namespace a placed instrument names that had not registered when the document was read. */
  pendingNamespaces: readonly PendingNamespace[];
  /**
   * The tag the accepted document named, canonicalized, or `undefined` when it named none or the
   * document was not accepted. The reference's `Number` examples format in it, matching what a
   * placed instrument writes in the same locale (design D6).
   */
  locale: string | undefined;
}

/**
 * The unreadable file's phrase, written once: `fileStateWarning` composes the warning from it and the
 * reference states the same words in its source statement, so neither writes the phrase twice (D13).
 */
export const UNREADABLE = "could not be read or parsed";

export const DEFAULT_CELLS = 10;
export const MAX_CELLS = 10;
const DEFAULT_ROW_GAP = 1;
const MAX_ROW_GAP = 3;

/**
 * The keys a 0.12.0 document wrote a row with at its top level. Any of them is a row this change
 * retired, so the whole document is refused rather than read into a placeholder.
 */
const RETIRED_KEYS = ["cells", "id", "distribution"] as const;

/** The shape a document writes its rows in: one row of one entry, which both messages show. */
const ROWS_FORM = '{"rows": [[{"instrument": "model"}]]}';

/** A document the extension refused: the default row renders, none of it. */
class RejectedConfiguration extends Error {}

/** The namespace a document's own definitions live in: they never enter the registry (design D14). */
const CUSTOM_PREFIX = "jefferson.custom.";

/** The shared variable whose name opens the notice path, written once here (design D10). */
const NOTICE_VARIABLE = "notice";

/** The full name a written `instruments` key or row entry could define: its own when it is dotted. */
function definitionName(written: string): string {
  return written.includes(".") ? written : CUSTOM_PREFIX + written;
}

/** The bare key a full definition name is written by: the reverse of `definitionName` (design D2). */
function definitionKey(name: string): string {
  return name.startsWith(CUSTOM_PREFIX) ? name.slice(CUSTOM_PREFIX.length) : name;
}

/** The sentence a settings value that is not an object takes: one home for the two paths that refuse it. */
const notAnObjectSentence = (quoted: string): string => `the instruments configuration for ${quoted} is not an object`;

/**
 * The sentence a `format` that is not a string takes, at the place that wrote it. One builder serves
 * `format` and the two flag formats, because they are one rule about one kind of value (design D5).
 */
const notAFormatSentence = (place: string, key: "format" | "active" | "inactive" = "format"): string =>
  `${place} has ${key === "format" ? "a" : `an ${key}`} format that is not a string`;

/**
 * One definition's declaration, or the fault that refuses the document. A definition writes the
 * format its declaration's default format is, offers every key a shipped declaration offers, and
 * carries no default label (design D8, D14; owner-rulings.md, 2026-11-30).
 */
function definitionOf(written: string, raw: unknown): InstrumentDeclaration {
  const quoted = JSON.stringify(written);
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new RejectedConfiguration(notAnObjectSentence(quoted));
  }
  const format = (raw as Record<string, unknown>).format;
  if (format !== undefined && typeof format !== "string") {
    throw new RejectedConfiguration(notAFormatSentence(`instrument ${quoted}`));
  }
  if (format === undefined) {
    throw new RejectedConfiguration(
      `instrument ${quoted} writes no format, and Jefferson ships no instrument by that name`,
    );
  }
  return { name: definitionName(written), defaultFormat: format, options: OFFERED_OPTIONS };
}

/** One settings object's values as the document wrote them, before any composed set is known. */
interface ParsedSettings {
  parsed?: Parsed;
  /** The state's format while the instrument's flag last reported true, parsed as `format` is. */
  active?: Parsed;
  /** The state's format while the instrument's flag last reported false. */
  inactive?: Parsed;
  style?: ThemeStyle;
  label?: string;
  fill?: ThemeStyle;
  /** The kinds the state wrote, their texts raw: the set they are judged against comes later. */
  rawFormats?: Record<string, string>;
  /** The keys the state wrote, which the key policy judges once the inspector has answered. */
  keys: readonly string[];
}

/** Which channel a fault takes: the whole document, or that instrument alone on the ledger. */
type Channel = "document" | "instrument";

/** One fault, on the channel it takes and with the kind the ledger dedupes it by. */
interface Refusal {
  readonly refuses: { readonly channel: Channel; readonly kind: string; readonly part: string };
}

/** What reading one instrument's settings answered. */
type SettingsOutcome =
  | Refusal
  /** Held for the join: the namespaces it waits on, and the count's sentence it already earned. */
  | { readonly pending: readonly string[]; readonly overFour?: string }
  | {
    readonly settings: ConfiguredInstrument;
    readonly overFour?: string;
  };

/** What one read gathers as it walks the document. */
interface Reading {
  unknownNames: UnknownName[];
  /**
   * Each unresolved provided name, and every cell of this read that names it: the very holder object
   * its cell holds, which the join writes through (design D2, D4).
   */
  holders: Map<string, Array<{ current: DrawnInstrument }>>;
  /** Each held instrument's raw block value, keyed by full name. */
  held: Map<string, unknown>;
  /** Each held instrument's full name, the keys it waits on, and the spelling it was written with. */
  waits: Map<string, Set<string>>;
  /** The document's own definitions, by full name: they last the read and never enter the registry. */
  definitions: Map<string, InstrumentDeclaration>;
  writings: Map<string, string>;
  /**
   * Each name whose settings were refused, with the part the refusal wrote: its entries render the
   * fallback instrument, and the reference shows the part verbatim (design D2, D3).
   */
  refusals: Map<string, string>;
  /** Every namespace a placed instrument names that has not registered. */
  pendingNamespaces: PendingNamespace[];
  /**
   * The settings faults found while the document normalized. They wait here, because a document a
   * later row or key rejects never installs, and a fault about it would be a warning about something
   * the user never had (the published rule is that only an accepted document's faults are reported).
   */
  faults: Fault[];
}

/**
 * The place one written threshold's fault names: the instrument as the path prints it, the key and
 * the 1-based written position. One function serves both paths and names nothing else (ADR 0015;
 * design DEC-14).
 */
function thresholdPlace(subject: string, position: number): string {
  return `${subject}, thresholds ${position}:`;
}

/** What a fault the reader answers on its own says, on the path that prints `subject`. */
function thresholdFaultSentence(subject: string, fault: ThresholdFault): string {
  switch (fault.kind) {
    case "settings-thresholds": return `${subject} has thresholds that is not a list`;
    case "settings-threshold": return `${thresholdPlace(subject, fault.position)} is not an object`;
    case "settings-threshold-active-at":
      return `${thresholdPlace(subject, fault.position)} has an activeAt that is not a whole number at or above 0`;
    case "settings-threshold-duplicate":
      return `${thresholdPlace(subject, fault.position)} repeats the threshold at ${fault.activeAt}`;
  }
}

/** The composed set one instrument's composed variable carries, or `undefined` when it names none. */
function composedSetOf(composed: string | undefined, lookup: VariableLookup): ComposedSet<Readings> | undefined {
  if (composed === undefined) return undefined;
  const answer = lookup(composed);
  return answer.kind === "known" ? answer.variable.composed : undefined;
}

/**
 * One instrument's settings, read on whichever channel it takes: the whole document for one of
 * Jefferson's own, that instrument alone on the ledger for a provided one. The formats are parsed
 * before the keys are checked, because the parse is what decides which keys the instrument supports
 * (design D8, D12; J1(b)).
 */
function settingsFor(
  declaration: InstrumentDeclaration,
  written: string,
  raw: unknown,
  source: ConfigurationSource,
  check: ForegroundCheck,
): SettingsOutcome {
  const provided = isProvidedName(declaration.name);
  const consequence = provided ? "; it renders blank" : "";
  const quoted = JSON.stringify(written);
  const subject = provided ? quoted : `instrument ${quoted}`;

  const refuse = (channel: Channel, kind: string, part: string): Refusal =>
    ({ refuses: { channel, kind, part } });
  /** A sentence about one of the instrument's keys, on the place that wrote it. */
  const say = (text: string, place = subject): string => `${place} ${text}${consequence}`;
  /**
   * An instrument's own key, which every path words as its possessive: the instrument's, or the
   * place phrase's when a threshold wrote it (ADR 0015; design DEC-14).
   */
  const sayPossessive = (text: string, place = subject): string =>
    `${place === subject ? `${subject}'s` : place} ${text}${consequence}`;
  /** A sentence the parser wrote, forwarded whole after the instrument or the place it is about. */
  const sayForwarded = (text: string, place = subject): string =>
    `${place === subject ? `${quoted}'s` : place} ${text}${consequence}`;

  if (raw !== undefined && (typeof raw !== "object" || raw === null || Array.isArray(raw))) {
    return refuse(provided ? "instrument" : "document", "settings-shape", provided
      ? say("is configured with a value that is not an object")
      : notAnObjectSentence(quoted));
  }
  const entry = (raw ?? {}) as Record<string, unknown>;

  /** One settings object's values, parsed, or the fault that refuses it. */
  const values = (settings: Readonly<Record<string, unknown>>, place: string): { values: ParsedSettings } | Refusal => {
    const sentence = (text: string): string => say(text, place);
    /**
     * A value the settings carry: the two paths word it differently, and each keeps the sentence it
     * has always written — the provided one says what the entry is configured with, and Jefferson's
     * own says what its settings have.
     */
    const carries = (text: string): string => provided
      ? say(`is configured with ${text}`, place)
      : sentence(`has ${text}`);
    let parsed: Parsed | undefined;
    const format = settings.format;
    if (format !== undefined) {
      if (typeof format !== "string") {
        return refuse(provided ? "instrument" : "document", "settings-format",
          provided ? carries("a format that is not a string") : notAFormatSentence(place));
      }
      try {
        parsed = parseFormat(source.variable, format, check);
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        return refuse(provided ? "instrument" : "document", "settings-parse", sayForwarded(error.message, place));
      }
    }
    let label: string | undefined;
    if (settings.label !== undefined) {
      if (typeof settings.label !== "string") return refuse(provided ? "instrument" : "document", "settings-label", carries("a label that is not a string"));
      label = settings.label;
    }
    let style: ThemeStyle | undefined;
    if (settings.style !== undefined) {
      try {
        style = validateStyle(settings.style, source.theme);
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        return refuse(provided ? "instrument" : "document", "settings-style",
          provided ? say("is configured with a style Jefferson cannot use", place) : sentence(error.message));
      }
    }
    let fill: ThemeStyle | undefined;
    if (settings.fill !== undefined) {
      try {
        fill = validateStyle(settings.fill, source.theme, "fill");
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        return refuse(provided ? "instrument" : "document", "settings-fill",
          provided ? say("is configured with a fill Jefferson cannot use", place) : sentence(error.message));
      }
    }
    /**
     * One of the two flag formats, parsed by every rule a `format` is parsed by. The value checks run
     * here, before the key policy, because the inspector and `drawsBar` read the parses (design D5
     * steps 1 and 2).
     */
    const flagFormat = (key: "active" | "inactive"): { parsed?: Parsed } | Refusal => {
      const value = settings[key];
      if (value === undefined) return {};
      if (typeof value !== "string") {
        return refuse(provided ? "instrument" : "document", `settings-${key}`, provided
          ? carries(`an ${key} format that is not a string`)
          : notAFormatSentence(place, key));
      }
      try {
        return { parsed: parseFormat(source.variable, value, check) };
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        return refuse(provided ? "instrument" : "document", `settings-${key}`, sayForwarded(`${key} ${error.message}`, place));
      }
    };
    const active = flagFormat("active");
    if ("refuses" in active) return active;
    const inactive = flagFormat("inactive");
    if ("refuses" in inactive) return inactive;
    let rawFormats: Record<string, string> | undefined;
    const formats = settings.formats;
    if (formats !== undefined) {
      if (typeof formats !== "object" || formats === null || Array.isArray(formats)) {
        return refuse(provided ? "instrument" : "document", "settings-formats", carries("formats that is not an object"));
      }
      rawFormats = {};
      for (const [kind, text] of Object.entries(formats)) {
        if (typeof text !== "string") {
          return refuse(provided ? "instrument" : "document", "settings-formats-string", provided
            ? sentence(`is configured with a formats kind ${JSON.stringify(kind)} whose format is not a string`)
            : sayPossessive(`formats has a kind whose format is not a string: ${JSON.stringify(kind)}`, place));
        }
        rawFormats[kind] = text;
      }
    }
    return {
      values: {
        ...(parsed === undefined ? {} : { parsed }),
        ...(active.parsed === undefined ? {} : { active: active.parsed }),
        ...(inactive.parsed === undefined ? {} : { inactive: inactive.parsed }),
        ...(style === undefined ? {} : { style }),
        ...(label === undefined ? {} : { label }),
        ...(fill === undefined ? {} : { fill }),
        ...(rawFormats === undefined ? {} : { rawFormats }),
        keys: Object.keys(settings),
      },
    };
  };

  const top = values(entry, subject);
  if ("refuses" in top) return top;

  // Every written threshold is judged in the order it was written, its own values parsed first.
  let honoured: readonly Threshold<ParsedSettings>[] | undefined;
  let overFour: string | undefined;
  if (entry.thresholds !== undefined) {
    const read = readThresholds<ParsedSettings, Refusal>(
      entry.thresholds, provided ? quoted : subject,
      (settings, position) => {
        const place = thresholdPlace(provided ? quoted : subject, position);
        const read = values(settings, place);
        return "refuses" in read ? { refused: read } : { settings: read.values };
      },
    );
    if ("fault" in read) {
      const sentence = read.fault.kind === "settings-thresholds" && provided
        ? `${quoted} is configured with thresholds that is not a list`
        : thresholdFaultSentence(provided ? quoted : subject, read.fault);
      return refuse(provided ? "instrument" : "document", read.fault.kind, `${sentence}${consequence}`);
    }
    if ("refused" in read) return read.refused;
    honoured = read.honoured;
    overFour = read.overFour;
  }

  // Every state's formats, parsed: the top level's written one or the declaration's default, and each
  // threshold's own where it wrote one, else the top level's (design D8's "an instrument's formats").
  // A state's two flag formats are the two keys only where that state writes them: `settingsFor`
  // copies no key down, so the layering above supplies the top level's (design D1).
  const defaultParsed = parseFormat(source.variable, declaration.defaultFormat, check);
  const topParsed = top.values.parsed ?? defaultParsed;
  const stateOf = (settings: ParsedSettings): StateFormats => ({
    format: settings.parsed ?? topParsed,
    ...(settings.active === undefined ? {} : { active: settings.active }),
    ...(settings.inactive === undefined ? {} : { inactive: settings.inactive }),
  });
  const stateList: StateFormats[] = [stateOf(top.values), ...(honoured ?? []).map(threshold => stateOf(threshold.settings))];
  // Every format of every state, in the one order each instrument-wide reader walks (design D4, D7).
  const states = stateFormats(stateList);
  const inspected = inspectFormats(states, source.variable);
  // The extensions an instrument's formats name, read from the names and not the inspector's answer:
  // an answer that refuses still names them, and the join keys on them (design D8, D12).
  const namespaces = [...new Set(states
    .flatMap(state => state.names)
    .filter(name => name.includes("."))
    .map(name => splitVariableKey(name).extension))];
  // How one fault reaches a reader: `own` is the channel the instrument's kind takes whatever its
  // formats name, and every fault that needs no provider is judged on it below, before any name can
  // be pending. `channel` is the one D12's check uses, where a named extension's answer is the
  // question (design D8, D13).
  const own: Channel = provided ? "instrument" : "document";
  const channel: Channel = provided || namespaces.length > 0 ? "instrument" : "document";
  // Whether any state's format draws a bar, read from the parses rather than the inspector's answer:
  // an answer that refuses still leaves the bar question open, and this one cannot.
  const drawsBar = states.some(state => state.bar !== undefined);

  if ("refused" in inspected && inspected.refused === "second-bar") {
    return refuse(own, "second-bar", `${subject} draws two bars: ${inspected.second}`);
  }

  // The key policy: a key the declaration does not offer is refused with the unknown-option
  // sentence, and a key it offers is refused when no format supports it (design D8). Two of the
  // three conditional keys need only the parse, so they are judged here, where a held instrument
  // cannot hide them; `formats` needs a composed variable, which D12's check answers below.
  const statesWithKeys: Array<{ keys: readonly string[]; place: string }> = [
    { keys: top.values.keys, place: subject },
    ...(honoured ?? []).map((threshold, index) => ({
      keys: threshold.settings.keys,
      place: thresholdPlace(provided ? quoted : subject, index + 1),
    })),
  ];
  let writesFormats: string | undefined;
  for (const [index, state] of statesWithKeys.entries()) {
    for (const key of state.keys) {
      if (index > 0 && key === "thresholds") {
        return refuse(own, "settings-option", say("carries a thresholds list inside a threshold", state.place));
      }
      if (!declaration.options.includes(key)) {
        return refuse(own, "settings-option", provided
          ? say(`is configured with ${JSON.stringify(key)}, which the instrument does not declare`, state.place)
          : say(`carries an option its declaration does not have: ${JSON.stringify(key)}`, state.place));
      }
      if ((key === "thresholds" || key === "fill") && !drawsBar) {
        return refuse(own, "option-without-format",
          `${state.place}'s ${key} ${key === "thresholds" ? "need" : "needs"} a bar${consequence}`);
      }
      if (key === "formats" && writesFormats === undefined) writesFormats = state.place;
    }
  }

  // A name in an extension's namespace may still be pending, so the parts that depend on that
  // registration wait for the join. The instrument is held with the reader's share it already
  // earned, because the join keeps only its settings (design D12).
  const pending = [...new Set(states.flatMap(state => state.pending))];
  if (pending.length > 0) {
    return { pending, ...(overFour === undefined ? {} : { overFour }) };
  }

  if ("refused" in inspected) {
    return refuse(channel, "second-composed", `${subject} names two composed variables: ${inspected.second}`);
  }

  // The one provider-dependent check: every name in an extension's namespace, and the `|name` after
  // it, judged against the registration now in hand (design D12).
  if (namespaces.length > 0) {
    const fault = providerNameFault(states, source.variable, namespaces);
    if (fault !== undefined) {
      return refuse("instrument", "unknown-provider-name", sayForwarded(`format ${fault}`));
    }
  }

  const composed = inspected.composed;
  const set = composedSetOf(composed, source.variable);
  // `formats` keys a composed variable's kinds, and the composed variable may be the name that was
  // pending: the question is answered here, once a composed variable is in hand or known to be none.
  if (writesFormats !== undefined && set === undefined) {
    return refuse(channel, "option-without-format", `${writesFormats}'s formats need a composed variable${consequence}`);
  }

  /** One state's kind texts, parsed against the composed variable's values, or `undefined`. */
  const kinds = (settings: ParsedSettings, place: string): { formats?: Record<string, FormatSegment[]> } | Refusal => {
    if (settings.rawFormats === undefined) return {};
    if (set === undefined) return {};
    const formats: Record<string, FormatSegment[]> = {};
    for (const [kind, text] of Object.entries(settings.rawFormats)) {
      if (!Object.hasOwn(set.formats, kind)) {
        return refuse(channel, "settings-formats-kind",
          sayPossessive(`formats names a kind $${composed ?? ""} does not carry: ${JSON.stringify(kind)}`, place));
      }
      try {
        formats[kind] = parsePlain(Object.keys(set.values), kind, text);
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        return refuse(channel, "settings-formats-parse", sayForwarded(error.message, place));
      }
    }
    return { formats };
  };

  const topKinds = kinds(top.values, subject);
  if ("refuses" in topKinds) return topKinds;
  const boundThresholds: Threshold<InstrumentSettings>[] = [];
  for (const [index, threshold] of (honoured ?? []).entries()) {
    const place = thresholdPlace(provided ? quoted : subject, index + 1);
    const parsed = kinds(threshold.settings, place);
    if ("refuses" in parsed) return parsed;
    const { keys: _keys, rawFormats: _raw, ...rest } = threshold.settings;
    boundThresholds.push({
      activeAt: threshold.activeAt,
      settings: {
        ...rest,
        parsed: rest.parsed ?? topParsed,
        ...(parsed.formats === undefined ? {} : { formats: parsed.formats }),
      },
    });
  }
  // The instrument's flag, settled here once from the declarations in hand, and only where the
  // instrument writes a key: the first name its formats write, in the inspector's order, whose
  // variable its extension now declares boolean. The binding renders from that name and never works
  // the flag out again, so the flag the check accepted is the flag the pick reads (design D4, D5
  // steps 4 and 5). Both refusals take `channel`, because each turns on what a named variable is.
  const writtenKeys = new Set(statesWithKeys.flatMap(state => [...state.keys]));
  const flagKey = writtenKeys.has("active") ? "active" as const
    : writtenKeys.has("inactive") ? "inactive" as const
    : undefined;
  let flag: string | undefined;
  if (flagKey !== undefined) {
    const flags: string[] = [];
    for (const name of inspected.names) {
      const answer = source.variable(name);
      if (answer.kind !== "known" || answer.variable.isBoolean?.() !== true) continue;
      flags.push(name);
      if (flags.length === 2) break;
    }
    if (flags.length === 0) {
      return refuse(channel, `settings-${flagKey}`,
        sayPossessive(`${flagKey} needs a flag, and no variable its formats name is one`));
    }
    if (flags.length > 1) return refuse(channel, "second-flag", `${subject} names two flags: $${flags[1]}`);
    flag = flags[0];
  }

  const { keys: _keys, rawFormats: _raw, ...topSettings } = top.values;
  return {
    settings: {
      ...topSettings,
      parsed: topParsed,
      ...(topKinds.formats === undefined ? {} : { formats: topKinds.formats }),
      ...(honoured === undefined ? {} : { thresholds: boundThresholds }),
      ...(flag === undefined ? {} : { flag }),
    },
    ...(overFour === undefined ? {} : { overFour }),
  };
}

/** What a document says about its instruments: the binding's inputs, and nothing else. */
interface InstrumentConfiguration {
  configured: Map<string, ConfiguredInstrument>;
}

/**
 * The `instruments` block: each key read by the name it means, its settings judged on its own
 * channel, and every instrument whose formats name an unregistered namespace held for the join
 * (design D12; J1(b)).
 */
function readInstruments(
  raw: unknown, source: ConfigurationSource, reading: Reading, check: ForegroundCheck,
): InstrumentConfiguration {
  const configured = new Map<string, ConfiguredInstrument>();
  if (raw === undefined) return { configured };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new RejectedConfiguration("the instruments value is not an object");
  }
  // The document's own definitions are built before anything resolves, so both the block and the
  // row's key consult them before the registry, and no known name is reported as unknown (D14).
  for (const [name, value] of Object.entries(raw)) {
    if (name.includes(".")) continue;
    if (source.resolve(normalizeName(name)) !== undefined) continue;
    reading.definitions.set(definitionName(name), definitionOf(name, value));
  }
  // Each key as written, by the name it means: two registered spellings of one instrument are
  // refused, and two spellings of an unregistered one are two inert entries.
  const written = new Map<string, string>();
  for (const [name, value] of Object.entries(raw)) {
    const definition = reading.definitions.get(definitionName(name));
    // Both spellings of one definition answer the same normalized name, so the guard below refuses
    // the document when the block writes both, as it does for a shipped instrument (design D14).
    const normalized = definition === undefined ? normalizeName(name) : definition.name;
    const earlier = written.get(normalized);
    written.set(normalized, name);
    const declaration = definition ?? source.resolve(normalized);
    // An entry whose instrument has not registered draws no warning, whatever it holds: its settings
    // are checked when that instrument registers (owner-rulings.md, 2026-11-16).
    if (declaration === undefined) {
      // Only a provided name can still register, so only its raw value waits for the watch (design 9).
      if (isProvidedName(normalized)) {
        reading.held.set(normalized, value);
        reading.waits.set(normalized, new Set([normalized]));
        reading.writings.set(normalized, name);
      }
      continue;
    }
    // Two spellings of one registered instrument are a mistake the block cannot settle: the document
    // is refused and the message quotes both keys as written (2.6).
    if (earlier !== undefined) {
      throw new RejectedConfiguration(
        `the instruments block configures ${JSON.stringify(earlier)} and ${JSON.stringify(name)}, which are one instrument`,
      );
    }
    const outcome = settingsFor(declaration, name, value, source, check);
    if ("refuses" in outcome) {
      if (outcome.refuses.channel === "document") throw new RejectedConfiguration(outcome.refuses.part);
      reading.refusals.set(normalized, outcome.refuses.part);
      reading.faults.push({ scope: normalized, kind: outcome.refuses.kind, part: outcome.refuses.part });
      continue;
    }
    // The count's sentence moves only for settings this name accepted (design DEC-11).
    if (outcome.overFour !== undefined) {
      reading.faults.push({ scope: normalized, kind: "thresholds-over-four", part: outcome.overFour });
    }
    if ("pending" in outcome) {
      // The instrument is held on the namespaces it waits for: its settings are read again at the
      // join, when the registration that answers them is in hand.
      reading.held.set(normalized, value);
      reading.waits.set(normalized, new Set(outcome.pending));
      reading.writings.set(normalized, name);
      continue;
    }
    configured.set(normalized, outcome.settings);
  }
  return { configured };
}

/**
 * The row a read shows when the file places none: ten `blank` placements whose spelling comes from the
 * one rule that reverses `normalizeName`, so no literal `blank` is written here (design D2, D14).
 */
function defaultRow(bind: BindInstrument, source: ConfigurationSource): PlacedRow {
  const written = writtenName(source.fallback.name);
  const cells: Cell<DrawnInstrument>[] = [];
  const placements: Placement[] = [];
  for (let position = 1; position <= DEFAULT_CELLS; position++) {
    const holder: { current: DrawnInstrument } = { current: bind(source.fallback) };
    cells.push({ holder, align: ALIGNMENTS[0] });
    placements.push({ row: 1, position, written, full: source.fallback.name, holder, align: ALIGNMENTS[0] });
  }
  return { row: { distribution: DISTRIBUTIONS[0], cells }, placements };
}

/** One read's rows and placements together, built from the one list of placed rows (design D2). */
function assembled(
  placed: readonly PlacedRow[],
): { rows: Row<DrawnInstrument>[]; placements: readonly Placement[] } {
  return { rows: placed.map(one => one.row), placements: placed.flatMap(one => one.placements) };
}

/**
 * One row, from its list of instruments. The first MAX_CELLS entries are its cells, in order, and
 * every entry is validated, so a fault or an unknown name past the ceiling still answers. An empty
 * list is rejected: a row of no instruments has nothing to render. `index` is 0-based and internal;
 * every message places the row by its 1-based position, which is the number a user counts to.
 */
function normalizeRow(
  raw: unknown, index: number, reading: Reading, bind: BindInstrument, source: ConfigurationSource,
): PlacedRow {
  const place = `row ${index + 1}:`;
  if (!Array.isArray(raw)) {
    throw new RejectedConfiguration(`${place} is not a list; a row is a list of instruments, as ${ROWS_FORM}`);
  }
  if (raw.length === 0) {
    throw new RejectedConfiguration(`${place} is empty; a row lists the instruments it renders`);
  }

  const cells: Cell<DrawnInstrument>[] = [];
  const placements: Placement[] = [];
  for (const [position, entry] of raw.entries()) {
    const at = `row ${index + 1}, instrument ${position + 1}:`;
    // The entry is an object: not an array, not null, not a primitive.
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      throw new RejectedConfiguration(`${at} is not an object; declare {"instrument": "model"}`);
    }
    const unknownKey = Object.keys(entry).find((key) => key !== "instrument" && key !== "align");
    if (unknownKey !== undefined) {
      throw new RejectedConfiguration(
        `${at} has an unrecognised key ${JSON.stringify(unknownKey)}; an instrument in a row takes only "instrument" and "align"`,
      );
    }
    const fields = Object.entries(entry);
    const instrumentValue = fields.find(([key]) => key === "instrument")?.[1];
    const alignValue = fields.find(([key]) => key === "align")?.[1];
    if (instrumentValue === undefined) {
      throw new RejectedConfiguration(`${at} no "instrument" named`);
    }
    if (typeof instrumentValue !== "string" || instrumentValue === "") {
      throw new RejectedConfiguration(`${at} "instrument" is not a non-empty string`);
    }
    if (alignValue !== undefined && !isAlign(alignValue)) {
      throw new RejectedConfiguration(`${at} align is not ${orList(ALIGNMENTS)}: ${JSON.stringify(alignValue)}`);
    }
    const align: CellAlign = alignValue === undefined ? "left" : alignValue;
    // The document's own definition answers before the registry, by either spelling (design D14).
    const definition = reading.definitions.get(definitionName(instrumentValue));
    const normalized = definition === undefined ? normalizeName(instrumentValue) : definition.name;
    // A provided instrument whose settings were refused renders the fallback: the instrument
    // exists, its settings do not, and the one warning already named it (design 13). One held on an
    // unregistered namespace renders it too, until the join swaps the holder (design D12).
    const refused = reading.refusals.has(normalized);
    const held = reading.waits.has(normalized);
    const declaration = refused ? undefined : definition ?? source.resolve(normalized);
    // One typo does not take down the statusline: the cell renders the fallback and the warning
    // names the spelling the document wrote. Collect unknown names before truncating, so a typo past
    // the ceiling still warns though its cell is not rendered. A name joins once per row it is
    // written in, and the first spelling of it is the one every message prints. A held Jefferson
    // instrument has its declaration, so a name waiting on a namespace never joins here.
    if (declaration === undefined && !refused
      && !reading.unknownNames.some((unknown) => unknown.row === index + 1 && unknown.normalized === normalized)) {
      reading.unknownNames.push({ written: instrumentValue, normalized, row: index + 1 });
    }
    // A placed instrument naming a namespace that has not registered warns once per instrument and
    // namespace, in the spelling it was written with (design D12).
    if (held) {
      for (const key of reading.waits.get(normalized) ?? []) {
        if (key === normalized) continue;
        if (!reading.pendingNamespaces.some(one => one.written === instrumentValue && one.extension === key)) {
          reading.pendingNamespaces.push({ written: instrumentValue, normalized, extension: key });
        }
      }
    }
    // The ceiling truncates last: the first MAX_CELLS entries render, and the guard rather than a
    // break keeps every entry past it validated and checked for unknowns. A placement past the
    // ceiling is still listed, with no holder, because the footer draws nothing there (design D2).
    let holder: { current: DrawnInstrument } | undefined;
    if (cells.length < MAX_CELLS) {
      const resolved = declaration !== undefined && !held ? declaration : source.fallback;
      holder = { current: bind(resolved) };
      cells.push({ holder, align });
      // An entry naming an instrument that is held joins its watch: when the key arrives, this
      // read's bind fills the holder (design D9, D12).
      if ((declaration === undefined || held) && !refused) {
        const recorded = reading.holders.get(normalized);
        if (recorded === undefined) reading.holders.set(normalized, [holder]);
        else recorded.push(holder);
      }
    }
    placements.push({
      row: index + 1, position: position + 1, written: instrumentValue, full: normalized, holder, align,
    });
  }
  return { row: { distribution: DISTRIBUTIONS[0], cells }, placements };
}

/**
 * The canonical language tag a document's `locale` names, or the one rejection. A value the platform
 * cannot answer numbers in refuses the document rather than falling back in silence (design D5; M11).
 */
function readLocale(value: unknown): string {
  const rejection = (): RejectedConfiguration =>
    new RejectedConfiguration(`locale must be a language tag such as "en-US": ${JSON.stringify(value)}`);
  // The string check runs first: `Intl.getCanonicalLocales(5)` answers `[]` rather than throwing and
  // `null` throws a `TypeError`, which this reader would otherwise rethrow past the document's own
  // rejection and install no footer (design D5).
  if (typeof value !== "string") throw rejection();
  try {
    const [canonical] = Intl.getCanonicalLocales(value);
    if (canonical !== undefined && Intl.NumberFormat.supportedLocalesOf([canonical]).length > 0) return canonical;
  } catch {
    // A malformed tag throws a `RangeError`, which is this same rejection and nothing else.
  }
  throw rejection();
}

/** A document's rows, the empty lines its footer renders between them, and the notice's gate. */
interface NormalizedDocument {
  /** Each row as read, with its placements, for `assembled` to split into the read's two lists (D2). */
  placed: readonly PlacedRow[];
  rowGap: number;
  namesNotice: boolean;
  pendingNamespaces: readonly PendingNamespace[];
  /** Whether the document itself places rows, which `FileState` records beside its kind (D2). */
  rowsPlaced: boolean;
  /** The tag the document named, canonicalized, which the read answers beside its rows (D6). */
  locale: string | undefined;
}

/** Normalize the document: a retired top-level key refuses it; otherwise its rows come from `rows`, or the default row when it declares none. */
function normalizeDocument(
  document: unknown, reading: Reading, source: ConfigurationSource, check: ForegroundCheck,
): NormalizedDocument {
  if (typeof document !== "object" || document === null || Array.isArray(document)) {
    throw new RejectedConfiguration("the configuration file is not an object");
  }
  const doc = document as Record<string, unknown>;

  // A retired key answers before `rows`, `rowGap` and `instruments`, and one message serves every
  // one of them: it is the only migration help a user gets, so it must fix all of them in one edit.
  if (RETIRED_KEYS.some((key) => key in doc)) {
    throw new RejectedConfiguration(
      `a row at the top level is retired; declare rows as ${ROWS_FORM} and drop any top-level id or distribution`,
    );
  }

  let rawRows: unknown[];
  if ("rows" in doc) {
    if (!Array.isArray(doc.rows)) {
      throw new RejectedConfiguration("the rows value is not a list");
    }
    rawRows = doc.rows;
  } else {
    // No `rows` means no declared row, so the default row renders; the shortcut that read the
    // document itself as one row is the retired shape the guard above refuses.
    rawRows = [];
  }

  // Read before any row: a value the reader cannot use refuses the whole document. pi-tui would
  // floor `1.5` and clamp `-1` in silence.
  // shortcut: no unknown row or document key is warned on, so a misspelt `rowGap` renders the
  // default space without a word; upgrade by adding an unknown-key rule when a second misspelling
  // hurts, as its own change.
  let rowGap = DEFAULT_ROW_GAP;
  if ("rowGap" in doc) {
    const value = doc.rowGap;
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > MAX_ROW_GAP) {
      throw new RejectedConfiguration(`rowGap must be a whole number from 0 to ${MAX_ROW_GAP}: ${JSON.stringify(value)}`);
    }
    rowGap = value;
  }

  // The locale is read after `rowGap`, so a document wrong in both is rejected for `rowGap`, and
  // before anything binds, so every instrument renders in the tag it names (design D5).
  const locale = "locale" in doc ? readLocale(doc.locale) : undefined;

  const { configured } = readInstruments(doc.instruments, source, reading, check);
  const binding = instrumentBindings(check, source.variable, source.expireAt, configured, locale);
  /**
   * Every name a placed instrument's formats write, gathered as the cells bind: the read's notice
   * gate and the join's hook both read this one map, and gathering the names here is what keeps the
   * gate and the placement from disagreeing (design D10). `bind` hands back the contained form.
   */
  const boundNames = new Map<string, readonly string[]>();
  // Every instrument whose formats name an extension's variable is bound through the outer boundary,
  // at the reader's bind and the join's alike, so neither moment can miss it; Jefferson's own
  // instruments that name none stay unwrapped (design D12).
  const bind: BindInstrument = declaration => {
    const bound = binding(declaration);
    boundNames.set(declaration.name, bound.names);
    return bound.namespaces.length === 0
      ? bound
      : containProvided(bound, bound.namespaces, fault => source.report(fault));
  };
  const placed = rawRows.length === 0
    ? [defaultRow(bind, source)]
    : rawRows.map((raw, index) => normalizeRow(raw, index, reading, bind, source));
  // The placed formats decide it, the default row's included, and a held instrument counts only
  // when the join binds it: an instrument no row places never opens the notice path (design D10).
  const namesNotice = [...boundNames.values()].some(names => names.includes(NOTICE_VARIABLE));
  // Only now, with the whole document normalized: a rejected read registers no watch and reports no
  // fault, so a settings fault found above is delivered only for a document that installs.
  for (const fault of reading.faults) source.report(fault);

  // The join: one watch per key a held instrument waits on, and the callback that empties its set
  // reads the instrument's settings against the lookup as it now stands (design D12).
  const known = new Map<string, InstrumentDeclaration>();
  for (const name of new Set([...reading.waits.keys(), ...reading.holders.keys()])) {
    // A row's own name is a key of its own: nothing configured it, so the registration that supplies
    // it is the one thing the placement waits for (design D12).
    const keys = reading.waits.get(name) ?? new Set([name]);
    const written = reading.writings.get(name) ?? name;
    const join = (): void => {
      const declaration = known.get(name) ?? reading.definitions.get(name) ?? source.resolve(name);
      if (declaration === undefined) return;
      const outcome = settingsFor(declaration, written, reading.held.get(name), source, check);
      // A fault found at the join refuses that instrument alone and reaches the ledger: the document
      // it belongs to is already installed, so there is nothing left to reject (design D12).
      if ("refuses" in outcome) {
        // The part is kept under the full name as well as reported, so the reference shows the words
        // the warning does (design D2, D3).
        reading.refusals.set(name, outcome.refuses.part);
        source.report({ scope: name, kind: outcome.refuses.kind, part: outcome.refuses.part });
        return;
      }
      // A registration can answer the namespace that brought the join and leave another still
      // pending — an instrument naming two of an extension's sibling namespaces does exactly that
      // — so the instrument waits on each new one and the join runs again when it lands (design
      // D12). The namespace is named in the startup warning from here, where it is first known.
      if ("pending" in outcome) {
        for (const namespace of outcome.pending) {
          if (!keys.has(namespace)) {
            keys.add(namespace);
            source.watchExtension(namespace, release(namespace));
          }
          if (!reading.pendingNamespaces.some(one => one.written === written && one.extension === namespace)) {
            reading.pendingNamespaces.push({ written, normalized: name, extension: namespace });
          }
        }
        return;
      }
      configured.set(name, outcome.settings);
      const bound = bind(declaration);
      const holders = reading.holders.get(name) ?? [];
      for (const holder of holders) holder.current = bound;
      // A placed instrument that names `$notice` opens the notice path now, because the read could
      // not see it: its settings were pending (design D10).
      if (holders.length > 0 && (boundNames.get(name) ?? []).includes(NOTICE_VARIABLE)) source.noticeNamed();
      // A provider that registers after the read warns through the ledger, after its settings land.
      if (outcome.overFour !== undefined) {
        source.report({ scope: name, kind: "thresholds-over-four", part: outcome.overFour });
      }
    };
    /** One key arriving: dropped, and the join runs once the instrument waits on nothing. */
    const release = (key: string): (() => void) => () => {
      if (!keys.delete(key)) return;
      if (keys.size === 0) join();
    };
    for (const key of keys) {
      if (key === name) source.watch(name, declaration => { known.set(name, declaration); release(key)(); });
      else source.watchExtension(key, release(key));
    }
  }
  return {
    placed, rowGap, namesNotice, pendingNamespaces: reading.pendingNamespaces, rowsPlaced: rawRows.length > 0, locale,
  };
}

/**
 * What an accepted document has to say for itself, or `undefined` when it has nothing to say. The
 * delivery point hands it the names the registry still does not answer, and the namespaces a placed
 * instrument named that have not registered (design D12, D13).
 */
export function acceptedWarning(
  path: string,
  unknownNames: readonly UnknownName[],
  pendingNamespaces: readonly PendingNamespace[],
): string | undefined {
  // Each part's words come from the rule's own sentences, so the warning and the reference cannot
  // spell one outcome two ways; the row prefix is this composer's alone (design D3).
  const parts = unknownNames.map((unknown) => `row ${unknown.row}: ${unknownSentence(unknown.written)}`);
  for (const pending of pendingNamespaces) parts.push(pendingSentence(pending.written, pending.extension));
  return parts.length === 0 ? undefined : `pi-jefferson: ${path} ${parts.join("; ")}`;
}

/**
 * What a file's own state has to say for itself, or `undefined` when it has nothing to say. The
 * unreadable and rejected states speak here, in the words the read has always written; an accepted
 * file's warning is `acceptedWarning`'s, so this answers nothing for it (design D2).
 */
export function fileStateWarning(path: string, file: FileState): string | undefined {
  switch (file.kind) {
    case "none":
    case "accepted": return undefined;
    case "unreadable": return `pi-jefferson: ${path} ${UNREADABLE}; rendering the default row`;
    case "rejected": return `pi-jefferson: ${path} was rejected (${file.reason}); rendering the default row`;
  }
}

/** The two documents the extension reads: the agent's own, and a trusted project's copy. */
export function configurationPaths(cwd: string): { agentPath: string; projectPath: string } {
  return {
    agentPath: join(getAgentDir(), "pi-jefferson.json"),
    projectPath: join(cwd, CONFIG_DIR_NAME, "pi-jefferson.json"),
  };
}

/**
 * Read the configuration the source points at: the project document replaces the
 * agent document whole, and is read only when the project is trusted. Absent or empty
 * configuration yields the default row with no warning; a present but rejected document
 * yields the default row and a warning.
 */
export function readConfiguration(source: ConfigurationSource): Configuration {
  // One check per read, built from the theme the read is handed: every parse below asks it, so the
  // language reads no host state and the theme is asked once per boundary, not once per name.
  const check = foregroundCheck(source.theme);
  const bind = instrumentBindings(check, source.variable, source.expireAt);
  const path =
    source.projectTrusted && existsSync(source.projectPath) ? source.projectPath : source.agentPath;
  if (!existsSync(path)) {
    return {
      ...assembled([defaultRow(bind, source)]),
      refusals: new Map(),
      definitions: [],
      rowGap: DEFAULT_ROW_GAP,
      namesNotice: false,
      path,
      file: { kind: "none" },
      unknownNames: [],
      pendingNamespaces: [],
      locale: undefined,
    };
  }

  let document: unknown;
  try {
    document = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return {
      ...assembled([defaultRow(bind, source)]),
      refusals: new Map(),
      definitions: [],
      rowGap: DEFAULT_ROW_GAP,
      namesNotice: false,
      path,
      file: { kind: "unreadable" },
      unknownNames: [],
      pendingNamespaces: [],
      locale: undefined,
    };
  }

  try {
    const reading: Reading = {
      unknownNames: [], holders: new Map(), held: new Map(), waits: new Map(), writings: new Map(),
      definitions: new Map(), refusals: new Map(), pendingNamespaces: [], faults: [],
    };
    const normalized = normalizeDocument(document, reading, source, check);
    return {
      ...assembled(normalized.placed),
      refusals: reading.refusals,
      definitions: [...reading.definitions.values()].map(definition => ({
        key: definitionKey(definition.name), name: definition.name, format: definition.defaultFormat,
      })),
      rowGap: normalized.rowGap,
      namesNotice: normalized.namesNotice,
      path,
      file: { kind: "accepted", rows: normalized.rowsPlaced },
      unknownNames: reading.unknownNames,
      pendingNamespaces: normalized.pendingNamespaces,
      locale: normalized.locale,
    };
  } catch (error) {
    if (error instanceof RejectedConfiguration) {
      return {
        ...assembled([defaultRow(bind, source)]),
        refusals: new Map(),
        definitions: [],
        rowGap: DEFAULT_ROW_GAP,
        namesNotice: false,
        path,
        file: { kind: "rejected", reason: error.message },
        unknownNames: [],
        pendingNamespaces: [],
        locale: undefined,
      };
    }
    throw error;
  }
}
