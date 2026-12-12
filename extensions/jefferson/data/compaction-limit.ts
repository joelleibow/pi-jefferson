/**
 * pi's compaction trigger point: the window the host reports, less the reserve pi resolves for the
 * selected model, or unknown. The one place that changes when pi moves this rule on a pin bump.
 *
 * shortcut: the trigger at the end of `compactionLimitOf` copies pi 1.4.0's `shouldCompact`
 * (`dist/core/compaction/compaction.js`:173-177) — a falsy `enabled` is no compaction, and otherwise
 * the check is `contextTokens > window - reserveTokens`; drift in the user's global pi between pin
 * bumps is invisible, re-check on every pin bump
 */
import { SettingsManager, type CompactionSettings } from "@earendil-works/pi-coding-agent";

/** The pair pi keys a `modelOverrides` entry on: the selected model's provider and its id. */
export interface SelectedModel {
  readonly provider: string;
  readonly id: string;
}

/** The resolver the feed injects: pi's settings, the selected model and the window, or unknown. */
export type CompactionLimitOf = (
  compaction: CompactionSettings | undefined,
  model: SelectedModel | undefined,
  window: number,
) => number | undefined;

/**
 * The token count at which pi compacts automatically, or unknown when pi's resolution refuses a
 * setting and when automatic compaction is off. pi's resolution is reached rather than copied, so
 * whatever pi refuses also stops pi's own trigger, and a limit Jefferson showed in that case would
 * mark a point pi never acts on (design C4; ADR 0040).
 */
export function compactionLimitOf(
  compaction: CompactionSettings | undefined,
  model: SelectedModel | undefined,
  window: number,
): number | undefined {
  // Built outside the try: it validates nothing, and every shape measured constructs on 1.4.0.
  const manager = SettingsManager.inMemory(compaction === undefined ? {} : { compaction });
  let settings: ReturnType<SettingsManager["getCompactionSettings"]>;
  try {
    settings = manager.getCompactionSettings(model);
  } catch {
    // The one refusal pi's resolution makes is a setting it will not accept (design "The reading").
    return undefined;
  }
  if (!settings.enabled) return undefined;
  return window - settings.reserveTokens;
}
