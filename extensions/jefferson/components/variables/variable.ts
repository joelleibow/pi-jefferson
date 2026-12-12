/**
 * The variable model: the shape of one variable over Jefferson's readings, the three-way answer a
 * lookup gives, and the one key builder. Types and one pure function, no I/O and no host read, so
 * the format language takes the lookup as a value and a declaration holds no variable (design D1,
 * D3, D9).
 */
import type { Theme, ThemeColor } from "@earendil-works/pi-coding-agent";

import type { ContractVariable } from "../../instrument-contract.ts";
import type { Readings } from "../../data/session-data-store.ts";

/**
 * The extension whose variables a bare name means. It is the one home of that fact: the key builder
 * below, the format language's own-name rule, and the registry's reserved prefix all read it.
 */
export const OWN_EXTENSION = "jefferson";

/**
 * One half of the contract's union with the theme put back into `foreground`, so a provider's
 * function never meets pi's types while an internal one may ask the render's theme. The distributive
 * form keeps each half's own members, where a plain `Omit` would keep only the members they share
 * (design D3).
 */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** A variable over the readings one sample carries. */
export type InternalVariable = DistributiveOmit<ContractVariable<Readings>, "foreground"> & {
  foreground?: (value: string, theme: Theme) => ThemeColor | undefined;
  /** The instant the datum's value last changed, which `$timed` counts from (design D3). */
  changedAt?: (readings: Readings) => number | undefined;
  /**
   * Whether this extension now declares a boolean field of this variable's name, which carries no
   * number: no number modifier formats it, a calculation reads it as no number, and a bar of it draws
   * empty. The adapter that reads an extension's fields sets it on every adapted variable, and
   * Jefferson's own variables never carry it: one member answers "is this a flag" where no reading
   * exists, so both the format language and the settings check ask it (design D3).
   */
  isBoolean?: () => boolean;
  /**
   * The latest value this extension reported for that field, or nothing before the first report. The
   * same adapter sets it, and the binding picks which of an instrument's two flag formats renders
   * from it, never from the variable's text or number (design D3).
   */
  booleanValue?: () => boolean | undefined;
};

/**
 * What one name means: the variable a registered extension declares under it, no such variable, or a
 * namespace that has not registered yet. A pending name is held rather than refused, because a
 * provider may still arrive (design D9, D12).
 */
export type Answer =
  | { kind: "known"; full: string; variable: InternalVariable }
  | { kind: "unknown" }
  | { kind: "pending"; namespace: string };

/** The one lookup a format resolves every name through, by full name. */
export type VariableLookup = (name: string) => Answer;

/**
 * A variable's full name: Jefferson's own variables are the bare names, and every other extension's
 * are prefixed by its name and one dot (design D9; statusline, "Jefferson's variables are the bare
 * names").
 */
export function variableKey(extension: string, name: string): string {
  return extension === OWN_EXTENSION ? name : `${extension}.${name}`;
}

/** The extension a full name belongs to, and the bare name it is that extension's own key for. */
export function splitVariableKey(full: string): { extension: string; name: string } {
  const dot = full.indexOf(".");
  return dot === -1
    ? { extension: OWN_EXTENSION, name: full }
    : { extension: full.slice(0, dot), name: full.slice(dot + 1) };
}
