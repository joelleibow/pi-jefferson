/**
 * One fake `pi`, its real event bus, and the sessions the extension was started with. Shared by
 * every test file that drives the extension end to end, so no test file imports another's helpers
 * and no test runs twice. It is not a `*.test.ts`, as `tests/fake-theme.ts` is not, so `node --test`
 * never runs it.
 */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  CONFIG_DIR_NAME, createEventBus, type ContextUsage, type EventBus, type ExtensionAPI,
  type ReadonlyFooterDataProvider, type SessionEntry, type Theme,
} from "@earendil-works/pi-coding-agent";
import type { Component, OverlayOptions, Terminal, TUI } from "@earendil-works/pi-tui";

import { DEFAULT_CELLS } from "../extensions/jefferson/configuration.ts";
import jefferson from "../extensions/jefferson.ts";
import { fakeTheme, themeFor } from "./fake-theme.ts";

/**
 * The fake UI's terminal and repaint request: the real `TUI` is assignable to it, so a rename of
 * `requestRender`, `rows` or `columns` in the host fails `pnpm typecheck` instead of the fake
 * quietly drifting from the host it stands in for (design D13).
 */
export type FakeTui = Pick<TUI, "requestRender"> & { terminal: Pick<Terminal, "rows" | "columns"> };

/** The component a custom screen hands back: a key test drives its `handleInput` directly. */
type FakeView = Component & { handleInput(data: string): void; dispose?(): void };

/** One `ctx.ui.custom` call: what it was handed, and the component it drew. */
export type FakeCustom = (
  factory: (tui: FakeTui, theme: Theme, keybindings: unknown, done: (result: unknown) => void) => FakeView,
  options?: { overlay?: boolean; overlayOptions?: OverlayOptions },
) => Promise<unknown>;

/** The command's context: the session's own mode, its notifications, and its custom screens. */
export interface CommandContext {
  mode: string;
  ui: { notify(message: string, type?: string): void; custom: FakeCustom };
}

/** One custom screen the command opened: its options, its component, and whether it has closed. */
export interface FakeOverlay {
  options: { overlay?: boolean; overlayOptions?: OverlayOptions } | undefined;
  component: FakeView | undefined;
  closed(): boolean;
  result: Promise<unknown>;
}

export interface CommandDef {
  description: string;
  /** `notify` takes the level it is shown at, as pi's own `ctx.ui.notify` does. */
  handler: (args: string, ctx: CommandContext) => Promise<void>;
}

export type Handler = (event: unknown, ctx: unknown) => unknown;

/** One `pi.on` registration: the event it was taken for, and how often its release ran. */
export interface Subscription {
  event: string;
  calls: number;
}

/** The component the host keeps, so `render` and `dispose` are reachable from a test. */
export interface FakeFooter {
  render(width: number): string[];
  invalidate(): void;
  dispose?(): void;
}

/** One session's host-facing side: what it was told, what it installed, what it subscribed to. */
export interface FakeSession {
  notified: Array<{ message: string; type: string | undefined }>;
  footers: FakeFooter[];
  /** Every custom screen the command opened, in the order it opened them. */
  overlays: FakeOverlay[];
  /** The fake terminal the footer and the overlay share; a test sets it before rendering. */
  terminal: { rows: number; columns: number };
  /** Run the registered `jefferson` handler as the host would, with this session's own mode. */
  command(args?: string): Promise<void>;
  repaints: () => number;
  subscriptions: Subscription[];
  host: {
    contextUsage: ContextUsage | undefined; sessionId: string; leafId: string | null; entries: SessionEntry[];
    /** The branch the host walks; absent means the session's own records, as pi answers. */
    branchEntries: SessionEntry[] | undefined;
    sessionName: string | undefined; branch: string | null; statuses: Map<string, string>;
    /** pi's merged settings, which `pi.getSettings()` hands back as a clone. */
    settings: ReturnType<ExtensionAPI["getSettings"]>;
  };
  reads: { usage: number; sessionId: number; leafId: number; entries: number; branch: number; settings: number };
  lines(width: number): string[];
}

export interface SessionOptions {
  reason?: string;
  mode?: string;
  cwd?: string;
  trusted?: boolean;
  /** Absent for a session the host restored with no model. */
  model?: { provider: string; id: string };
  /** Absent for a session the host has not named. */
  sessionName?: string;
  /** What the host reports as the branch; absent outside a repository. */
  branch?: string | null;
  statuses?: Array<[string, string]>;
  thinkingLevel?: string;
  contextUsage?: ContextUsage;
  entries?: SessionEntry[];
  /** What the host's branch walk answers; the session's entries when a case sets none. */
  branchEntries?: SessionEntry[];
  /** pi's merged settings; empty when a case sets none, as pi's own defaults read. */
  settings?: ReturnType<ExtensionAPI["getSettings"]>;
  /** The fake terminal's size; 24 by 120 when a test sets none. */
  terminal?: { rows: number; columns: number };
  /** Present when a test wants `ui.custom` to reject: the factory is never called. */
  overlayRejects?: { reason: unknown };
  /**
   * Runs after the `session_start` handler returns and before `resources_discover` fires, with the
   * session `start()` is building — the same object it resolves to — and the harness's bus.
   */
  afterSessionStart?(session: FakeSession, events: EventBus): void | Promise<void>;
}

export interface Harness {
  commands: Map<string, CommandDef>;
  /** The bus the extension was given as `pi.events`. */
  events: EventBus;
  /** The host-facing order as it happened: `setFooter#n`, `unsubscribe:<event>`. */
  log: string[];
  start(options?: SessionOptions): Promise<FakeSession>;
  dispatch(event: { type: string } & Record<string, unknown>): void;
}

/** A fake `pi`, the extension bound to it once, and the sessions it was started with. */
export function harness(options: { beforeFactory?(events: EventBus): void } = {}): Harness {
  const commands = new Map<string, CommandDef>();
  const handlers = new Map<string, Handler>();
  const subscriptions: Subscription[] = [];
  const log: string[] = [];
  let installs = 0;
  let current: { ctx: unknown; session: FakeSession } | undefined;

  // The real bus, never a stand-in: a registration travels the path a provider's does.
  const events = createEventBus();

  const fakePi = {
    registerCommand: (name: string, def: CommandDef) => void commands.set(name, def),
    // pi answers a fresh clone of its merged settings, so a case's held object is never the one the
    // extension reads. Each read is counted in `reads`, which the whole-`reads` comparisons in
    // `tests/jefferson.test.ts` read: a turn boundary after disposal, and a session's replacement.
    getSettings: (): ReturnType<ExtensionAPI["getSettings"]> => {
      assert.ok(current !== undefined, "no session has started to read pi's settings from");
      current.session.reads.settings += 1;
      return structuredClone(current.session.host.settings);
    },
    on: (event: string, handler: Handler): (() => void) => {
      handlers.set(event, handler);
      const subscription: Subscription = { event, calls: 0 };
      subscriptions.push(subscription);
      return () => {
        subscription.calls += 1;
        log.push(`unsubscribe:${event}`);
      };
    },
    events,
  };
  options.beforeFactory?.(events);
  (jefferson as unknown as (pi: unknown) => void)(fakePi);

  return {
    commands,
    events,
    log,
    async start(sessionOptions: SessionOptions = {}): Promise<FakeSession> {
      const cwd = sessionOptions.cwd ?? mkdtempSync(join(tmpdir(), "jefferson-cwd-"));
      const notified: Array<{ message: string; type: string | undefined }> = [];
      const footers: FakeFooter[] = [];
      const overlays: FakeOverlay[] = [];
      const terminal = sessionOptions.terminal ?? { rows: 24, columns: 120 };
      let repaints = 0;
      // One fake terminal and one repaint request per session: the footer's factory and an
      // overlay's are handed the same pair, so a push redraws both (design D13; council ruling 12).
      const tui: FakeTui = { requestRender: () => void (repaints += 1), terminal };
      const notify = (message: string, type?: string): void => void notified.push({ message, type });
      const custom: FakeCustom = (factory, options) => {
        if (sessionOptions.overlayRejects !== undefined) return Promise.reject(sessionOptions.overlayRejects.reason);
        let closed = false;
        let settle: (result: unknown) => void = () => {};
        const result = new Promise<unknown>(resolve => {
          settle = resolve;
        });
        const overlay: FakeOverlay = { options, component: undefined, closed: () => closed, result };
        overlays.push(overlay);
        // pi's own `done` acts once: it hides the overlay, resolves the promise, then disposes the
        // component (research-chidi.md §1).
        const done = (value: unknown): void => {
          if (closed) return;
          closed = true;
          settle(value);
          overlay.component?.dispose?.();
        };
        overlay.component = factory(tui, themeFor("truecolor"), undefined, done);
        return result;
      };
      const session: FakeSession = {
        notified,
        footers,
        overlays,
        terminal,
        command: async (args = "") => {
          const def = commands.get("jefferson");
          assert.ok(def, "no jefferson command registered");
          await def.handler(args, { mode: sessionOptions.mode ?? "tui", ui: { notify, custom } });
        },
        repaints: () => repaints,
        subscriptions: [],
        host: {
          contextUsage: sessionOptions.contextUsage, sessionId: cwd,
          leafId: sessionOptions.entries?.length ? "seeded" : null,
          sessionName: sessionOptions.sessionName, branch: sessionOptions.branch ?? null,
          statuses: new Map(sessionOptions.statuses ?? []),
          entries: sessionOptions.entries ?? [],
          branchEntries: sessionOptions.branchEntries,
          settings: sessionOptions.settings ?? {},
        },
        reads: { usage: 0, sessionId: 0, leafId: 0, entries: 0, branch: 0, settings: 0 },
        lines(width: number) {
          return footers.at(-1)?.render(width) ?? [];
        },
      };
      const ctx = {
        mode: sessionOptions.mode ?? "tui",
        cwd,
        model: sessionOptions.model,
        thinkingLevel: sessionOptions.thinkingLevel,
        getContextUsage: () => { session.reads.usage++; return session.host.contextUsage; },
        modelRegistry: { find: () => undefined },
        sessionManager: {
          getSessionId: () => { session.reads.sessionId++; return session.host.sessionId; },
          getLeafId: () => { session.reads.leafId++; return session.host.leafId; },
          getSessionName: () => session.host.sessionName,
          getEntries: () => { session.reads.entries++; return session.host.entries; },
          getBranch: () => {
            session.reads.branch++;
            return session.host.branchEntries ?? session.host.entries;
          },
        },
        isProjectTrusted: () => sessionOptions.trusted ?? false,
        ui: {
          theme: fakeTheme(),
          notify,
          custom,
          // The fake TUI is typed against the host: a rename or removal of `requestRender`, `rows`
          // or `columns` fails `pnpm typecheck` instead of the fake quietly drifting from it.
          setFooter: (
            factory: (tui: FakeTui, theme: Theme, footerData: ReadonlyFooterDataProvider) => FakeFooter,
          ) => {
            log.push(`setFooter#${++installs}`);
            // The host's footer-only data, faked at its boundary: the branch and the statuses.
            const footerData: ReadonlyFooterDataProvider = {
              getGitBranch: () => session.host.branch,
              getExtensionStatuses: () => session.host.statuses,
              getAvailableProviderCount: () => 0,
              onBranchChange: () => () => {},
            };
            footers.push(factory(tui, fakeTheme(), footerData));
          },
        },
      };
      current = { ctx, session };

      const handler = handlers.get("session_start");
      assert.ok(handler, "no session_start handler registered");
      const from = subscriptions.length;
      await handler({ type: "session_start", reason: sessionOptions.reason ?? "startup" }, ctx);
      session.subscriptions = subscriptions.slice(from);
      await sessionOptions.afterSessionStart?.(session, events);
      // pi emits this after every extension's `session_start` handler on every path that starts a
      // session, but only when someone handles it: this extension's handler is what marks startup
      // complete (design 12).
      handlers.get("resources_discover")?.({ type: "resources_discover", cwd, reason: "startup" }, ctx);
      return session;
    },
    dispatch(event) {
      const handler = handlers.get(event.type);
      assert.ok(handler, `no handler registered for ${event.type}`);
      handler(event, current?.ctx);
    },
  };
}

/** Set PI_CODING_AGENT_DIR to a temp dir for one test and restore it after. */
export function useTempAgentDir(t: { after: (fn: () => void) => void }): string {
  const agentDir = mkdtempSync(join(tmpdir(), "jefferson-agent-"));
  const previous = process.env.PI_CODING_AGENT_DIR;
  process.env.PI_CODING_AGENT_DIR = agentDir;
  t.after(() => {
    if (previous === undefined) delete process.env.PI_CODING_AGENT_DIR;
    else process.env.PI_CODING_AGENT_DIR = previous;
  });
  return agentDir;
}

/** `count` placeholder rows: a row lists the instruments it renders, and one `blank` instrument fills it. */
export function blankRows(count: number): { instrument: string }[][] {
  return Array.from({ length: count }, () => Array.from({ length: DEFAULT_CELLS }, () => ({ instrument: "blank" })));
}

export function writeAgentDocument(agentDir: string, document: unknown): void {
  writeFileSync(join(agentDir, "pi-jefferson.json"), JSON.stringify(document));
}

export function writeProjectDocument(cwd: string, document: unknown): void {
  const dir = join(cwd, CONFIG_DIR_NAME);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "pi-jefferson.json"), JSON.stringify(document));
}
