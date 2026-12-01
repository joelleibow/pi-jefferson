# Owner rulings: turn-token-variables

Joel's words, quoted and dated. These bind and are newer than any other artifact. Each ruling came from the conversation on 2026-12-01 that opened this change, right after `number-modifiers` shipped as 0.19.0.

## R1. Five turn versions of the session token totals

2026-12-01. Joel, listing today's variables: "Okay. These are all session totals, not most recent turn. `$inputTokens` 22.2k, `$outputTokens` 89.3k, `$cacheReadTokens` 30M, `$cacheWriteTokens` 1.8M, `$totalTokens` 32M. All of those could have a `turn` version though. `$turnInputTokens`, `$turnOutputTokens`, `$turnCacheReadTokens`, `$turnCacheWriteTokens`, `$turnTotalTokens`."

Decided: Jefferson ships those five variables under exactly those names, one per session total, each counting the same thing its session total counts, for the current turn only. The session totals stay as they are.

## R2. A turn is pi's turn

2026-12-01. Janet asked whether a turn is one model response (pi's meaning, and the meaning of taiknr's "held back this turn") or everything since Joel's last prompt. Joel: "Turn means turn in the pi sense."

Decided: a turn is pi's turn: one assistant response and the tool calls it makes. One prompt usually runs many turns, and each turn's variables show that turn alone.

## R3. Read the counts once the model has responded

2026-12-01. Joel: "Is taiknr impacting the accuracy of those as `pi` provides them? My hunch is it isn't so long as we don't read them until we have a response from the model." Janet verified the hunch: the counts arrive on the model's response, taiknr changes only the outgoing request and never writes the usage, and taiknr's own side calls are recorded apart from pi's usage.

Decided: the turn variables read the usage the model's response carries. No provider changes. (Janet's "as the session totals do" was false: the session totals also count the usage tools report, such as subagents. R5 settles what a turn counts.)

## R5. A turn counts the main model only

2026-12-01. Orientation found the session totals also count usage a tool reports (subagents' own models), so a turn figure could be A, the main model's response only (final when the response arrives; pairs with taiknr's "held back this turn"; a council turn shows about 60k while `$totalTokens` jumps about 3M), or B, the main model plus what its tools report (grows as subagents finish; a background fleet's tokens land on the later turn that waits for them). Joel: "A".

Decided: each turn variable counts the usage of the turn's one assistant response alone, never usage a tool reports. The session totals keep counting both.

## R4. Start the change

2026-12-01. Joel: "I think we have enough to /skill:conductor-janet this through, don't we?" and, after R2, nothing further was open.
