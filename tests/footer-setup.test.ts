/**
 * The one place a footer render begins and ends commits the expiries it collected (design D11 point
 * 3; design review CR8-3). Real collaborators throughout: a store over an injected clock and a
 * recording scheduler, a document read through the suite's own source, and the footer tree the host's
 * factory hands back.
 */
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import type { ExtensionUIContext, ReadonlyFooterDataProvider, Theme } from "@earendil-works/pi-coding-agent";
import { stripTerminalSequences } from "@earendil-works/pi-tui";

import { fileStateWarning, readConfiguration } from "../extensions/jefferson/configuration.ts";
import {
  createSessionDataStore, type Readings,
} from "../extensions/jefferson/data/session-data-store.ts";
import { installFooter } from "../extensions/jefferson/footer-setup.ts";
import { configurationSource } from "./configuration-source.ts";
import { clock } from "./clock.ts";
import { fakeTheme } from "./fake-theme.ts";

/** One footer installed over a real store, with the clock the test moves and the repaints it counts. */
function installed(options: { document: unknown; contextUsage?: Readings["contextUsage"] }) {
  const timer = clock();
  let repaints = 0;
  const store = createSessionDataStore({
    seed: {
      provider: "anthropic", model: "claude-opus-4", thinkingLevel: "high",
      cwd: "/a/b", home: "/a", sessionName: "s",
    },
    requestRender: () => void repaints++,
    readUsage: () => ({ contextUsage: options.contextUsage, sessionId: "session-1", leafId: null }),
    readEntries: () => [],
    readBranch: () => [],
    readCompactionSettings: () => undefined,
    compactionLimitOf: () => undefined,
    now: timer.now,
    schedule: timer.schedule,
    cacheReadRate: () => 0,
  });

  const dir = mkdtempSync(join(tmpdir(), "jefferson-footer-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, JSON.stringify(options.document));
  const { source } = configurationSource({
    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false, theme: fakeTheme(),
  });
  // The store exists before the read, so the instants a render collects reach it (design D11).
  const configuration = readConfiguration({ ...source, expireAt: instant => store.expireAt(instant) });
  assert.equal(fileStateWarning(configuration.path, configuration.file), undefined, "the document is accepted");

  let footer: { render(width: number): string[] } | undefined;
  const ui = {
    setFooter: (
      factory: (tui: { requestRender: () => void }, theme: Theme, data: ReadonlyFooterDataProvider) => {
        render(width: number): string[];
      },
    ) => {
      footer = factory({ requestRender: () => void repaints++ }, fakeTheme(), {
        getGitBranch: () => null,
        getExtensionStatuses: () => new Map(),
        getAvailableProviderCount: () => 0,
        onBranchChange: () => () => {},
      } as ReadonlyFooterDataProvider);
    },
  } as unknown as ExtensionUIContext;

  installFooter(ui, {
    rows: configuration.rows,
    rowGap: configuration.rowGap,
    sample: () => store.sample(),
    rendered: () => store.rendered(),
    dispose: () => {},
    receiveRepaint: () => {},
    attachFooterData: () => {},
  });

  return {
    configuration,
    store,
    timer,
    repaints: () => repaints,
    /** The footer's first line, without the host's framing or its padding. */
    line: (): string => stripTerminalSequences(footer!.render(80)[0] ?? "").trimEnd(),
    render: (): string[] => footer!.render(80),
  };
}

/** One document whose only row places `llm`, with the format given. */
function documentWith(format: string, label = ""): unknown {
  return { instruments: { llm: { label, format } }, rows: [[{ instrument: "llm" }]] };
}

test("S13a one render schedules one callback at the piece's instant", () => {
  const footer = installed({ document: documentWith("$timed(model, 5)") });
  footer.render();
  assert.deepEqual(footer.timer.arms, [5_000], "exactly one callback, five seconds out");
});

test("S13b the callback requests the one repaint that hides the piece", () => {
  const footer = installed({ document: documentWith("$timed(model, 5)") });
  footer.render();
  footer.timer.advance(5_000);
  assert.equal(footer.repaints(), 1, "exactly one repaint was requested, and none by the install");
});

test("S13c a render after the piece hid schedules nothing", () => {
  const footer = installed({ document: documentWith("$timed(model, 5)") });
  footer.render();
  footer.timer.advance(5_000);
  assert.equal(footer.line(), "", "the piece hid, and nothing else of the format renders");
  assert.equal(footer.timer.pending(), 0, "nothing is showing, so nothing is pending");
});

test("A timed piece over a datum other than the notice", () => {
  // The store's pending repaint is D11's, never the notice gate's: no notice event is subscribed,
  // and the piece's own instant still asks for its repaint (design D10, D11).
  const footer = installed({ document: documentWith("$timed(model, 5)") });
  assert.equal(footer.line(), "claude-opus-4", "a render at the store's creation shows the seed");

  footer.timer.move(2_000);
  footer.store.modelSelected("openai", "gpt-5");
  assert.equal(footer.line(), "gpt-5", "the change shows in the next render");
  const repaints = footer.repaints();
  footer.timer.advance(4_999);
  assert.equal(footer.repaints(), repaints, "one millisecond early the callback has not fired");
  footer.timer.advance(1);
  assert.equal(footer.repaints(), repaints + 1, "the piece's instant asked for exactly one repaint");

  assert.equal(footer.line(), "", "the render at the instant finds the piece gone");
  assert.equal(footer.timer.pending(), 0, "and arms nothing");
  assert.equal(footer.configuration.namesNotice, false, "no placed format names the notice");
});

test("A value present when the session starts", () => {
  // The seed is the value's first change, so the piece shows for five seconds from the store's
  // creation and then renders nothing (spec "A value present when the session starts").
  const footer = installed({ document: documentWith("$timed(model, 5)") });
  assert.equal(footer.line(), "claude-opus-4");
  assert.deepEqual(footer.timer.arms, [5_000], "the first render arms one callback 5 000 ms out");
  footer.timer.advance(5_000);
  assert.equal(footer.line(), "", "the piece renders nothing once it fires");
});

test("A pulled value read again unchanged", () => {
  // The construction sample reads the count at 0, and a later render of the same count keeps its
  // instant, so the callback stays where the first render put it (design D11 point 1).
  const footer = installed({
    document: { instruments: { llm: { label: "", format: "$timed(contextTokens, 5)" } }, rows: [[{ instrument: "llm" }]] },
    contextUsage: { tokens: 86_400, percent: 43.2, contextWindow: 200_000 },
  });
  footer.render();
  assert.deepEqual(footer.timer.arms, [5_000], "the construction sample read the count at 0");
  footer.timer.move(3_000);
  footer.render();
  // The callback is armed for the instant, so the delay is what is left of it: had the count's
  // instant been restamped at 3 000, the second arm would be 5 000.
  assert.deepEqual(footer.timer.arms, [5_000, 2_000], "a value read again unchanged keeps its instant");
  assert.equal(footer.line(), "86.4k", "and the piece still shows the count");
});
