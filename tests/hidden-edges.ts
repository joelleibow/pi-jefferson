/**
 * The hidden-piece helpers the format tests share (design D11; readiness RDY-10, RDY-11).
 *
 * `resolveHidden` renders one format the way a bound instrument does, but without a binding: no
 * notice, one model, width 20, and the render's instant at the store's creation. A case uses it to
 * ask what a format renders around a piece that hid.
 *
 * `within` runs one of this module's functions in a worker thread and rejects when it has not
 * answered within `ms`. It exists because a format that loops over its own segments returns nothing
 * and hangs the suite; a worker can be terminated, a timer in this thread cannot interrupt a loop.
 */
import { Worker } from "node:worker_threads";

import { foregroundCheck, parseFormat, resolveFormat } from "../extensions/jefferson/format.ts";
import type { Readings } from "../extensions/jefferson/data/session-data-store.ts";
import { INSTANT_NAMES } from "../extensions/jefferson/data/session-data-store.ts";
import { lookupWith } from "./lookup.ts";
import { fakeTheme } from "./fake-theme.ts";

/** The readings `resolveHidden` resolves against: one model, no notice, every instant at creation. */
const hiddenReadings: Readings = {
  provider: "anthropic",
  model: "claude-opus-4",
  thinkingLevel: "high",
  cwd: "/Users/joelleibow/Projects/pi-jefferson",
  home: "/Users/joelleibow",
  branch: undefined,
  sessionName: undefined,
  statuses: undefined,
  contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 },
  totals: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 },
  latestResponseUsage: undefined,
  messageCounts: { total: 0, user: 0, assistant: 0, toolCalls: 0, toolResults: 0 },
  cacheRebilling: { cost: 0, tokens: 0, misses: 0 },
  compactionLimit: undefined,
  compactions: 0,
  instants: Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Readings["instants"],
  sampledAt: 0,
};

/** One format's text at width 20, with no notice held and no label in front of it. */
export function resolveHidden(format: string): string {
  const theme = fakeTheme();
  const parsed = parseFormat(lookupWith(), format, foregroundCheck(theme));
  return resolveFormat(lookupWith(), parsed.segments, {}, hiddenReadings, 20, theme, { labelCount: 0 }).text;
}

/** A function that never returns: the guard's own proof that a hang is caught rather than waited on. */
export function spin(): never {
  for (;;) {
    // A busy loop, as a format that loops over its own segments would spin.
  }
}

/** What one worker answered, or the error it threw. */
type Answer = { readonly value: unknown } | { readonly error: string };

const WORKER = `
const { parentPort, workerData } = require("node:worker_threads");
import(workerData.url).then(
  module => parentPort.postMessage({ value: module[workerData.fn](workerData.arg) }),
  error => parentPort.postMessage({ error: String(error) }),
);`;

/**
 * Run `fn` of `module` with `arg` in a worker, and answer what it returned, or reject when `ms`
 * passes first. `module` is resolved against this helper's own URL before the worker imports it,
 * because an `eval: true` worker resolves a relative specifier from the working directory, not from
 * this file; a caller writes `"./hidden-edges.ts"`.
 */
export function within(ms: number, module: string, fn: string, arg: unknown): Promise<unknown> {
  const url = new URL(module, import.meta.url).href;
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER, { eval: true, workerData: { url, fn, arg } });
    const timer = setTimeout(() => {
      void worker.terminate();
      reject(new Error(`${fn} did not return within ${ms} ms`));
    }, ms);
    worker.once("message", (answer: Answer) => {
      clearTimeout(timer);
      void worker.terminate();
      if ("error" in answer) reject(new Error(answer.error));
      else resolve(answer.value);
    });
    worker.once("error", error => {
      clearTimeout(timer);
      void worker.terminate();
      reject(error);
    });
  });
}
