/**
 * A configuration source built from real objects, never a stub resolver: a registry that has
 * accepted Jefferson's own payload, and the fallback `shipped.ts` names, so a test drives what the
 * composition root builds (CB-7; design 8).
 */
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Theme } from "@earendil-works/pi-coding-agent";

import { readConfiguration, type Configuration, type ConfigurationSource } from "../extensions/jefferson/configuration.ts";
import type { Fault } from "../extensions/jefferson/faults.ts";
import type { InternalVariable } from "../extensions/jefferson/components/variables/variable.ts";
import { createRegistry, type Registry } from "../extensions/jefferson/registration.ts";
import { FALLBACK, SHIPPED } from "../extensions/jefferson/shipped.ts";
import { fakeTheme } from "./fake-theme.ts";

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

/**
 * One file-backed read: the document written into a fresh temporary directory, the source built over
 * it, whatever `before` registers, and the read — beside the very registry the read resolved through,
 * so a registration accepted after it reaches the read's joins, because they are one store (design
 * D2, D12).
 */
export function readThroughSource(written: unknown, options: {
  before?: (registry: Registry) => void;
  /** A subdirectory to write the file into, inside the fresh temporary directory. */
  directory?: string;
  theme?: Theme;
} = {}): {
  configuration: Configuration;
  registry: Registry;
  reported: Fault[];
  expired: number[];
  path: string;
} {
  const root = mkdtempSync(join(tmpdir(), "jefferson-source-"));
  const directory = options.directory === undefined ? root : join(root, options.directory);
  mkdirSync(directory, { recursive: true });
  const agentPath = join(directory, "pi-jefferson.json");
  if (written !== undefined) {
    writeFileSync(agentPath, typeof written === "string" ? written : JSON.stringify(written));
  }
  const bundle = configurationSource({
    agentPath,
    projectPath: join(root, "missing-project.json"),
    projectTrusted: false,
    theme: options.theme ?? fakeTheme(),
  });
  options.before?.(bundle.registry);
  const configuration = readConfiguration(bundle.source);
  return { configuration, registry: bundle.registry, reported: bundle.reported, expired: bundle.expired, path: agentPath };
}
