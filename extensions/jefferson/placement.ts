/**
 * The one rule that decides what a placement says: refused, pending, unknown, or whose the instrument
 * is, checked in that order. The startup warning and the reference both read it, so the two can
 * never disagree about whether a name is unresolved (design D3; `michael-council-rulings.md`, ruling 4).
 *
 * It sits directly under `extensions/jefferson/` because it has readers in three files — the read that
 * composes the accepted file's warning, `startup.ts` that filters the lists before it, and the Rows
 * builder — and it consults the registry, which the read's own module must not need to know.
 */
import { OWN_EXTENSION } from "./components/variables/variable.ts";
import type { Configuration, Placement } from "./configuration.ts";
import type { Registry } from "./registration.ts";

/**
 * The read's own per-name facts, which the rule reads and builds nothing of its own from: the refusal
 * parts, the pending entries and the definitions. Being unknown is the rule's own predicate, never a
 * list it reads, so `unknownNames` is not among them (design D3).
 */
export type OutcomeFacts = Pick<Configuration, "refusals" | "pendingNamespaces" | "definitions">;

/** What one placement says: which of the rule's four outcomes holds, and the words for it. */
export interface PlacementOutcome {
  readonly kind: "unknown" | "refused" | "pending" | "source";
  readonly text: string;
}

/** The one sentence an unknown name says, quoted as the warning quotes it (design D3). */
export function unknownSentence(written: string): string {
  return `${JSON.stringify(written)} is not a known instrument`;
}

/** The one sentence a waiting name says, quoted as the warning quotes it (design D3). */
export function pendingSentence(written: string, extension: string): string {
  return `${JSON.stringify(written)} names ${extension}, which has not registered`;
}

/**
 * Whether the registry still answers no declaration under this full name: the warning's own test,
 * read over the one store `instrument()` reads, so a name a provider registered after the read is not
 * warned about (design D3).
 */
export function stillUnknownName(full: string, registry: Registry): boolean {
  return registry.instrumentExtension(full) === undefined;
}

/** Whether no registration from this extension has arrived: the warning's pending test (design D3). */
export function stillPendingExtension(extension: string, registry: Registry): boolean {
  return !registry.hasRegistration(extension);
}

/**
 * What one placement says, checked in the rule's one order, the first that holds winning. Every
 * per-name fact is matched by the placement's full name, never by a spelling, and no name is split at
 * its dot: a refusal's own words come first, then the extensions it still waits on, then being
 * unknown, then whose the instrument is (design D3).
 */
export function placementOutcome(placement: Placement, read: OutcomeFacts, registry: Registry): PlacementOutcome {
  const refused = read.refusals.get(placement.full);
  if (refused !== undefined) return { kind: "refused", text: refused };
  // One instrument can name two extensions, so both sentences are carried in the read's order, once
  // per extension.
  const waiting = [...new Set(read.pendingNamespaces
    .filter(one => one.normalized === placement.full && stillPendingExtension(one.extension, registry))
    .map(one => one.extension))];
  if (waiting.length > 0) {
    return { kind: "pending", text: waiting.map(extension => pendingSentence(placement.written, extension)).join("; ") };
  }
  const owner = registry.instrumentExtension(placement.full);
  const defined = read.definitions.some(one => one.name === placement.full);
  if (!defined && owner === undefined) return { kind: "unknown", text: unknownSentence(placement.written) };
  if (defined) return { kind: "source", text: "the file defines it" };
  return { kind: "source", text: owner === OWN_EXTENSION ? "Jefferson ships it" : `${owner} provides it` };
}
