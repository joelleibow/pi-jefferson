/**
 * The install lifecycle: the `/jefferson` command, and what a session start installs in what order.
 * The data comes from `data/`, the document from `configuration.ts`, the footer from `footer-setup.ts`.
 */
import { homedir } from "node:os";

import { copyToClipboard, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { OverlayOptions } from "@earendil-works/pi-tui";

import { createReferenceView } from "./components/reference/reference-view.ts";
import {
  acceptedWarning, configurationPaths, fileStateWarning, readConfiguration, type Configuration,
} from "./configuration.ts";
import { createProviderFields } from "./data/provider-fields.ts";
import { feedSessionData } from "./data/session-data-feed.ts";
import type { Readings } from "./data/session-data-store.ts";
import { createFaultLedger } from "./faults.ts";
import { installFooter } from "./footer-setup.ts";
import { stillPendingExtension, stillUnknownName } from "./placement.ts";
import { createRegistry } from "./registration.ts";
import { createRegistrationListener } from "./registration-listener.ts";
import { referenceContent } from "./reference-content.ts";
import { FALLBACK, SHIPPED } from "./shipped.ts";

/** The overlay's geometry: the one home of its width, its anchor and its margins (design D1). */
const overlayOptions = { anchor: "center", width: "90%", minWidth: 78, margin: 1 } as const satisfies OverlayOptions;

/** What a rejection of the overlay's own promise is reported as, once. A non-Error has no message. */
function openFailure(error: unknown): string {
  return error instanceof Error
    ? `pi-jefferson: the reference could not open: ${error.message}`
    : "pi-jefferson: the reference could not open.";
}

/** One timer, and the cancel that clears it: the scheduler the composition root supplies. */
function schedule(callback: () => void, delayMs: number): () => void {
  const handle = setTimeout(callback, delayMs);
  return () => clearTimeout(handle);
}

export function startUp(pi: ExtensionAPI): void {
  // The one repaint slot: the host's `tui` is reachable only inside the footer's factory, so its
  // `receiveRepaint` sets this, and every push — a report, an accepted registration — reads it. The
  // shutdown clears it, so nothing asks a context the host has invalidated to render again. It is
  // declared before the listener, which reads it while it emits Jefferson's own payload.
  let requestRepaint: (() => void) | undefined;

  // The one expiry slot, as the repaint slot is: the read runs before the store exists, so the
  // instants a render collects reach the live store through here (design D11 point 3).
  let expireAt: ((instant: number) => void) | undefined;

  // The one notice slot, supplied the same way: a placed instrument that binds after the read is
  // the read's only sight of a `$notice` it could not see (design D10).
  let noticeNamed: (() => void) | undefined;

  // Registrations outlive a session: the registry is built here, and Jefferson registers its own
  // instruments by the same message a provider posts, before any `session_start` runs (design 6).
  const registry = createRegistry();
  // Created here, not in `session_start`: a report that arrives before Jefferson's own handler
  // must still be held (design 11; T2).
  const repaint = (): void => requestRepaint?.();
  const fields = createProviderFields(repaint);
  const faults = createFaultLedger();
  // The handle the listener answers on: the theme reaches it from `session_start`, which is the
  // only moment a theme exists (design, "A provider's registration waits for the first theme").
  const listener = createRegistrationListener({
    events: pi.events,
    registry,
    faults,
    fields,
    repaint,
    own: SHIPPED,
  });

  // A second pin fact, re-checked with the one below on every pi bump: every theme pi loads carries
  // the same 49 foreground names, because each built-in theme carries all of them and pi's validator
  // refuses a user theme that leaves a required token out or adds an unknown one. That is why a
  // format's colour needs no guard at render (design, "The theme's name set is invariant at the pin").
  //
  // `theme.colors` enumerates all 56 tokens — the 49 foregrounds and the 7 backgrounds — on pi
  // `1.4.0`, `1.7.0` and `1.8.0` (`theme.d.ts:67`), which is what the reference's Modifiers section
  // reads to list the running theme's colours. Re-check it, and the 56, on every pi bump.
  //
  // The pin: pi's `bindExtensions` emits `resources_discover` after every extension's `session_start`
  // handler, on every path that starts a session, and only when someone handles it, so handling it
  // is what makes it fire. No pi document promises that order (research-chidi.md §1; T4, corrected by
  // M20), and it is the only marker startup has completed (design 12). Re-check it on every pi bump.
  pi.on("resources_discover", (_event, ctx) => {
    if (ctx.mode !== "tui") return;
    if (latest !== undefined) {
      // A name the registry answers by now is not unknown: a provider's own `session_start` handler
      // may have registered it after the document was read.
      const unknown = latest.unknownNames.filter(name => stillUnknownName(name.normalized, registry));
      // A namespace that registered between the read and now is not pending: a provider's own
      // `session_start` handler may have registered it (design D12).
      const pending = latest.pendingNamespaces.filter(one => stillPendingExtension(one.extension, registry));
      const warning = acceptedWarning(latest.path, unknown, pending);
      if (warning !== undefined) ctx.ui.notify(warning, "warning");
    }
    // Delivery opens here, and only here: a fault found at any earlier moment waits for this, so a
    // provider that registers from its own `session_start` handler is not warned about first. The
    // unknown-name notice goes first, then the faults in arrival order.
    faults.open(message => ctx.ui.notify(message, "warning"));
  });

  // The latest read, for the handler that runs once startup is complete: the unknown names the
  // document carried are judged against the registry as it stands then (design 12).
  let latest: Configuration | undefined;

  // Retained across `session_start` calls: the previous install's release, so a store this
  // install still holds is disposed — and its subscriptions dropped — before its replacement
  // exists.
  let releasePrevious: (() => void) | undefined;

  // Retained for the same reason: the live sample `/jefferson`'s overlay reads every variable's text
  // from, so the command answers with the session's own values rather than claiming there are none
  // (D21).
  let liveSample: (() => Readings) | undefined;

  // The host does not dispose the footer on every reload, so the release runs on shutdown too:
  // a pending expiry must not repaint a context the host has invalidated.
  pi.on("session_shutdown", () => {
    releasePrevious?.();
    // Provider state belongs to the session that accepted it; Jefferson's own keeps for the
    // factory's life. This runs after the release and never inside it, so a report that arrived
    // before the next `session_start` survives it (design 19 item 1; M22).
    registry.clearProvided();
    fields.clear();
    // Third, and never inside the release closure: a fault that arrived before the next
    // `session_start` must queue rather than be dropped with the session before it.
    faults.close();
    requestRepaint = undefined;
    expireAt = undefined;
    noticeNamed = undefined;
  });

  pi.registerCommand("jefferson", {
    description: "Show variables, instruments, rows and modifiers over the transcript",
    handler: async (_args, ctx) => {
      // The command's whole answer is the overlay, so no argument asks for anything else, and a
      // session whose store is released, or that never installed one, has none to draw
      // (owner-rulings.md R1; design D1, D11).
      //
      // A released store reads no instant (`Readings.sampledAt`), and its footer is gone whichever
      // path released it: the host disposing it for another footer, or the session's shutdown. The
      // sample is read once here for that guard, and the content closure reads it per frame.
      const sample = liveSample;
      // The read that installed the footer, captured once at open as the sample is: the reference
      // shows the file it read and the placements it recorded (design D1, D13).
      const configuration = latest;
      if (sample === undefined || configuration === undefined || sample().sampledAt === undefined) {
        ctx.ui.notify("pi-jefferson — no statusline footer is installed.", "info");
        return;
      }
      // The command does not await the overlay's promise: pi leaves it pending when it removes the
      // overlay on a reload or a session switch, and an awaited one would queue input forever. Its
      // rejection is reported once, at warning level, so nothing is swallowed (design D11).
      const opened = ctx.ui.custom<undefined>((tui, theme, _keybindings, done) => createReferenceView({
        theme,
        // The usable rows: the terminal's less the overlay's margin above and below, floored at 1.
        rows: () => {
          const reported = tui.terminal.rows;
          return typeof reported === "number" && reported > 0
            ? Math.max(1, reported - overlayOptions.margin * 2)
            : undefined;
        },
        requestRender: () => tui.requestRender(),
        // One frame's content: the section the view holds and the source it asks for, built over the
        // sample read once per call and never once at open (design D1).
        content: (section, source, width) => referenceContent({
          sample: sample(), registry, configuration, theme, record: fault => faults.record(fault),
        }, section, source, width),
        copy: copyToClipboard,
        close: () => done(undefined),
      }), { overlay: true, overlayOptions });
      void opened.catch((error: unknown) => ctx.ui.notify(openFailure(error), "warning"));
    },
  });

  pi.on("session_start", (_event, ctx) => {
    // First thing, before the mode check and before the document is read: a provider's message that
    // arrived before this session is waiting for a theme, and this is the only moment there is one. The
    // object `ctx.ui.theme` returns, never `ctx`: a stale runner's `ctx.ui` throws.
    listener.receiveTheme(ctx.ui.theme);

    if (ctx.mode !== "tui") return;

    releasePrevious?.();

    // Read first, because the feed needs the read's answer: the store's own pending repaint needs
    // nothing from the document, and the notice path opens on the placed formats (design D10).
    const configuration = readConfiguration({
      ...configurationPaths(ctx.cwd),
      projectTrusted: ctx.isProjectTrusted(),
      theme: ctx.ui.theme,
      resolve: name => registry.instrument(name),
      variable: name => registry.variable(name),
      fallback: FALLBACK,
      expireAt: (instant) => expireAt?.(instant),
      noticeNamed: () => noticeNamed?.(),
      watch: registry.watch,
      watchExtension: registry.watchExtension,
      report: fault => faults.record(fault),
    });
    latest = configuration;
    const { rows, rowGap, namesNotice } = configuration;

    const { store, release, attachFooterData, openNotice } = feedSessionData(
      pi, ctx, repaint, homedir, () => performance.now(), schedule, namesNotice,
    );
    expireAt = (instant) => store.expireAt(instant);
    noticeNamed = openNotice;
    // The release drops the store's subscriptions and this read's watches together: a later
    // session's registration never fills a released footer (design 19 item 3).
    releasePrevious = () => {
      release();
      registry.releaseWatches();
    };

    const fileWarning = fileStateWarning(configuration.path, configuration.file);
    if (fileWarning !== undefined) ctx.ui.notify(fileWarning, "warning");

    liveSample = () => store.sample();
    installFooter(ctx.ui, {
      rows,
      rowGap,
      sample: () => store.sample(),
      rendered: () => store.rendered(),
      dispose: release,
      receiveRepaint: (repaint) => {
        requestRepaint = repaint;
      },
      attachFooterData,
    });
  });
}
