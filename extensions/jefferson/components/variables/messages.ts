/**
 * The message-count names: the session's total, its three role counts, and the tool calls its
 * assistant messages asked for. Each writes its count as a whole number, as pi's report does, in
 * pi's Messages order (statusline, "The message counts are variables"; design D4, D9).
 */
import type { InternalVariable } from "./variable.ts";

export const messagesVariables: Readonly<Record<string, InternalVariable>> = {
  totalMessages: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.total}`,
    number: ({ messageCounts: counts }) => counts?.total,
    changedAt: readings => readings.instants.totalMessages,
  },
  userMessages: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.user}`,
    number: ({ messageCounts: counts }) => counts?.user,
    changedAt: readings => readings.instants.userMessages,
  },
  assistantMessages: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.assistant}`,
    number: ({ messageCounts: counts }) => counts?.assistant,
    changedAt: readings => readings.instants.assistantMessages,
  },
  toolCalls: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.toolCalls}`,
    number: ({ messageCounts: counts }) => counts?.toolCalls,
    changedAt: readings => readings.instants.toolCalls,
  },
  toolResults: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.toolResults}`,
    number: ({ messageCounts: counts }) => counts?.toolResults,
    changedAt: readings => readings.instants.toolResults,
  },
};
