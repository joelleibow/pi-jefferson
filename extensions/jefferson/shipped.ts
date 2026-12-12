/**
 * Jefferson's own registration payload: the shared variable set assembled from the datum files, and
 * the instruments it registers as its own. Adding an instrument adds its file and its entry in
 * `SHIPPED`, so no static lookup sits beside the registry (design 9, 14; T13).
 */
import { blank } from "./components/instruments/blank.ts";
import { branch } from "./components/instruments/branch.ts";
import { context } from "./components/instruments/context.ts";
import { cost } from "./components/instruments/cost.ts";
import type { InstrumentDeclaration } from "./components/instruments/instrument.ts";
import { model } from "./components/instruments/model.ts";
import { notice } from "./components/instruments/notice.ts";
import { path } from "./components/instruments/path.ts";
import { session } from "./components/instruments/session.ts";
import { spacer } from "./components/instruments/spacer.ts";
import { status } from "./components/instruments/status.ts";
import { thinking } from "./components/instruments/thinking.ts";
import { tokens } from "./components/instruments/tokens.ts";
import { branchVariables } from "./components/variables/branch.ts";
import { compactionVariables } from "./components/variables/compaction.ts";
import { contextVariables } from "./components/variables/context.ts";
import { costVariables } from "./components/variables/cost.ts";
import { messagesVariables } from "./components/variables/messages.ts";
import { modelVariables } from "./components/variables/model.ts";
import { noticeVariables } from "./components/variables/notice.ts";
import { pathVariables } from "./components/variables/path.ts";
import { rebillingVariables } from "./components/variables/rebilling.ts";
import { sessionVariables } from "./components/variables/session.ts";
import { statusVariables } from "./components/variables/status.ts";
import { thinkingVariables } from "./components/variables/thinking.ts";
import { tokensVariables } from "./components/variables/tokens.ts";
import type { InternalVariable } from "./components/variables/variable.ts";

/**
 * The names Jefferson's own format may write, by bare name: the one set every instrument resolves
 * through, assembled from the datum files (design D2, D9).
 */
const variables: Readonly<Record<string, InternalVariable>> = {
  ...modelVariables,
  ...thinkingVariables,
  ...contextVariables,
  ...compactionVariables,
  ...messagesVariables,
  ...tokensVariables,
  ...costVariables,
  ...rebillingVariables,
  ...sessionVariables,
  ...pathVariables,
  ...branchVariables,
  ...statusVariables,
  ...noticeVariables,
};

/** Every instrument Jefferson registers as its own, in the order its payload carries them. */
const instruments: readonly InstrumentDeclaration[] =
  [blank, spacer, model, thinking, path, context, tokens, cost, branch, session, status, notice];

/**
 * Jefferson's registration payload: its shared set beside its declarations, posted on
 * `jefferson:registration` as a provider posts its own, so a name is answered in one place (D9).
 */
export const SHIPPED: {
  extension: "jefferson";
  variables: Readonly<Record<string, InternalVariable>>;
  instruments: readonly InstrumentDeclaration[];
} = { extension: "jefferson", variables, instruments };

/** The declaration an entry renders when no registered name answers it. */
export const FALLBACK: InstrumentDeclaration = blank;
