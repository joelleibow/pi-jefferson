/**
 * The suite's two lookups: the table a parse case hands it, and the one built from the registry the
 * extension ships, so a case that renders a variable reads the set a real reader reads (2.5, 2.8).
 */
import type {
  Answer, InternalVariable, VariableLookup,
} from "../extensions/jefferson/components/variables/variable.ts";
import { createRegistry } from "../extensions/jefferson/registration.ts";
import { SHIPPED } from "../extensions/jefferson/shipped.ts";

/** A lookup that answers each own key of `table` with its entry, and any other name unknown. */
export function answering(table: Readonly<Record<string, Answer>>): VariableLookup {
  return name => Object.hasOwn(table, name) ? table[name]! : { kind: "unknown" };
}

/**
 * The lookup every case that renders a variable reads: Jefferson's payload accepted into a fresh
 * registry, with an optional extra set of Jefferson's own, and each provider's set accepted with no
 * declarations.
 */
export function lookupWith(
  jefferson: Readonly<Record<string, InternalVariable>> = {},
  providers: Readonly<Record<string, Readonly<Record<string, InternalVariable>>>> = {},
): VariableLookup {
  const registry = createRegistry();
  registry.accept("jefferson", { ...SHIPPED.variables, ...jefferson }, SHIPPED.instruments);
  for (const [extension, variables] of Object.entries(providers)) registry.accept(extension, variables, []);
  return name => registry.variable(name);
}
