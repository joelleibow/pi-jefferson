/**
 * The bus boundary: subscribes the channels a provider posts on, emits Jefferson's own payload,
 * validates every registration, and hands what passes to the registry and the field holding. The
 * only file that calls `on` or `emit` on the bus, and the only one that writes the two channel
 * strings at runtime (design 6, 7; G3).
 */
import type { EventBus, Theme } from "@earendil-works/pi-coding-agent";

import { adaptProvidedDeclaration, adaptProvidedVariables, describeValue } from "./components/instruments/instrument-binding.ts";
import type { InstrumentDeclaration } from "./components/instruments/instrument.ts";
import type { InternalVariable, VariableLookup } from "./components/variables/variable.ts";
import { splitVariableKey } from "./components/variables/variable.ts";
import {
  foregroundCheck,
  inspectFormats,
  parseFormat,
  parsePlain,
  providerNameFault,
  type ForegroundCheck,
} from "./format.ts";
import type { FieldType, FieldValue } from "./data/field-value.ts";
import type { ProviderFields } from "./data/provider-fields.ts";
import type { Fault, FaultLedger } from "./faults.ts";
import type {
  ComposedSet, ProvidedDeclaration, Registration, RegistrationChannel, Report, UpdateChannel, VariableDeclaration,
} from "./instrument-contract.ts";
import { isProvidedName, type Registry } from "./registration.ts";

// The contract is types-only, so the spelling lives here, against the contract's literal type:
// a misspelling fails `pnpm typecheck` (G3).
const REGISTRATION = "jefferson:registration" satisfies RegistrationChannel;
const UPDATE = "jefferson:update" satisfies UpdateChannel;

/** Jefferson's own payload: the one registration the identity check accepts for `jefferson`. */
type OwnRegistration = {
  extension: "jefferson";
  variables: Readonly<Record<string, InternalVariable>>;
  instruments: readonly InstrumentDeclaration[];
};

/**
 * The scope a payload with no extension name reports under. Only the four kinds a payload with no
 * extension name takes report under it, so no provider's fault dedupes against it (decision 7).
 */
const ANONYMOUS = "-";

/** The names a declaration a previous release carried, in the order a refusal names them (D15). */
const RETIRED = ["variables", "variableForms", "variableFg", "composed", "bar"] as const;
type RetiredMember = (typeof RETIRED)[number];

/** A registration that passed: the extension, its adapted variables, its declarations and fields. */
interface AcceptedRegistration {
  extension: string;
  variables: Readonly<Record<string, InternalVariable>> | undefined;
  declarations: readonly InstrumentDeclaration[];
  fields: Readonly<Record<string, FieldType>>;
}

/** Whether a value is the plain object the contract gives `variables`, `fields` and their shapes. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Whether every character of a name is one the format language reads, and whether a map can hold it
 * as an own key. `__proto__` is spelled with those characters and still cannot be one: assigning it
 * reparents an object rather than adding an entry, so a variable named for it would be dead on
 * arrival (design D13, D15).
 */
function isSpellable(name: string): boolean {
  return name !== "" && name !== "__proto__" && /^[A-Za-z0-9_]+$/.test(name);
}

/** How one member of a message is copied when the message arrives. */
type MemberCopy = (value: unknown) => unknown;

/** A value kept as posted: a string, a function, anything the contract does not shape. */
const kept: MemberCopy = value => value;

/** A member a previous release carried: kept only for its presence, so nothing of it is retained. */
const marked: MemberCopy = () => true;

/**
 * A map copied by defining its own enumerable entries. Never by assigning them: assignment sends an
 * own `__proto__` key to the prototype setter, which drops or reparents it, while the vet reads it
 * as an entry (`instrument-binding.ts:169`, `:221`; the design's "The copy, at arrival").
 */
const mapCopied: MemberCopy = value => isPlainObject(value) ? Object.fromEntries(Object.entries(value)) : value;

/** A list copied by its elements. */
const listCopied = (element: MemberCopy): MemberCopy => value => Array.isArray(value) ? value.map(element) : value;

/** A member shaped as another contract shape, copied through that shape's table. */
const nestedCopied = (table: Readonly<Record<string, MemberCopy>>): MemberCopy =>
  value => isPlainObject(value) ? copyThrough(table, value) : value;

/** A map whose every value is itself shaped as another contract shape. */
const mapOfTablesCopied = (table: Readonly<Record<string, MemberCopy>>): MemberCopy =>
  value => isPlainObject(value)
    ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, nestedCopied(table)(inner)]))
    : value;

/**
 * One message copied through its table. Each member the table names is read exactly once, here at
 * arrival, whether or not the vet would reach it, and by property access as the vet reads it — own or
 * inherited alike, so a registration written as a class's getters and methods registers as it does
 * today. A member the contract does not name is not read, so a provider's own key changes nothing and
 * no function the payload carries is called. A member reading `undefined` is left out of the copy,
 * which the vet cannot tell from absent, so nothing it checks moves.
 */
function copyThrough(
  table: Readonly<Record<string, MemberCopy>>, message: Record<string, unknown>,
): Record<string, unknown> {
  const copy: Record<string, unknown> = {};
  for (const [member, copyMember] of Object.entries(table)) {
    const value = message[member];
    if (value !== undefined) copy[member] = copyMember(value);
  }
  return copy;
}

/**
 * The member tables, one per contract shape. Each is pinned to its shape's keys, so a member the
 * contract gains and a table lacks fails `pnpm typecheck` rather than going uncopied in silence.
 * `Registration<never>` satisfies the provider-extension constraint, and a registration's members do
 * not depend on the extension it names.
 */
const COMPOSED_COPY = {
  select: kept,
  values: mapCopied,
  formats: mapCopied,
} as const satisfies Record<keyof ComposedSet<unknown>, MemberCopy>;

const VARIABLE_COPY = {
  text: kept,
  forms: mapCopied,
  number: kept,
  foreground: kept,
  composed: nestedCopied(COMPOSED_COPY),
  group: kept,
  meaning: kept,
} as const satisfies Record<keyof VariableDeclaration, MemberCopy>;

const DECLARATION_COPY = {
  name: kept,
  defaultFormat: kept,
  defaultLabel: kept,
  fills: kept,
  options: listCopied(kept),
  // A retired member is copied for presence alone, so the vet refuses it and none of it is kept.
  variables: marked,
  variableForms: marked,
  variableFg: marked,
  composed: marked,
  bar: marked,
} as const satisfies Record<keyof ProvidedDeclaration | RetiredMember, MemberCopy>;

const REGISTRATION_COPY = {
  extension: kept,
  fields: mapCopied,
  variables: mapOfTablesCopied(VARIABLE_COPY),
  instruments: listCopied(nestedCopied(DECLARATION_COPY)),
} as const satisfies Record<keyof Registration<never>, MemberCopy>;

const REPORT_COPY = {
  extension: kept,
  field: kept,
  value: kept,
} as const satisfies Record<keyof Report, MemberCopy>;

/**
 * Every check one variable's shape answers, in the order the fault table lists them: the members
 * that must be functions, the maps that must hold functions or strings, and the two halves of the
 * union, which are exclusive (design D4, D13).
 */
function variableMemberFault(variable: Record<string, unknown>): string | undefined {
  const composed = variable.composed;
  for (const member of ["text", "number", "foreground"] as const) {
    if (variable[member] !== undefined && typeof variable[member] !== "function") return member;
  }
  // The two messages are optional text, so a `null` is refused rather than read as absent.
  for (const member of ["group", "meaning"] as const) {
    if (variable[member] !== undefined && typeof variable[member] !== "string") return member;
  }
  const forms = variable.forms;
  if (forms !== undefined && !(isPlainObject(forms) && Object.values(forms).every(form => typeof form === "function"))) {
    return "forms";
  }
  if (composed !== undefined) {
    if (!isPlainObject(composed)) return "composed";
    if (typeof composed.select !== "function") return "select";
    const values = composed.values;
    if (!(isPlainObject(values) && Object.values(values).every(value => typeof value === "function"))) {
      return "values";
    }
    const formats = composed.formats;
    if (!(isPlainObject(formats) && Object.values(formats).every(format => typeof format === "string"))) {
      return "formats";
    }
  }
  // The two halves are exclusive, and a composed variable carries no forms and no number.
  const exclusive = "must carry exactly one of text and composed, and a composed variable carries no forms or number";
  if (composed !== undefined && (variable.text !== undefined || forms !== undefined || variable.number !== undefined)) {
    return exclusive;
  }
  if (composed === undefined && variable.text === undefined) return exclusive;
  return undefined;
}

/**
 * The registration a payload carries, or the one part that refuses it. The order is decision 4.3's:
 * the envelope, then each variable in key order, then each declaration in the order the registration
 * lists them, then the fields, and the first fault refuses the whole registration (design D13, D15).
 */
function vetRegistration(
  payload: unknown,
  registry: Registry,
  faults: FaultLedger,
  fields: ProviderFields,
  check: ForegroundCheck,
): AcceptedRegistration | { refusal: Fault } {
  if (!isPlainObject(payload)) {
    return { refusal: { scope: ANONYMOUS, kind: "registration-not-object", part: "a registration is not an object" } };
  }
  const extension = payload.extension;
  if (typeof extension !== "string") {
    return { refusal: { scope: ANONYMOUS, kind: "registration-no-extension", part: "a registration carries no extension name" } };
  }
  const claimed = JSON.stringify(extension);
  // Every name this registration composes starts with `<extension>.`, so it is Jefferson's exactly
  // when that prefix is: the extension `jefferson`, or one under `jefferson.` (owner-rulings.md,
  // 2026-11-16).
  if (!isProvidedName(`${extension}.`)) {
    return { refusal: {
      scope: extension, kind: "jefferson-claim",
      part: `a registration claims ${claimed}, which belongs to Jefferson`,
    } };
  }
  // A name a format cannot spell would be a variable nothing could ever render, so the registration
  // is refused before any of it is kept (design D4; M31).
  if (!isSpellable(extension)) {
    return { refusal: {
      scope: extension, kind: "unspellable-name",
      part: `${claimed} cannot be written as a namespace`,
    } };
  }
  if (!Array.isArray(payload.instruments)) {
    return { refusal: { scope: extension, kind: "no-instruments", part: `registration from ${claimed} carries no instruments` } };
  }
  // An extension's variables come once, with its first accepted registration this session (D9).
  if (payload.variables !== undefined && registry.hasRegistration(extension)) {
    return { refusal: {
      scope: extension, kind: "variables-after-first",
      part: `${claimed}'s variables come only with its first registration this session`,
    } };
  }
  if (payload.variables !== undefined && !isPlainObject(payload.variables)) {
    return { refusal: {
      scope: extension, kind: "member-unusable",
      part: `registration from ${claimed} carries variables Jefferson cannot use`,
    } };
  }

  // Each variable, in key order, before any declaration names it.
  const posted = (payload.variables ?? {}) as Readonly<Record<string, unknown>>;
  for (const [name, declaration] of Object.entries(posted)) {
    const scope = `variable:${extension}.${name}`;
    if (!isSpellable(name)) {
      return { refusal: {
        scope, kind: "unspellable-name",
        part: `${extension}'s variable ${name} cannot be written in a format`,
      } };
    }
    if (!isPlainObject(declaration)) {
      return { refusal: {
        scope, kind: "variable-member-unusable",
        part: `${extension}'s variable ${name} carries a value Jefferson cannot use`,
      } };
    }
    const member = variableMemberFault(declaration);
    if (member !== undefined) {
      return { refusal: {
        scope, kind: "variable-member-unusable",
        part: member === "must carry exactly one of text and composed, and a composed variable carries no forms or number"
          ? `${extension}'s variable ${name} ${member}`
          : `${extension}'s variable ${name} carries ${member} Jefferson cannot use`,
      } };
    }
    const forms = declaration.forms as Readonly<Record<string, unknown>> | undefined;
    for (const form of Object.keys(forms ?? {})) {
      if (!isSpellable(form)) {
        return { refusal: {
          scope, kind: "unspellable-name",
          part: `${extension}'s form ${form} cannot be written in a format`,
        } };
      }
    }
    const composed = declaration.composed as Record<string, unknown> | undefined;
    if (composed !== undefined) {
      const values = Object.keys((composed.values ?? {}) as object);
      for (const [kind, text] of Object.entries((composed.formats ?? {}) as Readonly<Record<string, string>>)) {
        try {
          parsePlain(values, kind, text);
        } catch {
          return { refusal: {
            scope, kind: "unparseable-composed-format",
            part: `${extension}'s variable ${name} carries a kind text ${JSON.stringify(kind)} Jefferson cannot parse`,
          } };
        }
      }
    }
  }
  const variables = payload.variables === undefined ? undefined
    : adaptProvidedVariables(extension, posted as Readonly<Record<string, VariableDeclaration>>,
      () => fields.view(extension), fault => faults.record(fault),
      field => fields.declaredType(extension, field));

  /**
   * The vet's lookup: a name in this extension's own namespace answers from the set `accept` will
   * hold once this registration lands — the arriving set, else the one the registry already holds,
   * else the empty set a first registration without variables fixes. An own name that set lacks is
   * therefore unknown, never pending (design D9, D12).
   */
  const lookup: VariableLookup = (name) => {
    if (!name.includes(".")) return registry.variable(name);
    const { extension: owner, name: bare } = splitVariableKey(name);
    if (owner !== extension) return registry.variable(name);
    // An own name is answered by the arriving set, else by the one the registry already holds, else
    // by nothing: a namespace the vet is judging is never pending, because the set it will fix is in
    // hand either way (design D9, D12).
    const held = registry.variable(name);
    if (held.kind === "known") return held;
    return variables !== undefined && Object.hasOwn(variables, bare)
      ? { kind: "known", full: name, variable: variables[bare]! }
      : { kind: "unknown" };
  };

  const declarations: InstrumentDeclaration[] = [];
  const named = new Set<string>();
  for (const raw of payload.instruments) {
    if (!isPlainObject(raw)) {
      return { refusal: {
        scope: extension, kind: "declaration-not-object",
        part: `registration from ${claimed} carries an instrument that is not a declaration`,
      } };
    }
    const part = raw.name;
    if (typeof part !== "string") {
      return { refusal: {
        scope: extension, kind: "declaration-no-name",
        part: `registration from ${claimed} carries a declaration with no name`,
      } };
    }
    // Jefferson composes the name, so a mismatch between an instrument's name and its claim cannot
    // be written (design 5).
    const name = `${extension}.${part}`;
    const full = JSON.stringify(name);
    if (registry.instrument(name) !== undefined) {
      return { refusal: {
        scope: name, kind: "name-taken",
        part: `${full} is already registered, so this registration is refused`,
      } };
    }
    if (named.has(name)) {
      return { refusal: {
        scope: extension, kind: "name-repeated",
        part: `registration from ${claimed} carries ${JSON.stringify(part)} twice`,
      } };
    }
    named.add(name);
    // A member a previous release carried is refused before the default format is read, so the
    // cause is visible instead of arriving as a parse fault about a format (design D15).
    const retired = RETIRED.find(member => raw[member] !== undefined);
    if (retired !== undefined) {
      return { refusal: {
        scope: name, kind: "retired-member",
        part: `${full} carries ${retired}, which a declaration no longer has`,
      } };
    }
    if (typeof raw.defaultFormat !== "string") {
      return { refusal: { scope: name, kind: "no-default-format", part: `${full} carries no default format` } };
    }
    const adapted = adaptProvidedDeclaration(name, raw as unknown as ProvidedDeclaration);
    if ("refused" in adapted) {
      switch (adapted.refused) {
        case "member-unusable":
          return { refusal: {
            scope: name, kind: "member-unusable",
            part: `${full} carries ${adapted.member} Jefferson cannot use`,
          } };
        case "option-unimplemented":
          return { refusal: {
            scope: name, kind: "option-unimplemented",
            part: `${full} declares the option ${JSON.stringify(adapted.option)}, which Jefferson does not implement`,
          } };
        case "label-not-string":
          return { refusal: {
            scope: name, kind: "label-not-string",
            part: `${full} carries a default label that is not a string`,
          } };
      }
    }
    let parsed;
    try {
      parsed = parseFormat(lookup, adapted.defaultFormat, check);
    } catch (error) {
      // The parser's own sentence, carried out so every path a bad name reaches words it alike.
      if (!(error instanceof Error)) throw error;
      return { refusal: {
        scope: name, kind: "unparseable-default-format",
        part: `${full}'s default ${error.message}`,
      } };
    }
    // A default format naming a name this extension does not provide, or a `|name` that is no form it
    // declares, is refused before the registration lands, because the set is in hand here (design
    // D12; D13's provenances for `unparseable-default-format`).
    const nameFault = providerNameFault([parsed], lookup, [extension]);
    if (nameFault !== undefined) {
      return { refusal: {
        scope: name, kind: "unparseable-default-format",
        part: `${full}'s default format ${nameFault}`,
      } };
    }
    // A default format names this extension's variables and Jefferson's, and no other extension's,
    // whether or not that extension has registered (design D5).
    const foreign = parsed.names.find(variableName => {
      if (!variableName.includes(".")) return false;
      return splitVariableKey(variableName).extension !== extension;
    });
    if (foreign !== undefined) {
      return { refusal: {
        scope: name, kind: "foreign-namespace",
        part: `${full}'s default format names $${foreign}; a default format names only ${extension}'s variables and Jefferson's`,
      } };
    }
    // One `formats` map can address one composed set, so a default format naming two composed
    // variables is refused, and the refusal names the second (design D13).
    const inspected = inspectFormats([parsed], lookup);
    if ("refused" in inspected && inspected.refused === "second-composed") {
      return { refusal: {
        scope: name, kind: "second-composed",
        part: `${full}'s default format names two composed variables: ${inspected.second}`,
      } };
    }
    declarations.push(adapted);
  }

  const fault = fields.checkFields(extension, payload.fields);
  if (fault !== undefined) {
    return { refusal: fault.type === "outside"
      ? {
        scope: extension, kind: "field-type-outside",
        part: `registration from ${claimed} declares ${JSON.stringify(fault.field)} as ${JSON.stringify(fault.given)}, which is not string, number or boolean`,
      }
      : {
        scope: extension, kind: "field-type-conflict",
        part: `registration from ${claimed} declares ${JSON.stringify(fault.field)} as both ${fault.declared} and ${String(fault.given)}`,
      } };
  }
  return { extension, variables, declarations, fields: (payload.fields ?? {}) as Readonly<Record<string, FieldType>> };
}

/** A report that passed: the extension, the field and the latest value. */
interface AcceptedReport {
  extension: string;
  field: string;
  value: FieldValue;
}

/**
 * The report a payload carries, or the one part that refuses it. A report is read as tolerantly as a
 * registration: a key this Jefferson does not know changes nothing (design 11). Which of decision
 * 15's two report rows a fault takes turns on one fact: whether the extension has an accepted,
 * uncleared registration this session (G11).
 */
function vetReport(payload: unknown, registry: Registry, fields: ProviderFields): AcceptedReport | { refusal: Fault } {
  if (!isPlainObject(payload)) {
    return { refusal: { scope: ANONYMOUS, kind: "report-not-object", part: "a report is not an object" } };
  }
  const { extension, field } = payload;
  if (typeof extension !== "string") {
    return { refusal: { scope: ANONYMOUS, kind: "report-no-extension", part: "a report carries no extension name" } };
  }
  if (typeof field !== "string") {
    return { refusal: { scope: extension, kind: "report-no-field", part: "a report carries no field name" } };
  }
  const quoted = JSON.stringify(field);
  if (!registry.hasRegistration(extension)) {
    return { refusal: {
      scope: extension, kind: "report-no-registration",
      part: `${extension} reports ${quoted} without a registration`,
    } };
  }
  const fault = fields.checkReport(extension, field, payload.value);
  if (fault === undefined) return { extension, field, value: payload.value as FieldValue };
  switch (fault.type) {
    case "undeclared":
      return { refusal: { scope: extension, kind: "report-undeclared", part: `${extension} reports ${quoted}, which it did not declare` } };
    case "wrong-type":
      return { refusal: {
        scope: extension, kind: "report-wrong-type",
        part: `${extension} reports ${quoted} as ${describeValue(fault.given)}, and it declared ${fault.declared}`,
      } };
    case "not-finite":
      return { refusal: {
        scope: extension, kind: "report-not-finite",
        part: `${extension} reports ${quoted} as a number that is not finite`,
      } };
  }
}

/** The handle a session holds: how the one theme that can measure a colour reaches the listener. */
export interface RegistrationListener {
  /** Hand the listener the theme the host gave this session; the first call is what goes live. */
  receiveTheme(theme: Theme): void;
}

export function createRegistrationListener({ events, registry, faults, fields, repaint, own }: {
  events: EventBus;
  registry: Registry;
  faults: FaultLedger;
  fields: ProviderFields;
  repaint: () => void;
  own: OwnRegistration;
}): RegistrationListener {
  // A provider's message can arrive before any session exists, and a colour's name can only be
  // measured against a theme. So a message is copied at arrival and waits, in arrival order, until
  // the first `receiveTheme` hands over the one theme: the whole hold the spec promises, widened to
  // the colour check without a second vet (design, "A provider's registration waits for the first
  // theme and is vetted once, whole").
  const held: Array<{ channel: RegistrationChannel | UpdateChannel; run: (check: ForegroundCheck) => void }> = [];
  let check: ForegroundCheck | undefined;

  /** Vetted now when the listener is live, and queued otherwise, with the channel it came on. */
  const accept = (channel: RegistrationChannel | UpdateChannel, run: (check: ForegroundCheck) => void): void => {
    if (check === undefined) {
      held.push({ channel, run });
      return;
    }
    run(check);
  };

  const applyRegistration = (payload: unknown, check: ForegroundCheck): void => {
    const accepted = vetRegistration(payload, registry, faults, fields, check);
    // A refusal changes nothing a row renders, and its one part is reported once per session.
    if ("refusal" in accepted) {
      faults.record(accepted.refusal);
      return;
    }
    // The fields this registration declares are in the store before the registry runs its watches,
    // because the watch is the configuration's join and it judges every name against the field types
    // in hand: a field a registration declares must be known to the join it triggers (design D8).
    fields.declare(accepted.extension, accepted.fields);
    registry.accept(accepted.extension, accepted.variables, accepted.declarations);
    // One repaint, after the registry has run that registration's watches, so the entry a watch
    // filled is the one that render shows (design 9). A refused registration takes none.
    repaint();
  };

  const applyReport = (payload: unknown): void => {
    const accepted = vetReport(payload, registry, fields);
    if ("refusal" in accepted) {
      faults.record(accepted.refusal);
      return;
    }
    fields.report(accepted.extension, accepted.field, accepted.value);
  };

  // The bus carries no sender and replays nothing, so the payload object's identity is what proves
  // a `jefferson` claim is Jefferson's own (design 6; M10). Its own payload is accepted by identity
  // and never held: the names a document may write must answer before the read.
  events.on(REGISTRATION, (payload: unknown) => {
    if (payload === own) {
      registry.accept(own.extension, own.variables, own.instruments);
      repaint();
      return;
    }
    // Copied at arrival, so what the vet reads is what the provider posted, whatever it does to its
    // own object afterwards (the spec's "A held message is judged as it was posted"). The copy is
    // made before the message takes its place in the queue, so a message posted by a getter during
    // this copy is queued — or vetted — ahead of it, which is the order acceptance has always taken.
    const copy = isPlainObject(payload) ? copyThrough(REGISTRATION_COPY, payload) : payload;
    accept(REGISTRATION, checked => applyRegistration(copy, checked));
  });
  events.on(UPDATE, (payload: unknown) => {
    const copy = isPlainObject(payload) ? copyThrough(REPORT_COPY, payload) : payload;
    accept(UPDATE, () => applyReport(copy));
  });
  events.emit(REGISTRATION, own);

  return {
    receiveTheme(theme) {
      // The first call goes live and then drains what arrived while the listener was holding, in
      // arrival order, through the one vet-and-apply path. Going live first is what makes a message
      // posted during the drain — a `toJSON` that emits — vetted at once, as it is when it arrives.
      // A later call replaces the theme the check asks and drains nothing.
      const next = foregroundCheck(theme);
      const first = check === undefined;
      check = next;
      if (!first) return;
      for (const { channel, run } of held.splice(0)) {
        // Each drained message is contained on its own: a throw ends that message and is logged as
        // pi's bus logs a live one, nothing is accepted or warned for it, and the drain goes on. Left
        // uncontained, one provider's payload would take down this session's `session_start`.
        try {
          run(next);
        } catch (error) {
          console.error(`Event handler error (${channel}):`, error);
        }
      }
    },
  };
}
