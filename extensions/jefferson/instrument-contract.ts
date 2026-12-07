/**
 * The published contract at `pi-jefferson/instruments`: the two messages a provider posts on pi's
 * bus, the variables and declaration each of its instruments carries, and the channels' names as
 * string literals.
 *
 * Type declarations only, and it imports only `data/field-value.ts`, which is types only (design
 * 1, 3; Joel's types-only ruling). A runtime statement here would force every provider to carry
 * this package as a full dependency, because pi does not install the peer dependencies of the
 * packages it manages and plain Node refuses to strip types under `node_modules`. A provider
 * imports it with `import type` and writes the short handshake itself.
 */
import type { FieldType, FieldValue, ReadingsView } from "./data/field-value.ts";

export type { FieldType, FieldValue, ReadingsView };

/** The channel a provider posts its registration on. */
export type RegistrationChannel = "jefferson:registration";

/** The channel a provider posts one field's new value on. */
export type UpdateChannel = "jefferson:update";

/**
 * A variable whose text a reading chooses: the reading that picks a kind's text by its key, the
 * values that text may name, and one default text per kind (design D4, D18).
 */
export type ComposedSet<R> = {
  select: (readings: R) => string | undefined;
  values: Readonly<Record<string, (readings: R) => string | undefined>>;
  formats: Readonly<Record<string, string>>;
};

/**
 * One variable, over the readings its functions receive: its text, the named forms of it, the number
 * a bar draws and a number modifier formats, and the colour it owns. A composed variable carries none
 * of those, so the two halves are exclusive (design D3, D4). Both messages a reference lists a
 * variable under — its heading and its one-line meaning — are optional and belong to either half
 * (owner-rulings.md R8).
 */
export type ContractVariable<R> = {
  foreground?: (value: string) => string | undefined;
  /** The heading the reference lists this variable under, absent when it lists it under none. */
  group?: string;
  /** One line saying what this variable shows, absent when the extension says nothing. */
  meaning?: string;
} & (
  | {
    text: (readings: R) => string | undefined;
    forms?: Readonly<Record<string, (readings: R) => string | undefined>>;
    number?: (readings: R) => number | null | undefined;
    composed?: never;
  }
  | { composed: ComposedSet<R>; text?: never; forms?: never; number?: never }
);

/** A variable a provider declares, over its own fields. */
export type VariableDeclaration = ContractVariable<ReadingsView>;

/** The declaration a provider writes for one of its instruments. */
export type ProvidedDeclaration = {
  name: string;
  defaultFormat: string;
  defaultLabel?: string;
  /** Whether the instrument takes the columns its row leaves. */
  fills?: boolean;
  /** The keys a user may configure beyond format, style and label. */
  options?: readonly ("formats" | "thresholds" | "fill" | "active" | "inactive")[];
};

/**
 * Every character a format's name grammar reads: the letters, the digits and the underscore. A name
 * a format cannot spell would be a variable nothing could ever render, so the contract refuses it
 * before the provider runs (M31).
 */
export type NameCharacter =
  | "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m"
  | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z"
  | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M"
  | "N" | "O" | "P" | "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z"
  | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "_";

/** Whether every character of a name is one the format language reads. */
export type Spellable<Name> = Name extends "" ? true
  : Name extends `${infer Head}${infer Rest}` ? Head extends NameCharacter ? Spellable<Rest> : false
  : false;

/**
 * An extension name a format can spell. A literal outside the grammar resolves to `never`, so the
 * error lands on the `extension:` property a provider writes; a name that arrives as a plain
 * `string` is accepted, and the runtime refusal is the only check for it (M31).
 */
export type SpelledExtension<Extension> = string extends Extension ? Extension
  : [Extension] extends [""] ? never
  : Spellable<Extension> extends true ? Extension
  : never;

/** The names that belong to Jefferson: `jefferson` itself, and every name under `jefferson.`. */
type ReservedExtension = "jefferson" | `jefferson.${string}`;

/**
 * What an extension name a provider writes must be: any string that is not Jefferson's. Every
 * instrument name a registration composes starts with `<extension>.`, so it falls under `jefferson.`
 * exactly when the extension is `jefferson` or starts with `jefferson.` (owner-rulings.md, 2026-11-16).
 */
type ProviderExtension<Extension> = [Extract<Extension, ReservedExtension>] extends [never]
  ? string
  : "a name under jefferson. belongs to Jefferson";

/**
 * The registration a provider posts on `jefferson:registration`, typed with the extension name it
 * writes: `Registration<"taiknr">`. A name under `jefferson.` fails the provider's type check, and so
 * does a name a format cannot spell. Its variables are declared once, here, for the whole extension
 * (design D4, D9, D15).
 */
export type Registration<Extension extends ProviderExtension<Extension>> = {
  /** The providing extension's own name, which prefixes every name it registers. */
  extension: SpelledExtension<Extension>;
  fields?: Readonly<Record<string, FieldType>>;
  /** The extension's variables, by bare name: one set, declared once this session (M13). */
  variables?: Readonly<Record<string, VariableDeclaration>>;
  instruments: readonly ProvidedDeclaration[];
};

/** The update a provider posts on `jefferson:update`: one field's latest value. */
export type Report = {
  extension: string;
  field: string;
  value: FieldValue;
};
