# Owner rulings: session-report-variables

Joel's words, quoted and dated. These bind and are newer than any other artifact. Each ruling came from the conversation on 2026-12-01 that opened this change, after `turn-token-variables` shipped as 0.21.0.

## R1. The numbers pi's `/session` report shows that Jefferson lacks

2026-12-01. Joel, showing a screenshot of pi 1.7.0's `/session` report (sections Messages, Tokens, Cache Warming, Cost): "Do we have all of these numbers available in jefferson?"

Janet's answer listed what Jefferson lacks: the message counts (Total, User, Assistant, Tools calls and results), pi's token Input, Uncached and cached percentage, Cost's "Cache Re-billed" (dollars, tokens, misses), the session File and ID, and Cache Warming's mode and status.

## R2. Not File, ID or Cache Warming

2026-12-01. Joel: "Okay. File, ID I don't care about. I recall us talking about the cache warming thing at one point so that's understood. We'll forget about these."

Decided: no variable for the session file, the session ID, or cache warming.

## R3. Add the rest as variables for instruments

2026-12-01. Joel: "What is the effort to add these variables for usage in instruments?" Then, after the effort estimate and a check that taiknr publishes none of them: "Got it. Let's /skill:conductor-janet that up. Should be easy enough."

Decided: Jefferson adds variables an instrument's format can name for the remaining `/session` numbers: the message counts, pi's Input, Uncached and cached percentage, and Cache Re-billed (dollars, tokens and misses).

## R4. The eleven names, and `$promptTokens` for pi's Input

2026-12-01. Michael's orientation (§4) proposed eleven names: `$totalMessages`, `$userMessages`, `$assistantMessages`, `$toolCalls`, `$toolResults`, `$promptTokens`, `$uncachedTokens`, `$cachedPercent`, `$rebilledCost`, `$rebilledTokens`, `$cacheMisses`. Option A gave pi's "Input" the new name `$promptTokens` and kept `$inputTokens`'s meaning; option B renamed `$inputTokens`.

Joel: "Every other one of these is perfectly named." On the Input choice: "Once that overlay comes to exist and we can see these visually laid out then there's no excuse. `/jefferson` and check the reference. `$promptTokens` and carry on."

Decided: the eleven names as proposed, and option A. `$inputTokens` keeps its meaning.

Joel asked: "`$cachedPercent` will be a formattable number?" Answered from the settled design: yes. Its number is unrounded on the 0–100 scale (number-modifiers R1, R8), so number modifiers and `$bar(cachedPercent)` read it as they read `$contextPercent`.

## R5. The live check passes as watched

2026-12-03. Joel ran the live check in `/tmp/srv-live.bZI5` and wrote "tests beautifully!!!". The run had no cache miss, so the re-billed figures read zero, and the model-switch notice and the aborted reply were not watched. Asked whether to run those steps first, Joel answered: "No. You can tick that box. Pipes are clean".

Decided: task 5.2 is ticked, and the change goes on to the archive and the merge.
