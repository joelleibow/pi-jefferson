/**
 * What a name means, and what has registered: the reserved prefix, the full-name rule, and the
 * registry that holds each extension's variables and instruments, answers the one variable lookup,
 * and keeps the watch tables. Pure — no bus, no pi (design D9, D12; G9).
 */
import type { InstrumentDeclaration } from "./components/instruments/instrument.ts";
import {
  OWN_EXTENSION,
  splitVariableKey,
  variableKey,
  type Answer,
  type InternalVariable,
} from "./components/variables/variable.ts";

/** The prefix a shipped instrument's full name carries, written once here beside `normalizeName`. */
const DEFAULT_PREFIX = `${OWN_EXTENSION}.default.`;

/** A written name as the registered name it means: a bare name is the `jefferson.default.*` one. */
export function normalizeName(written: string): string {
  return written.includes(".") ? written : DEFAULT_PREFIX + written;
}

/**
 * The spelling a row writes for a full name: the reverse of `normalizeName`, so a shipped instrument
 * is written by its bare name and any other by the name it registered under (design D2, D14). Its
 * two readers are the listing's spelling and the read's default row.
 */
export function writtenName(full: string): string {
  return full.startsWith(DEFAULT_PREFIX) ? full.slice(DEFAULT_PREFIX.length) : full;
}

/** What the tab strip calls Jefferson's own extension: the one label that is not a registered name. */
const JEFFERSON_LABEL = "Jefferson";

/** What the tab strip calls a source: Jefferson's own label, or the registered name (design D15). */
export function sourceLabel(extension: string): string {
  return extension === OWN_EXTENSION ? JEFFERSON_LABEL : extension;
}

/**
 * Whether a full name belongs to a provider: every name outside `jefferson.` does, whatever its
 * parts. Everything under `jefferson.` is Jefferson's (owner-rulings.md, 2026-11-16).
 */
export function isProvidedName(name: string): boolean {
  return !name.startsWith(`${OWN_EXTENSION}.`);
}

/** One registered extension's variable set: the name it registered under, and its own names. */
export interface VariableSet {
  readonly extension: string;
  readonly variables: Readonly<Record<string, InternalVariable>>;
}

/** One declaration as a reader lists it: the name a row writes for it, and its declaration. */
export interface ListedInstrument {
  readonly spelling: string;
  readonly declaration: InstrumentDeclaration;
}

/** One registered extension's instruments, in registration order (design D14). */
export interface InstrumentSet {
  readonly extension: string;
  readonly instruments: readonly ListedInstrument[];
}

export interface Registry {
  /** The declaration registered under a full name, or `undefined`. Own keys only. */
  instrument(name: string): InstrumentDeclaration | undefined;
  /**
   * The extension that registered the declaration under a full name, or `undefined`. The second read
   * of the store `instrument()` reads, so a name the listing holds under one extension is exactly a
   * name this answers (design D14).
   */
  instrumentExtension(name: string): string | undefined;
  /**
   * Every declaration the registry holds, grouped by the extension that registered it, in the order
   * the extensions first registered — Jefferson's own first, because its payload is the first
   * registration. An extension with no declaration gets no set (design D14).
   */
  instrumentSets(): readonly InstrumentSet[];
  /**
   * Every set the registry holds, in the order the extensions registered, Jefferson's own first
   * because its payload is the first registration. The one read `/jefferson` prints from (D21).
   */
  variableSets(): readonly VariableSet[];
  /**
   * What one variable's full name means: the variable a registered extension declares, no such
   * variable, or a namespace that has not registered. Own keys only, at every level (design D9).
   */
  variable(name: string): Answer;
  /**
   * Commit a registration the listener validated: the extension's mark and its variable set on its
   * first accepted registration, then every declaration, and only then the watches — so a watch
   * never reads a format whose variables are not in place yet. It never refuses, because the
   * listener decides (design D9).
   */
  accept(
    extension: string,
    variables: Readonly<Record<string, InternalVariable>> | undefined,
    declarations: readonly InstrumentDeclaration[],
  ): void;
  /** Whether this session has an accepted, uncleared registration from the extension. */
  hasRegistration(extension: string): boolean;
  /** Hold `apply` until the name registers, or until the install that asked is released. */
  watch(name: string, apply: (declaration: InstrumentDeclaration) => void): void;
  /** Hold `apply` until the extension registers, or until the install that asked is released. */
  watchExtension(extension: string, apply: () => void): void;
  /** Drop every watch: the install whose read made them is gone. */
  releaseWatches(): void;
  /** Drop every provider's variables, registration and mark, and never a watch (design 19 item 1). */
  clearProvided(): void;
}

export function createRegistry(): Registry {
  /**
   * The one store every instrument read answers from: each declaration beside the extension that
   * registered it, keyed by its full name, in arrival order (design D14).
   */
  const declarations = new Map<string, { readonly extension: string; readonly declaration: InstrumentDeclaration }>();
  const variables = new Map<string, Readonly<Record<string, InternalVariable>>>();
  const registered = new Set<string>();
  const watches = new Map<string, Array<(declaration: InstrumentDeclaration) => void>>();
  const extensionWatches = new Map<string, Array<() => void>>();
  return {
    instrument(name) {
      return declarations.get(name)?.declaration;
    },
    instrumentExtension(name) {
      return declarations.get(name)?.extension;
    },
    instrumentSets() {
      // The extensions come from `registered`, so the order is each one's first registration and
      // matches `variableSets()`; the declarations come from the one store, in arrival order.
      const sets: InstrumentSet[] = [];
      for (const extension of registered) {
        const instruments: ListedInstrument[] = [];
        for (const [name, entry] of declarations) {
          if (entry.extension !== extension) continue;
          instruments.push({ spelling: writtenName(name), declaration: entry.declaration });
        }
        if (instruments.length > 0) sets.push({ extension, instruments });
      }
      return sets;
    },
    variableSets() {
      return [...variables].map(([extension, set]) => ({ extension, variables: set }));
    },
    variable(name) {
      const { extension, name: bare } = splitVariableKey(name);
      // A bare name is the only spelling of Jefferson's own, and every step asks for an own key, so
      // `$constructor` and `$taiknr.constructor` are unknown names rather than inherited members.
      if (variableKey(extension, bare) !== name) return { kind: "unknown" };
      if (!registered.has(extension)) return { kind: "pending", namespace: extension };
      const set = variables.get(extension);
      if (set === undefined || !Object.hasOwn(set, bare)) return { kind: "unknown" };
      return { kind: "known", full: name, variable: set[bare]! };
    },
    accept(extension, acceptedVariables, accepted) {
      if (!registered.has(extension)) {
        registered.add(extension);
        variables.set(extension, acceptedVariables ?? {});
      }
      for (const declaration of accepted) declarations.set(declaration.name, { extension, declaration });
      for (const declaration of accepted) {
        const applying = watches.get(declaration.name);
        if (applying === undefined) continue;
        watches.delete(declaration.name);
        for (const apply of applying) apply(declaration);
      }
      const notified = extensionWatches.get(extension);
      if (notified === undefined) return;
      extensionWatches.delete(extension);
      for (const apply of notified) apply();
    },
    hasRegistration(extension) {
      return registered.has(extension);
    },
    watch(name, apply) {
      const held = watches.get(name);
      if (held === undefined) watches.set(name, [apply]);
      else held.push(apply);
    },
    watchExtension(extension, apply) {
      const held = extensionWatches.get(extension);
      if (held === undefined) extensionWatches.set(extension, [apply]);
      else held.push(apply);
    },
    releaseWatches() {
      watches.clear();
      extensionWatches.clear();
    },
    clearProvided() {
      for (const name of [...declarations.keys()]) {
        if (isProvidedName(name)) declarations.delete(name);
      }
      for (const extension of [...registered]) {
        if (extension !== OWN_EXTENSION) registered.delete(extension);
      }
      for (const extension of [...variables.keys()]) {
        if (extension !== OWN_EXTENSION) variables.delete(extension);
      }
    },
  };
}
