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

/** A written name as the registered name it means: a bare name is the `jefferson.default.*` one. */
export function normalizeName(written: string): string {
  return written.includes(".") ? written : `${OWN_EXTENSION}.default.${written}`;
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

export interface Registry {
  /** The declaration registered under a full name, or `undefined`. Own keys only. */
  instrument(name: string): InstrumentDeclaration | undefined;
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
  const declarations = new Map<string, InstrumentDeclaration>();
  const variables = new Map<string, Readonly<Record<string, InternalVariable>>>();
  const registered = new Set<string>();
  const watches = new Map<string, Array<(declaration: InstrumentDeclaration) => void>>();
  const extensionWatches = new Map<string, Array<() => void>>();
  return {
    instrument(name) {
      return declarations.get(name);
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
      for (const declaration of accepted) declarations.set(declaration.name, declaration);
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
