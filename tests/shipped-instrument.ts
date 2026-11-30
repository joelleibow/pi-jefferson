/** A shipped declaration by the bare name a document writes, for tests (M27). */
import type { InstrumentDeclaration } from "../extensions/jefferson/components/instruments/instrument.ts";
import { SHIPPED } from "../extensions/jefferson/shipped.ts";

export function shippedInstrument(name: string): InstrumentDeclaration | undefined {
  return SHIPPED.instruments.find(declaration =>
    declaration.name === (name.includes(".") ? name : `jefferson.default.${name}`));
}
