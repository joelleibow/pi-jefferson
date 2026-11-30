/**
 * A configuration source built from real objects, never a stub resolver: a registry that has
 * accepted Jefferson's own payload, and the fallback `shipped.ts` names, so a test drives what the
 * composition root builds (CB-7; design 8).
 */
import type { Theme } from "@earendil-works/pi-coding-agent";

import type { ConfigurationSource } from "../extensions/jefferson/configuration.ts";
import type { Fault } from "../extensions/jefferson/faults.ts";
import type { InternalVariable } from "../extensions/jefferson/components/variables/variable.ts";
import { createRegistry, type Registry } from "../extensions/jefferson/registration.ts";
import { FALLBACK, SHIPPED } from "../extensions/jefferson/shipped.ts";

export function configurationSource({ agentPath, projectPath, projectTrusted, theme, jefferson = {} }: {
  agentPath: string;
  projectPath: string;
  projectTrusted: boolean;
  theme: Theme;
  /** Jefferson's own set, widened: a case adding one variable of its own adds it here. */
  jefferson?: Readonly<Record<string, InternalVariable>>;
}): { source: ConfigurationSource; registry: Registry; reported: Fault[]; expired: number[]; notices: { named: number } } {
  // What the reader reports, in arrival order: a test asserts the parts without a session.
  const reported: Fault[] = [];
  // Every instant a render handed the store, in order, and how often the notice hook fired.
  const expired: number[] = [];
  const notices = { named: 0 };
  const registry = createRegistry();
  registry.accept("jefferson", { ...SHIPPED.variables, ...jefferson }, SHIPPED.instruments);
  return {
    source: {
      agentPath,
      projectPath,
      projectTrusted,
      theme,
      resolve: name => registry.instrument(name),
      variable: name => registry.variable(name),
      fallback: FALLBACK,
      expireAt: instant => expired.push(instant),
      noticeNamed: () => void (notices.named += 1),
      watch: registry.watch,
      watchExtension: registry.watchExtension,
      report: fault => reported.push(fault),
    },
    registry,
    reported,
    expired,
    notices,
  };
}
