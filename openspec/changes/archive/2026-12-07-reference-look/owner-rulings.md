# Owner rulings: reference-look

Joel's words, quoted and dated. These bind and are newer than any other artifact. This change is the fourth part of the reference overlay release, on top of the three merged parts (`reference-overlay`, `reference-instruments-and-rows`, `reference-modifiers`, all on branch `reference-overlay` at 7e505a9, PR #33, not merged). Their owner rulings bind where this change does not replace them.

## R1. The overlay is cramped, flat and does not explain itself

2026-12-05, Joel's first look at `/jefferson` on the merged branch:

- "It looks decent. It's rather squeezed in though. It needs room to breath, if you will. Look how tight the text below the logo is? that's way too squished in there. Notice that every row is squished into that list and the sections aren't discernable at all?"
- "You extracted some colors and things and had sort of a pallette defined when we were creating that logo. Where did that go? There's no colors that bring an element of whimsical fun to it like a space dragon holding a star does."
- "Oh, and the variable names are wrapping in places. They should never wrap." Then: "Let the descriptions wrap before the names wrap."
- On the extension tabs: "I couldn't even see that there's other variables available via that header thing. That's completely unrecognizable with it all just squeezed in there. Remember that we choose the overlay to get away from the ugliness of just dumping text into the notice area of the chat. Let's not just dump text into the overlay and drip some functionality into it. Make it look cool. There's a silly, fun vibe going on in that this thing is even named jefferson, feel that and carry it into this."
- On Rows: "This didn't even make sense to me when I first saw it because I just felt like I was looking at a bunch of meaningless text. There's nothing that immediately causes the thought 'this is explaining what my current footer consists of'. That can be done without just saying that, you know?"

Janet's account of the palette, recorded: the painting's colours were sampled in the dragon lab and shown as swatches on 2026-12-03, but part 1's rulings captured only the gradient frame (R2) and the wordmark (R3), so every design used pi's theme tokens for the rest.

## R2. The mock is the look

2026-12-05. Joel: "Mock it up for us, let's make it fun and useful." Janet built `/jeffmock` (copied here as `handoff/jefferson-mock.ts.txt`: a static mock with snapshot values). Joel: "This is so so good!!! ... That rows section is almost tear jerking. ... That thing is beautiful, ma'am. Well done!!!" Then: "lets get this added and get this feature closed out".

Decided: the real `/jefferson` overlay takes the mock's look, as a binding visual reference:

1. **Room to breathe.** A blank band above the wordmark; under it a tagline with a sand ✦, "a cosmic star dragon's guide to your footer"; blank rows between the tagline, the section menu, the source tabs and the table.
2. **Sections as pills.** Each section a pill with its key letter; the open one filled in its own colour (variables pink, instruments magenta, rows purple, modifiers sea blue), the others on a dark pill with the key letter in sand.
3. **Sources as tabs.** `◆` for the open source and `◇` for the others, over an underline: sand under the open one, faint under the rest, with "tab ⇥ for more".
4. **Groups that stand apart.** A blank line before each group; its heading "✦ Title" in the group's painting colour, with a rule that fades out across the row. Group colours: Model sun `#ff7a3d`, Context sea `#3aa7ff`, Messages teal `#2dd4bf`, Tokens this session sand `#ffb100`, Tokens last turn gold `#ffd36b`, Cost pink `#fd3064`, Workspace magenta `#f41cb0`, Status purple `#a41eff`. Modifiers' groups take colours the same way (String sun, Text attributes sea, Number sand, Colours magenta, Visuals purple).
5. **The palette on every row.** Names bright (`#f4efff`), values sand (`#ffcf5c`), numbers teal (`#5fc4b8`), meanings lavender (`#a39cbd`), quieter text dim (`#5f5878`).
6. **Names never clip; meanings wrap.** The name column takes its longest name; a meaning wraps onto extra lines under its own column.
7. **The star is the cursor.** The highlighted row is marked `✦` with a plum band (`#2b1f42`).
8. **Rows shows the footer.** The footer as it renders, row by row, in a frame labelled `row 1`…`row N`, under the caption "this is your footer, just as it sits under the editor"; the highlight walks across the instruments in the picture (the picked one underlined on the band); a `✦` pointer drops to a card in that instrument's colour giving its name, where it comes from, its row and side, and its format; "read from <file>" under it, with the file's state when it was rejected or absent.
9. **Keys as badges.** Key hints as sand key badges on a dark pill; copying shows a toast "✦ copied <name>".
10. The frame keeps its gradient (part 1's R2) and the wordmark stays the approved art (part 1's R3).

The mock's values, helpers and structure are illustration only. Everything stays live, as the three parts built it.

## R3. One release

2026-12-03 (part 1's R17): "Merge them from 3 to 2 to 1 so the complete change lands as only a single release." This change is branch `reference-look`, off `reference-overlay` at 7e505a9, and merges back into `reference-overlay` before the one pull request (#33) merges. Joel's single live check covers all four parts. Review loops stop at the first clean round, capped at 10 (part 2's R7).

## R4. A light terminal and the instruments page's label

2026-12-05. Michael's orientation (§5) asked two questions, each with his pick: Q1, on a light terminal background, B, the text on each row takes the theme's own text colours while the frame, wordmark, section pills, group headings and star keep the painting's colours, and a dark terminal shows exactly the mock; Q2, the Instruments page, B, the mock's columns plus each instrument's default label, which is the first column to give way on a narrow screen. Janet put both picks to Joel together. Joel: "yes"

Decided: Q1 B and Q2 B.

## R5. Joel's live check

2026-12-07. Joel ran `/jefferson` live on the combined branch (parts 1 to 4) and said: "This thing is beautiful as it is. Works wonderfully!!!! Ship it."

Decided: the release ships as built. The tagline's ✦ stays sand, as R2 says ("beautiful as it is"). This closes the live checks of all four changes: part 1 task 7.3, part 2 task 11.1, part 3 task 6.1 and part 4 task 4.2.
