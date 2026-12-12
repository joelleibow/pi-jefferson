/**
 * The child process C10 spawns: one render through the real binding, built with no locale argument at
 * all, so the platform's own default decides. That is the binding `normalizeDocument` builds for a
 * document that sets no `locale` (design D5, D13). It writes the rendered text and nothing else.
 */
import { instrumentBindings } from "../../extensions/jefferson/components/instruments/instrument-binding.ts";
import { INSTANT_NAMES, type Instants, type Readings } from "../../extensions/jefferson/data/session-data-store.ts";
import { foregroundCheck, parseFormat } from "../../extensions/jefferson/format.ts";
import { fakeTheme } from "../fake-theme.ts";
import { lookupWith } from "../lookup.ts";
import { shippedInstrument } from "../shipped-instrument.ts";

/** Every instant a store created at 0 holds: the fixture reads values, not times. */
const instants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants;

/** The one render's readings: a total of 3000, which a grouped number writes with a separator. */
const readings: Readings = {
  provider: "anthropic", model: "claude-opus-4", thinkingLevel: "high", cwd: "/tmp", home: "/tmp",
  branch: "main", sessionName: "", statuses: undefined,
  contextUsage: { tokens: 0, percent: 0, contextWindow: 200000 },
  totals: { input: 3000, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 },
  latestResponseUsage: undefined,
  messageCounts: { total: 0, user: 0, assistant: 0, toolCalls: 0, toolResults: 0 },
  cacheRebilling: { cost: 0, tokens: 0, misses: 0 },
  compactionLimit: undefined,
  compactions: 0,
  instants,
  sampledAt: 0,
};

const theme = fakeTheme();
const check = foregroundCheck(theme);
const lookup = lookupWith();
const declaration = shippedInstrument("tokens");
if (declaration === undefined) throw new Error("the tokens instrument is a shipped one");
const bound = instrumentBindings(check, lookup, () => {}, new Map([
  [declaration.name, { parsed: parseFormat(lookup, "$totalTokens|group", check), style: {}, label: "" }],
]))(declaration);
process.stdout.write(bound.render(readings, 80, theme));
