/**
 * The extension-name type check's proof: a name a format cannot spell is refused by the published
 * contract at compile time, and a spellable one compiles (design D4; M31, T14).
 *
 * Each `@ts-expect-error` sits on the line directly above the `extension:` property, because that is
 * where the error lands: the property's type resolves to `never`, so the literal cannot be assigned.
 * A directive above a multi-line declaration would be reported unused (measured). This file compiles
 * against the packed contract in `ci.yml`'s packaging step, so removing the check leaves both
 * directives unused, which is TS2578 and a failing step.
 */
import type { Registration } from "pi-jefferson/instruments";

/** A name with no letter, digit or underscore in it: `-` is not a character a format reads. */
export const dashed: Registration<"sample-provider"> = {
  // @ts-expect-error a name a format cannot spell is not a namespace
  extension: "sample-provider",
  instruments: [{ name: "savings", defaultFormat: "Savings" }],
};

/** A name with a space in it, refused for the same reason. */
export const spaced: Registration<"Sample Provider"> = {
  // @ts-expect-error a name a format cannot spell is not a namespace
  extension: "Sample Provider",
  instruments: [{ name: "savings", defaultFormat: "Savings" }],
};

/** The same shape, with a name the grammar reads: this one compiles. */
export const spelled: Registration<"sample_provider"> = {
  extension: "sample_provider",
  variables: { savings: { text: () => "$4.10" } },
  instruments: [{ name: "savings", defaultFormat: "$sample_provider.savings" }],
};
