# 31. What a turn figure counts

Date: 2026-12-01
Status: Accepted. The rulings are Joel's of 2026-12-01, in the `turn-token-variables` change's `owner-rulings.md` (R1–R5), and the decision recorded here is that change's `design.md` (D10).

## Context

A turn is pi's turn: one assistant response and the tool calls it makes. One prompt usually runs many turns (R2). Joel asked for a `turn` version of each of the session's five token totals (R1). What such a figure counts was not settled by the ask, and the two ways of counting it differ by a factor of fifty on a turn that starts a subagent fleet.

The session totals count everything the session has billed: every response so far, the usage a tool result carries, the usage records pi writes for a cache warm, and a compaction's and a branch summary's. A turn figure counted that way is no turn's figure at all — it is the session's figure again, under a second name.

The counts a turn figure reads are the ones the model's response carries. taiknr rewrites the outgoing request and never writes usage, so no figure here reads a number a provider adjusted (R3).

Two shapes were on the table. **A** is the main model's one response: final when the response arrives. **B** is that response plus what its tool calls report: complete only once every tool in the turn has finished, and it keeps growing while they run. Joel chose A:

> "A"

## Decision

- **A turn figure counts the main model's one response, and nothing the turn's tools report.** Its four counts are the `input`, `output`, `cacheRead` and `cacheWrite` usage that response carries, and its total is those four added, never a provider's own `totalTokens`.
- **A turn figure is held, never blanked.** It shows the latest response the session holds, on whatever branch it was made, and keeps showing that response until a later one replaces it. Before the session's first response the figure is unknown, and a latest response carrying no usage reads unknown too rather than falling back to an earlier one.
- **A turn figure is not a session total, and the two are meant to disagree.** The session totals keep counting every response and every usage-bearing record, so a turn that starts subagents moves the session total by millions while the turn figure stays near the main model's count. No split of a turn's figure by model or by tool is offered beside it (R1, R5).

## Alternatives weighed and not taken

- **B, the response plus what its tool calls report.** It would keep rising while tools run, so it is not final when the response arrives; and a fleet running in the background lands its tokens on whichever later turn waits for it, which bills one turn's spending to another.
- **Clearing the figure when a turn starts.** One prompt runs many turns, so a figure that cleared at every turn's start would blank, or flicker, mid-prompt, and there is nothing to show between a turn's start and its response.
- **A provider's `usage.totalTokens` as the turn total.** Providers fill that field differently: Google and OpenAI Responses pass their own number, and Bedrock's excludes the cache counts, so the total would not equal the four counts printed beside it.
- **A turn cost, or a turn figure split by model or by tool.** Joel asked for five counts, one per session total (R1). A cost is a figure nobody asked for, and a split multiplies the surface for a question no one has needed answered.

## Consequences

- In a session where nothing has billed usage yet, a turn that calls no tool leaves the turn figure and the session totals reading the same number. Once anything else bills usage — an earlier response, a tool result, a cache warm, a compaction, a branch summary — the session's figure is the larger one.
- On a turn that starts a subagent fleet the two diverge by design, and the turn figure reads small beside a session total that has just grown by millions. The alternative showed a number that moved while its turn was still running.
- While the next response is still arriving, the figure shows the previous one. A reader may take it for the turn in progress, which is the cost of not blanking.
- A response that reports zeros is a turn: it replaces the figure with four zeros, because a completed response is what a turn figure counts, not a response that succeeded.
- The five names arrive in 0.21.0, a minor release. An older Jefferson refuses a document that names one, and no session total changes.
- Reversing this means counting what a turn's tools report into its figure again, with a record that says why a figure is no longer final when the response arrives.
