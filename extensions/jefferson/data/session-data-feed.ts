/** What keeps the session data current: the seed, the readers of the host's session, and its pushes. */
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

import { compactionLimitOf } from "./compaction-limit.ts";
import { createSessionDataStore, type Reading, type SessionDataStore } from "./session-data-store.ts";

/**
 * The footer-only host data this feed needs, as a shape rather than pi's type: the branch, its
 * announcement and the statuses. The footer's factory is the one edge that names the host's type.
 */
export interface FooterDatumSource {
  getGitBranch(): string | null;
  onBranchChange(listener: () => void): () => void;
  getExtensionStatuses(): ReadonlyMap<string, string>;
}

/** The home directory pi's own footer reads, from the process pi runs in; unknown when there is none. */
function homeDirectory(readHome: () => string): Reading {
  try {
    return readHome() || undefined;
  } catch {
    // A failed password-database lookup must not stop the install; the path stays absolute.
    return undefined;
  }
}

/**
 * Create this install's store from the host's context, subscribe to the events that move it, and
 * hand back the store, the one release that undoes both, the attachment the footer's own data enters
 * through, and the one call that opens the notice subscriptions when a late bind names them.
 */
export function feedSessionData(
  pi: ExtensionAPI,
  ctx: ExtensionContext,
  requestRender: () => void,
  readHome: () => string,
  now: () => number,
  schedule: (callback: () => void, delayMs: number) => () => void,
  namesNotice: boolean,
): {
  store: SessionDataStore;
  release: () => void;
  attachFooterData: (footerData: FooterDatumSource) => void;
  openNotice: () => void;
} {
  // The one cache-read rate reader: pi's own fallback for a model the registry does not know, and the
  // one division by a million, done here and nowhere else. The closure is lazy, so the registry is
  // touched only when a scan prices a miss that read no cache (design D3).
  const cacheReadRate = (provider: string, model: string): number =>
    (ctx.modelRegistry.find(provider, model)?.cost.cacheRead ?? 0) / 1_000_000;

  // Seeded from the context because the host reports no selection when it restores a session.
  const store = createSessionDataStore({
    seed: {
      provider: ctx.model?.provider,
      model: ctx.model?.id,
      thinkingLevel: ctx.thinkingLevel,
      cwd: ctx.cwd,
      home: homeDirectory(readHome),
      sessionName: ctx.sessionManager.getSessionName(),
    },
    requestRender,
    readUsage: () => ({
      contextUsage: ctx.getContextUsage(),
      sessionId: ctx.sessionManager.getSessionId(),
      leafId: ctx.sessionManager.getLeafId(),
    }),
    readEntries: () => ctx.sessionManager.getEntries(),
    readBranch: () => ctx.sessionManager.getBranch(),
    // pi's own resolution, reached through the one narrow catch in `compaction-limit.ts`, and the
    // settings read every sample through pi's live merged view (design C4, CR-3).
    readCompactionSettings: () => pi.getSettings().compaction,
    compactionLimitOf,
    now,
    schedule,
    cacheReadRate,
  });

  // Pushes are unwrapped here, so the store names no host event.
  const releaseModel = pi.on("model_select", (event) =>
    store.modelSelected(event.model.provider, event.model.id),
  );
  const releaseThinking = pi.on("thinking_level_select", (event) =>
    store.thinkingLevelSelected(event.level),
  );
  const releaseTurn = pi.on("turn_end", () => store.turnEnded());
  const releaseName = pi.on("session_info_changed", (event) => store.sessionNamed(event.name));

  let released = false;

  // The notice subscriptions exist only while a placed instrument's formats can name `$notice`: the
  // read's answer opens them at creation, and a late bind opens them through `openNotice`. Opening
  // twice subscribes once, and each set joins the feed's one release (design D10).
  const noticeSubscriptions: Array<() => void> = [];
  let noticeOpen = false;
  const openNotice = (): void => {
    if (released || noticeOpen) return;
    noticeOpen = true;
    noticeSubscriptions.push(
      pi.on("message_end", (event) => store.messageEnded(event.message)),
      pi.on("session_compact", (event) => store.compactionEnded(event.compactionEntry.usage)),
      pi.on("session_tree", (event) => store.branchSummarised(event.summaryEntry?.usage)),
    );
  };
  if (namesNotice) openNotice();

  let releaseBranch: (() => void) | undefined;

  // The branch and the statuses exist only inside the footer's construction, so the footer's
  // factory hands them here. A second attachment replaces the first's subscription; an
  // attachment after the release takes none, and a listener the host fires after it is ignored.
  const attachFooterData = (footerData: FooterDatumSource): void => {
    if (released) return;
    releaseBranch?.();
    store.readStatusesFrom(() => footerData.getExtensionStatuses());
    store.branchChanged(footerData.getGitBranch());
    releaseBranch = footerData.onBranchChange(() => {
      if (released) return;
      store.branchChanged(footerData.getGitBranch());
    });
  };

  // The single teardown: every subscription and the store, released together. Two callers
  // reach it — the host's `dispose()` and the next session's `releasePrevious()`.
  const release = (): void => {
    if (released) return;
    released = true;
    releaseBranch?.();
    releaseBranch = undefined;
    releaseModel();
    releaseThinking();
    releaseTurn();
    releaseName();
    for (const releaseNotice of noticeSubscriptions) releaseNotice();
    store.dispose();
  };
  return { store, release, attachFooterData, openNotice };
}
