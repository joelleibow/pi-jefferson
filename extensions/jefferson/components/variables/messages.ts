/**
 * The message-count names: the session's total, its three role counts, and the tool calls its
 * assistant messages asked for. Each writes its count as a whole number, as pi's report does, in
 * pi's Messages order (statusline, "The message counts are variables"; design D4, D9).
 */
import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";

export const messagesVariables: Readonly<Record<string, InternalVariable>> = {
  totalMessages: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.total}`,
    number: ({ messageCounts: counts }) => counts?.total,
    changedAt: readings => readings.instants.totalMessages,
    group: HEADINGS.messages,
    meaning: "every message in the session",
  },
  userMessages: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.user}`,
    number: ({ messageCounts: counts }) => counts?.user,
    changedAt: readings => readings.instants.userMessages,
    group: HEADINGS.messages,
    meaning: "the messages you sent",
  },
  assistantMessages: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.assistant}`,
    number: ({ messageCounts: counts }) => counts?.assistant,
    changedAt: readings => readings.instants.assistantMessages,
    group: HEADINGS.messages,
    meaning: "the messages the assistant sent",
  },
  toolCalls: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.toolCalls}`,
    number: ({ messageCounts: counts }) => counts?.toolCalls,
    changedAt: readings => readings.instants.toolCalls,
    group: HEADINGS.messages,
    meaning: "the tool calls the assistant asked for",
  },
  toolResults: {
    text: ({ messageCounts: counts }) => counts === undefined ? undefined : `${counts.toolResults}`,
    number: ({ messageCounts: counts }) => counts?.toolResults,
    changedAt: readings => readings.instants.toolResults,
    group: HEADINGS.messages,
    meaning: "the tool results that came back",
  },
};
