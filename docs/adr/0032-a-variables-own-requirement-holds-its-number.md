# 32. A variable's own requirement holds its name and its number

Date: 2026-12-02
Status: Accepted. Retires the statusline requirement "One table lists the variables and which carry a number" as the one home of a variable's name and of whether it carries a number, and replaces it with "A variable's own requirement says whether it carries a number". The ruling is Michael's of 2026-12-01, in the `session-report-variables` change's `michael-ruling-variable-table.md`, and the decision recorded here is that change's `design.md` (D11). Joel's ruling R4, in that change's `owner-rulings.md`, named the variables the change adds; this record decides only where the spec states a name and its number.

## Context

Jefferson's shared set grew one change at a time, and the spec held one table of every name beside whether that name carries a number. Its own requirement said the table was the one home of both facts, which holds while a set is small.

It stopped holding at the size the set reached. openspec caps a requirement's text at 500 characters, its reader counts every table row toward the cap, and the living table measured 495 characters against it before this change added a name to it. The cap, the three places the validator applies it and what each competing shape measured are in `michael-ruling-variable-table.md`. This record keeps the decision, and the reason it holds as the set grows.

The cap is not the interesting part on its own. A single list is a second home for two facts each variable already states. The requirement that gives a variable to the set names it, and that requirement also says whether the variable carries a number. So the list was edited by every change that added a variable, and it was also the one thing in the spec that could grow past what a requirement may hold.

## Decision

- **A variable's name, and whether it carries a number, are stated once: in the requirement that gives that variable to the shared set.** No list and no other requirement restates them, and a variable whose requirement gives it no number carries none.
- **The retired table's requirement becomes the layout rule.** It states that each name is given by one requirement, that this is the one home of its number, and the default above; so a reader who goes looking for the list is told where a name lives rather than handed a second copy of it.
- **The requirements that cited the list cite the variable's own requirement.** The bare-names requirement points there for a retired spelling, and the number-modifier requirement points there for what it may format.
- **Nothing a user sees moves.** `/jefferson`, the number a bar draws, the number modifiers and every existing name behave as they did. This record decides where the spec says a thing, not what the extension does.

## Alternatives weighed and not taken

- **A table per datum group.** Each table fits under the cap, and each was refused because every name would then be written twice — in the requirement that gives it and in its group's table — and the citing sentences would need a list of groups that grows with every group added.
- **Two requirements, one for the names that carry a number and one for the rest.** The numeric half is the longer one and the one every new figure joins, so the pair buys a change or two before the same cap is reached, at the price of a second home for one fact.
- **A row per name.** The reader counts rows, so this is the longest shape of all.
- **Keeping the table out of the count with a code fence or a deeper heading.** It gets around the measure instead of meeting it, which is the same kind of answer as accepting the warning.
- **A docs page, or a section outside the requirements.** A delta carries only added, modified, removed and renamed requirements, so no later change could add a name to such a page, and a docs page is not normative.

## Consequences

- A change that adds a variable states its name where it already has to write the variable, and reopens no other requirement.
- Nothing central grows: no list is left that could outgrow the cap, so a strict validation run cannot start failing on a count.
- A reader looking for the whole set finds no one table. The requirement for the instrument whose figures a variable shows is where its name is, and the layout rule says so.
- The names this change adds arrive in 0.22.0, a minor release. An older Jefferson refuses a document that names one and renders the default row, and no existing name changes meaning.
- Reversing this means writing the whole set into one requirement again, which cannot hold it at this size.
