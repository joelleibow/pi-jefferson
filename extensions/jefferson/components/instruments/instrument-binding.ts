/** Binds a configured format and style to an instrument declaration: the instrument that renders. */
import type { Theme, ThemeColor, ThemeStyle } from "@earendil-works/pi-coding-agent";

import { FOUNDATIONAL_OPTIONS, OFFERED_OPTIONS, type Instrument, type InstrumentDeclaration } from "./instrument.ts";
import { DEFAULT_THRESHOLDS, layerThreshold, stateAt, type Threshold } from "../../thresholds.ts";
import { percentDrawn } from "../visuals/bar.ts";
import {
  collapse,
  composeSelected,
  foregroundCheck,
  inspectFormats,
  parseFormat,
  parsePlain,
  resolveFormat,
  stateFormats,
  type ForegroundCheck,
  type FormatSegment,
  type Parsed,
  type StateFormats,
} from "../../format.ts";
import { splitVariableKey, variableKey, type InternalVariable, type VariableLookup } from "../variables/variable.ts";
import type { ComposedSet } from "../../instrument-contract.ts";
import type { Readings } from "../../data/session-data-store.ts";
import type { FieldType, FieldValue, ReadingsView } from "../../data/field-value.ts";
import type { Fault } from "../../faults.ts";
import type { ProvidedDeclaration, VariableDeclaration } from "../../instrument-contract.ts";

export type BindInstrument = (declaration: InstrumentDeclaration) => DrawnInstrument;

/**
 * The row's instrument as every reader of a placement knows it: what the footer draws, the top-level
 * state's written format, and the one draw the reference asks for. `BoundInstrument` adds the facts
 * only `bind` and `containProvided` read, and `containProvided` answers this narrower shape because
 * that is what it can honour (design D4).
 */
export interface DrawnInstrument extends Instrument {
  /**
   * The top-level state's written format: the file's text for the top level, or the declaration's
   * default where the file writes none. Reading it chooses no state and runs no provider code.
   */
  readonly topLevelFormat: string;
  /**
   * What the instrument draws at `width` for those readings, and the written text of the format the
   * same per-sample choice put in force — with no expiry handed to the store, so the reference reads
   * one value without arming the footer's timer (design D4).
   */
  drawn(readings: Readings, width: number, theme: Theme): { readonly text: string; readonly format: string };
}

/**
 * The row's instrument, plus the facts its composition needs outside a render: the top-level state's
 * `fills` fixed at bind, which needs no reading; the extensions whose variables its formats name,
 * which scope the outer boundary (design D12; `containProvided` is their one reader); and every name
 * the formats write across every state, which the read's notice gate asks (design D8, D10).
 */
export interface BoundInstrument extends DrawnInstrument {
  readonly topLevelFills: boolean;
  readonly namespaces: readonly string[];
  readonly names: readonly string[];
}

/** One settings object, the top level's or a threshold's: what the document wrote, and nothing more. */
export type InstrumentSettings = Omit<ConfiguredInstrument, "thresholds" | "flag">;

/**
 * What the document wrote for one instrument: the top level's settings, and the honoured threshold
 * list. `parsed` and `style` are absent when the document wrote neither, so the top level and every
 * threshold share one shape and the binding's defaults complete it (design D8).
 */
export interface ConfiguredInstrument {
  /** The state's format, parsed by the read; absent means the declaration's default format. */
  parsed?: Parsed;
  /** The state's format while the instrument's flag last reported true, parsed by the read. */
  active?: Parsed;
  /** The state's format while the instrument's flag last reported false, parsed by the read. */
  inactive?: Parsed;
  style?: ThemeStyle;
  label?: string;
  /** A composed variable's configured kind texts, parsed by the read against that set's values. */
  formats?: Record<string, FormatSegment[]>;
  /** The top-level fill after validation, layered on the style for the bar's filled columns. */
  fill?: ThemeStyle;
  /**
   * The one flag the settings check accepted, by full name, settled once at the read or the join from
   * the declarations in hand (design D4). Absent means the instrument writes neither key, or writes
   * one only where the reader drops it, so nothing picks.
   */
  flag?: string;
  /**
   * The reader's honoured list, stored as it is: sorted ascending, at most four, none above 100.
   * Absent means the defaults, and an empty list means no threshold at all (design DEC-2).
   */
  thresholds?: readonly Threshold<InstrumentSettings>[];
}

/**
 * One state of an instrument, bound once when the instrument is bound: what its render reads, with
 * nothing re-derived per frame (design DEC-4). At most five states exist per instrument, and each
 * binds at most three of these: its `format`, `active` and `inactive` (design D2).
 */
interface BoundState {
  readonly segments: FormatSegment[];
  /** How many leading segments are the label the binding prepended: 0 or 1 (design D11). */
  readonly labelCount: number;
  readonly style: ThemeStyle;
  readonly fill: ThemeStyle;
  readonly fills: boolean;
  readonly composed: ComposedSet<Readings> | undefined;
  /** Every kind text this state renders, parsed: its own where it wrote one, else the default. */
  readonly plain: Readonly<Record<string, FormatSegment[]>>;
  /** The format's text as the file wrote it, which the reference shows as the state in force (D4). */
  readonly written: string;
}

/**
 * One state's three bound formats: each a `BoundState` of its own, because the label and its gap,
 * the composed choice, the kind texts and the fill all answer for one format (design D2).
 */
type BoundStateFormats = StateFormats<BoundState>;

/** What choosing a state for one sample answered: the normalised number and its state, or a throw. */
type Outcome =
  | { readonly kind: "reading"; readonly number: number | undefined; readonly state: BoundState }
  | { readonly kind: "thrown"; readonly error: unknown };

/**
 * The one home of decision 15's `<what>`: one word for each thing a value may be. Both a report that
 * carries the wrong type and a provided function that returns one answer it, so the two rows cannot
 * drift.
 */
export function describeValue(value: unknown): string {
  if (value === undefined) return "nothing";
  if (value === null) return "null";
  switch (typeof value) {
    case "string": return "a string";
    case "number": return "a number";
    case "boolean": return "a boolean";
    case "bigint": return "a bigint";
    case "symbol": return "a symbol";
    case "function": return "a function";
    // Arrays are objects here, as the table's row says.
    default: return "an object";
  }
}

/** What adapting one provided declaration refuses, in the order its four checks run (design D8). */
export type ProvidedRefusal =
  | { refused: "member-unusable"; member: "fills" | "options" }
  | { refused: "option-unimplemented"; option: string }
  | { refused: "label-not-string" };

/** A JSON object, which is what every member shaped as a map must be. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Adapt one provided declaration to a Jefferson declaration, or refuse it. It adapts the
 * declaration's own members and parses nothing: the format a provider writes is the vet's to parse,
 * against the variables that registration carries (design D8, D15).
 */
export function adaptProvidedDeclaration(
  name: string, declaration: ProvidedDeclaration,
): InstrumentDeclaration | ProvidedRefusal {
  // The payload crossed a bus as `unknown`, so its members are read as the values they may be.
  const members = declaration as unknown as Record<string, unknown>;
  if (members.fills !== undefined && typeof members.fills !== "boolean") {
    return { refused: "member-unusable", member: "fills" };
  }
  if (members.options !== undefined
    && !(Array.isArray(members.options) && members.options.every(option => typeof option === "string"))) {
    return { refused: "member-unusable", member: "options" };
  }
  const declared = (members.options ?? []) as readonly string[];
  // The keys the parse decides are accepted whatever the declaration names; one Jefferson does not
  // implement is refused, and the first offending name decides, as written (design D8).
  for (const option of declared) {
    if (!(OFFERED_OPTIONS as readonly string[]).includes(option)) return { refused: "option-unimplemented", option };
  }
  if (members.defaultLabel !== undefined && typeof members.defaultLabel !== "string") {
    return { refused: "label-not-string" };
  }
  return {
    name,
    defaultFormat: members.defaultFormat as string,
    ...(members.defaultLabel === undefined ? {} : { defaultLabel: members.defaultLabel as string }),
    ...(members.fills === undefined ? {} : { fills: members.fills as boolean }),
    options: Object.freeze([...new Set([...FOUNDATIONAL_OPTIONS, ...declared])]),
  };
}

/**
 * Adapt a registration's variable set to Jefferson's internal shape. Every function a provider
 * writes runs behind one guard: the call is guarded, a thenable's rejection is observed, and a
 * result outside the member's declared type is a fault recorded once under the variable's own scope
 * (design D3, D7, D13). A fault yields the member's own absent value: unknown text blanks the
 * instrument, a number that is no number draws 0, and a colour yields `undefined` so the cell's own
 * style stands (owner-rulings.md, 2026-11-16).
 */
export function adaptProvidedVariables(
  extension: string,
  variables: Readonly<Record<string, VariableDeclaration>>,
  view: () => ReadingsView,
  record: (fault: Fault) => void,
  declaredType: (field: string) => FieldType | undefined,
): Readonly<Record<string, InternalVariable>> {
  const adapted: Record<string, InternalVariable> = {};
  for (const [name, declaration] of Object.entries(variables)) {
    const scope = variableScope(extension, name);
    const member = declaration as unknown as Record<string, unknown>;
    /** The variable's subject, with the insert that names which member faulted. */
    const subject = (insert = ""): string => `${variableSubject(extension, name)}${insert}`;

    /**
     * What one provider call answered: the value, or the fault that answered instead of it. A throw
     * and a promise are told apart because a number's two answers differ — a throw is unknown, and a
     * promise is no number (design D7).
     */
    type Called = { readonly value: unknown } | { readonly fault: "throw" | "promise" };
    /**
     * The provider's call, and only it, inside the guard: classifying what it returned runs outside,
     * so a `then` getter that throws is the outer boundary's to catch (design D13).
     */
    const call = (insert: string, run: () => unknown): Called => {
      let value: unknown;
      try {
        value = run();
      } catch {
        record({ scope, kind: "throw", part: `${subject(insert)} threw` });
        return { fault: "throw" };
      }
      if ((typeof value === "object" && value !== null || typeof value === "function")
        && typeof (value as { then?: unknown }).then === "function") {
        // The rejection is observed, so a provider's promise cannot take pi down with it.
        (value as { then(onFulfilled: undefined, onRejected: () => void): void }).then(undefined, () => {});
        record({ scope, kind: "promise", part: `${subject(insert)} returned a promise` });
        return { fault: "promise" };
      }
      return { value };
    };

    /** A member that must answer text or nothing; `undefined` is unknown, not a fault (M8). */
    const text = (insert: string, run: () => unknown): string | undefined => {
      const called = call(insert, run);
      if ("fault" in called) return undefined;
      if (called.value === undefined || typeof called.value === "string") return called.value;
      record({
        scope, kind: "wrong-type",
        part: `${subject(insert)} returned ${describeValue(called.value)}, where text is declared`,
      });
      return undefined;
    };

    /** The two messages the declaration carried, for whichever half it is: both are optional text. */
    const messages: Pick<InternalVariable, "group" | "meaning"> = {
      ...(member.group === undefined ? {} : { group: member.group as string }),
      ...(member.meaning === undefined ? {} : { meaning: member.meaning as string }),
    };

    // One definition of the colour's guard, spread into whichever half the variable is: the D13
    // `wrong-type` and `bad-colour` sentences for a foreground are written once.
    const foreground: Pick<InternalVariable, "foreground"> = member.foreground === undefined ? {} : {
      foreground: (value: string, theme: Theme): ThemeColor | undefined => {
        const colour = member.foreground as (value: string) => unknown;
        const called = call("'s foreground", () => colour(value));
        if ("fault" in called) return undefined;
        const token = called.value;
        if (token === undefined) return undefined;
        if (typeof token !== "string") {
          record({
            scope, kind: "wrong-type",
            part: `${subject("'s foreground")} returned ${describeValue(token)}, where a theme colour is declared`,
          });
          return undefined;
        }
        // The language's own check, built from the theme this render is handed, so pi's
        // `Theme.style` never meets a name it would throw on (design D13's `bad-colour` row).
        if (!foregroundCheck(theme)(token)) {
          record({
            scope, kind: "bad-colour",
            part: `${subject("'s foreground")} named ${JSON.stringify(token)}, which the theme does not have`,
          });
          return undefined;
        }
        return token;
      },
    };

    if (member.composed !== undefined) {
      const composed = member.composed as Record<string, unknown>;
      const select = composed.select as (readings: ReadingsView) => unknown;
      const values = composed.values as Readonly<Record<string, (readings: ReadingsView) => unknown>>;
      adapted[name] = {
        composed: {
          select: () => text("'s select", () => select(view())),
          values: Object.fromEntries(Object.entries(values).map(([value, resolver]) => [
            value,
            () => text(`'s value ${value}`, () => resolver(view())),
          ])),
          // A copy, so a provider's later change to its own object cannot reach the binding.
          formats: { ...(composed.formats as Readonly<Record<string, string>>) },
        },
        ...messages,
        ...foreground,
      };
      continue;
    }

    const forms = member.forms as Readonly<Record<string, (readings: ReadingsView) => unknown>> | undefined;
    const number = member.number as ((readings: ReadingsView) => unknown) | undefined;
    adapted[name] = {
      text: () => text("", () => (member.text as (readings: ReadingsView) => unknown)(view())),
      ...(forms === undefined ? {} : {
        forms: Object.fromEntries(Object.entries(forms).map(([form, resolver]) => [
          form,
          () => text(`'s form ${form}`, () => resolver(view())),
        ])),
      }),
      ...messages,
      ...foreground,
      // The variable is a flag when its extension now declares a boolean field of its own name, and
      // one answer serves both the format language and the settings check. The recognition sits
      // outside the number branch because a provider may drop a number, and a flag with none is
      // still a flag (design D3).
      isBoolean: (): boolean => declaredType(name) === "boolean",
      // The field's latest report, read from the store and never from the variable's own text or
      // number, so a provider that has reported nothing answers nothing (design D3).
      booleanValue: (): boolean | undefined => {
        const value = view()[name];
        return typeof value === "boolean" ? value : undefined;
      },
      ...(number === undefined ? {} : {
        number: (): number | null | undefined => {
          const called = call("'s number", () => number(view()));
          // A throw leaves the bar unknown; a promise, a value that is no number and a non-finite
          // number all draw 0, which is the difference the two answers carry. A returned `null` and a
          // returned `undefined` are that same "no number": only a throw is unknown (design D7).
          if ("fault" in called) return called.fault === "throw" ? undefined : null;
          const value = called.value;
          if (value === undefined || value === null) return null;
          if (typeof value === "number" && Number.isFinite(value)) return value;
          record({
            scope, kind: "wrong-type",
            part: `${subject("'s number")} returned ${describeValue(value)}, where a finite number or null is declared`,
          });
          return null;
        },
      }),
    };
  }
  return adapted;
}

/**
 * The one containment rule the outer boundary and the reference share: run what may reach provider
 * code, and on a throw report it and answer the absent value (design D8).
 */
function contained<T>(run: () => T, absent: T, report: () => void): T {
  try {
    return run();
  } catch {
    report();
    return absent;
  }
}

/** A provider variable's fault scope, which the adapter's guard and the containment both use (D8). */
function variableScope(extension: string, name: string): string {
  return `variable:${variableKey(extension, name)}`;
}

/** The subject sentence a provider variable's fault names, written once for both boundaries (D8). */
function variableSubject(extension: string, name: string): string {
  return `${extension}'s variable ${name}`;
}

/**
 * One provider variable, read inside the outer boundary: anything provider code throws answers
 * `absent` and is recorded as that variable's own throw, so a frame keeps drawing its other lines
 * and the ledger tells the user once (design D8).
 */
export function containVariable<T>(
  extension: string,
  name: string,
  record: (fault: Fault) => void,
  read: () => T,
  absent: T,
): T {
  return contained(read, absent, () => record({
    scope: variableScope(extension, name),
    kind: "throw",
    part: `${variableSubject(extension, name)} threw`,
  }));
}

/**
 * The outer boundary around a provided instrument's bound render, for anything the adapter's own
 * guard cannot see. It is scoped to the extensions whose variables the instrument's formats name,
 * never to its own name, so a shipped instrument naming a provider's variable is wrapped too
 * (design D12; spec "The boundary follows the variable").
 */
export function containProvided(
  instrument: BoundInstrument, namespaces: readonly string[], record: (fault: Fault) => void,
): DrawnInstrument {
  const report = (): void => {
    for (const extension of namespaces) {
      record({ scope: extension, kind: "render-threw", part: `an instrument naming ${extension}'s variables failed to render` });
    }
  };
  return {
    topLevelFormat: instrument.topLevelFormat,
    fills(readings) {
      // While `fills` runs, the only provider code reached is the number that chooses the state, and
      // the row plans before it renders, so this catch records the sentence the ledger keeps.
      return contained(() => instrument.fills(readings), instrument.topLevelFills, report);
    },
    render(readings, width, theme) {
      return contained(() => instrument.render(readings, width, theme), "", report);
    },
    drawn(readings, width, theme) {
      // The absent synchronises its format before the call runs, so a draw the containment left empty
      // keeps the top level's format and reads no provider code to answer it (design D4, D7).
      return contained(() => instrument.drawn(readings, width, theme),
        { text: "", format: instrument.topLevelFormat }, report);
    },
  };
}

export function instrumentBindings(
  check: ForegroundCheck,
  lookup: VariableLookup,
  expireAt: (instant: number) => void,
  configured: ReadonlyMap<string, ConfiguredInstrument> = new Map(),
  locale?: string,
): (declaration: InstrumentDeclaration) => BoundInstrument {
  const bound = new Map<string, BoundInstrument>();
  return declaration => {
    let instrument = bound.get(declaration.name);
    if (instrument === undefined) {
      const entry = configured.get(declaration.name);
      const { thresholds, flag, ...written } = entry ?? {};
      const top: InstrumentSettings = written;
      const honouredSettings = thresholds ?? DEFAULT_THRESHOLDS;
      // Every state's settings: the top level, and each honoured threshold layered on it and on no
      // other threshold (design DEC-5). Each state's format is its written one, else the default,
      // and its two flag formats are the two keys only where it writes them: a threshold that leaves
      // one out carries none, so the layer above supplies it (design D1).
      const states: InstrumentSettings[] = [top, ...honouredSettings.map(threshold => layerThreshold<InstrumentSettings>(top, threshold.settings))];
      const parsedStates: StateFormats[] = states.map(settings => ({
        format: settings.parsed ?? parseFormat(lookup, declaration.defaultFormat, check),
        ...(settings.active === undefined ? {} : { active: settings.active }),
        ...(settings.inactive === undefined ? {} : { inactive: settings.inactive }),
      }));
      // Every format the instrument can render, in the one order the instrument-wide readers walk.
      const parsed = stateFormats(parsedStates);
      // The instrument's one bar variable and one composed variable, found once here from every
      // state's parse and never from the state in force, so the choice is not circular (design D6).
      const inspected = inspectFormats(parsed, lookup);
      const barName = "refused" in inspected ? undefined : inspected.bar;
      const composedName = "refused" in inspected ? undefined : inspected.composed;
      const namespaces = "refused" in inspected
        ? []
        : [...new Set(inspected.names.filter(name => name.includes(".")).map(name => splitVariableKey(name).extension))];
      const composedAnswer = composedName === undefined ? { kind: "unknown" as const } : lookup(composedName);
      const set = composedAnswer.kind === "known" ? composedAnswer.variable.composed : undefined;

      /** Bind one state's settings as a whole instrument is bound: its own everything (DEC-4). */
      const bindState = (settings: InstrumentSettings, format: Parsed): BoundState => {
        const segments = format.segments;
        // The label carries no edge whitespace of its own, and one gap stands between it and its
        // content (ADR 0006): the gap is due from the document, and the label's segment holds it so
        // `$bar` counts its column and the label's style covers it.
        const label = collapse(settings.label ?? declaration.defaultLabel ?? "").trim();
        const gap = label !== "" && segments.length > 0 ? " " : "";
        const labelled: FormatSegment[] = label === "" ? segments
          : [{ kind: "literal", text: label + gap, modifiers: [] }, ...segments];
        // Composed only when the format names the composed variable: a variable the format leaves
        // out is never resolved, so its set's functions never run and cannot fault (design D13).
        const composes = set !== undefined && composedName !== undefined && format.names.includes(composedName);
        // A composed variable's kind texts parse once, at the bind: the state's own where the read
        // parsed one, and the set's default for every kind it left out (design D18).
        const plain: Record<string, FormatSegment[]> = {};
        if (composes && set !== undefined) {
          for (const [kind, text] of Object.entries(set.formats)) {
            const own = settings.formats !== undefined && Object.hasOwn(settings.formats, kind)
              ? settings.formats[kind] : undefined;
            plain[kind] = own ?? parsePlain(Object.keys(set.values), kind, text);
          }
        }
        return {
          segments: labelled,
          labelCount: label === "" ? 0 : 1,
          style: settings.style ?? {},
          fill: settings.fill ?? {},
          // The parse in hand decides it: a `$bar` segment takes whatever columns its cell leaves.
          fills: declaration.fills === true || segments.some(segment => segment.kind === "bar"),
          composed: composes ? set : undefined,
          plain,
          written: format.written,
        };
      };

      /** Bind one state's three formats, each a `BoundState` of its own (design D2). */
      const bindFormats = (settings: InstrumentSettings, formats: StateFormats): BoundStateFormats => ({
        format: bindState(settings, formats.format),
        ...(formats.active === undefined ? {} : { active: bindState(settings, formats.active) }),
        ...(formats.inactive === undefined ? {} : { inactive: bindState(settings, formats.inactive) }),
      });

      const topState = bindFormats(states[0]!, parsedStates[0]!);
      const honoured = honouredSettings.map((threshold, index) => ({
        activeAt: threshold.activeAt,
        bound: bindFormats(states[index + 1]!, parsedStates[index + 1]!),
        settings: threshold.settings,
      }));
      // Whether the reading can change what renders, decided once here: some format the flag can pick
      // draws the bar, or an honoured threshold sets an option other than `fill` (design DEC-8, D7).
      // A bar only a state's `active` draws still needs its number, so the number is read every
      // sample whichever text is picked.
      const readsBar = barName !== undefined && (stateFormats([topState, ...honoured.map(threshold => threshold.bound)])
        .some(bound => bound.segments.some(segment => segment.kind === "bar"))
        || honoured.some(threshold => Object.keys(threshold.settings).some(key => key !== "fill")));

      /**
       * Which of a state's three formats renders: the latest value the provider reported for the
       * instrument's flag picks `active` or `inactive`, and the state's `format` renders when there
       * is no report or no key for it (design D2; statusline, "The latest value the provider
       * reported picks the format").
       */
      const pick = (bound: BoundStateFormats): BoundState => {
        if (flag === undefined || (bound.active === undefined && bound.inactive === undefined)) return bound.format;
        const answer = lookup(flag);
        const reported = answer.kind === "known" ? answer.variable.booleanValue?.() : undefined;
        if (reported === true && bound.active !== undefined) return bound.active;
        if (reported === false && bound.inactive !== undefined) return bound.inactive;
        return bound.format;
      };

      // One slot per bound instrument per sample: the number and the state it chose, or the throw
      // choosing one raised. A call with the same sample answers from it, a new sample replaces it,
      // and it is never cleared (design DEC-6).
      let slot: { readonly readings: Readings; readonly outcome: Outcome } | undefined;
      const atSample = (readings: Readings): Outcome => {
        if (slot !== undefined && slot.readings === readings) return slot.outcome;
        let outcome: Outcome;
        if (!readsBar || barName === undefined) {
          outcome = { kind: "reading", number: undefined, state: pick(topState) };
        } else {
          try {
            // The bar's slot reads that variable's number once per sample, and the one normaliser
            // turns it into the single number both readers take. A variable with no `number` member
            // has no number, which draws 0; only an unknown name or a throw is unknown (design D7).
            const answer = lookup(barName);
            const reading = answer.kind !== "known" ? undefined
              : answer.variable.number === undefined ? null
              : answer.variable.number(readings);
            const number = percentDrawn(reading);
            outcome = {
              kind: "reading",
              number: reading === undefined ? undefined : number,
              state: pick(stateAt(honoured, number)?.bound ?? topState),
            };
          } catch (error) {
            outcome = { kind: "thrown", error };
          }
        }
        slot = { readings, outcome };
        return outcome;
      };

      /**
       * One resolution for both readers: the per-sample pick, a thrown sample's rethrow, the composed
       * pre-resolution, the bar hand-off and `resolveFormat`. `render` forwards the expiries it returns
       * and `drawn` drops them, so the reference's value is the footer's by construction rather than by
       * a second copy of these steps (design D4).
       */
      const resolveAt = (
        readings: Readings, width: number, renderTheme: Theme,
      ): { state: BoundState; text: string; expiries: readonly number[] } => {
        const outcome = atSample(readings);
        if (outcome.kind === "thrown") throw outcome.error;
        const state = outcome.state;
        let preResolved: Record<string, string> | undefined;
        if (state.composed !== undefined && composedName !== undefined) {
          const composedText = composeSelected(state.composed, state.plain, readings);
          // A composed variable with nothing to compose leaves its place empty, and only a format
          // that names it is blanked by it: variables are never coupled, so a neighbour's silence
          // cannot take another variable's text with it (owner-rulings.md, 2026-11-16).
          if (composedText !== "") preResolved = { [composedName]: composedText };
        }
        // A state whose format draws the bar is handed the one number and its own fill; no other
        // reader of the bar remains (design DEC-6, DEC-8).
        const drawsBar = state.segments.some(segment => segment.kind === "bar");
        const { text, expiries } = resolveFormat(lookup, state.segments, state.style, readings, width, renderTheme, {
          labelCount: state.labelCount,
          ...(locale === undefined ? {} : { locale }),
          ...(preResolved === undefined ? {} : { preResolved }),
          ...(drawsBar && outcome.number !== undefined
            ? { bar: { number: outcome.number, fill: state.fill } } : {}),
        });
        return { state, text, expiries };
      };

      instrument = {
        namespaces,
        // Empty when the inspection refuses, as `namespaces` is: a refused instrument names nothing
        // the read can gate on (design D10).
        names: "refused" in inspected ? [] : inspected.names,
        topLevelFills: topState.format.fills,
        topLevelFormat: topState.format.written,
        fills: readings => {
          const outcome = atSample(readings);
          if (outcome.kind === "thrown") throw outcome.error;
          return outcome.state.fills;
        },
        render: (readings, width, renderTheme) => {
          const { text, expiries } = resolveAt(readings, width, renderTheme);
          // Each instant a showing piece hides at reaches the store, which arms one repaint for the
          // earliest of them; the binding compares nothing (design D11 point 3).
          for (const instant of expiries) expireAt(instant);
          return text;
        },
        drawn: (readings, width, renderTheme) => {
          // The reference's read: the same resolution the footer draws with, with the expiries
          // dropped, so the overlay hands the store nothing and commits no reading (design D4).
          const { state, text } = resolveAt(readings, width, renderTheme);
          return { text, format: state.written };
        },
      };
      bound.set(declaration.name, instrument);
    }
    return instrument;
  };
}
