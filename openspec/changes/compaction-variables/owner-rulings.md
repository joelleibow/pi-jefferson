# Owner rulings: compaction-variables

Joel's words, quoted and dated. These bind and are newer than any other artifact. The rulings come from the conversation that began on 2026-12-10 with a question about compaction data and continued on 2026-12-11 after the `format-arithmetic` change passed Joel's live check.

## R1. The question: compaction data pi offers

2026-12-10. Joel: "I think I found some data that might be available for adding to Jefferson. Is there anything regarding compaction limits, etc? Those might just be from settings, maybe?"

Decided: this change offers the compaction data pi gives an extension, as Jefferson variables.

## R2. The motivating case: a context reading against the compaction limit

2026-12-10. Joel: "I stumbled on it because I'm trying out using super low compaction limits so summaries become more precise and covering less decisions, etc. My context bar is currently showing the `$contextWindow` and it'd be great to be able to use the compaction linit instead."

Decided: a user can show context use against the point where automatic compaction starts, wherever they now use the context window.

## R3. Jefferson only

2026-12-10. Joel: "No. It's not going to span 2 extensions."

Decided: the change lives entirely in Jefferson. No other extension, taiknr included, changes.

## R4. Every user is the audience

2026-12-10. Joel: "Stop w/ 'your instrument'. I'm one of many consumers of this extension. Don't just think about it as 'Joel's'."

Decided: the variables are designed for everyone who uses Jefferson, never around Joel's own configuration.

## R5. Numbers, not pre-calculated percentages

2026-12-10, while opening `format-arithmetic`. Joel: "It allows us to not have to worry about providing pre calculated percentages. There's more value than just that. It gives folks some liberty to get values they want displayed besides just the metrics themselves."

Decided: Jefferson publishes the compaction numbers themselves. A percentage measured against the compaction limit is a user's `$calc(...)`, for example `$calc(contextTokens / compactionLimit * 100)`, so no pre-calculated compaction percentage is published.

## R6. One branch, one release, and Joel is not needed for the decisions

2026-12-11. Joel: "that's a beautiful thing you've done the. want to roll that into the compaction numbers? if so then let's do it! i don't think you'll need me for that", then "No merge. no release. Build on that branch. let's roll compaction numbers and calc into a single release".

Decided: this change builds on branch `format-arithmetic`, after that change is archived there, and rides PR #34. `$calc(...)` and the compaction variables ship together in one release; nothing merges and nothing releases from this work until Joel says so. Joel handed the exploration's decisions to the conductor and Michael: they settle what evidence and these rulings settle, and bring Joel only what is genuinely his.
