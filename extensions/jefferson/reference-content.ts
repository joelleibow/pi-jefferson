/**
 * The seam the `/jefferson` reference is built through: the inputs each section's builder is handed,
 * the builder's own signature, and the one record of builders the section key is looked up in. Each
 * builder answers its section's source list and the requested tab, or that section's first source
 * when the request names none of them, and this file answers nothing itself (design D1).
 *
 * It sits directly under `extensions/jefferson/` because it is the reference's per-frame flow: the
 * builders read `format.ts`, the registry and the read, which no file under `components/` may
 * (ADR 0009). A builder imports only types from here, which strip to nothing, so this file imports
 * the builders and none of them reaches back into it at runtime.
 */
import type { Theme } from "@earendil-works/pi-coding-agent";

import type { ReferenceContent, SectionKey } from "./components/reference/reference-lines.ts";
import type { Configuration } from "./configuration.ts";
import type { Readings } from "./data/session-data-store.ts";
import type { Fault } from "./faults.ts";
import type { Registry } from "./registration.ts";
import { instrumentsTab } from "./reference-instruments.ts";
import { modifiersPage } from "./reference-modifiers.ts";
import { rowsPage } from "./reference-rows.ts";
import { variablesTab } from "./reference-variables.ts";

/**
 * What a section's builder is handed for one frame: one `Readings` value and never a function, the
 * registry, the read that installed the footer, the theme pi handed the factory, and the one recorder
 * a provider's fault reaches (design D1).
 */
export interface ReferenceInputs {
  readonly sample: Readings;
  readonly registry: Registry;
  readonly configuration: Configuration;
  readonly theme: Theme;
  readonly record: (fault: Fault) => void;
}

/**
 * One section's builder: its content for the source it was asked for, or its first, built at the
 * columns the frame's content has. The width is the frame's inner width, because Rows' picture is
 * fitted to it and no other builder may guess it (design D3).
 */
export type SectionBuilder = (
  inputs: ReferenceInputs, source: string | undefined, width: number,
) => ReferenceContent;

/** One builder per section, in a record the compiler keeps in step with `SectionKey` (design D1). */
const BUILDERS: Readonly<Record<SectionKey, SectionBuilder>> = {
  variables: variablesTab,
  instruments: instrumentsTab,
  rows: rowsPage,
  modifiers: modifiersPage,
};

/** The reference's content for one frame: the section asked for, built by that section's builder. */
export function referenceContent(
  inputs: ReferenceInputs,
  section: SectionKey,
  source: string | undefined,
  width: number,
): ReferenceContent {
  return BUILDERS[section](inputs, source, width);
}
