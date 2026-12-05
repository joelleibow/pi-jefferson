# 33. The text report retires

Date: 2026-12-03
Status: Accepted. Retires "A flag's Shows line stays the variable's own text", whose layout scenario described the printed table, and replaces the report that "A command lists every variable and what it shows" described. The ruling is Joel's of 2026-12-03, R1 in the `reference-overlay` change's `owner-rulings.md`, and the decision recorded here is that change's `design.md` (D14).

## Context

`/jefferson` printed a two-column text report into the transcript: one table for Jefferson's variables and one for each extension that provided variables, each headed by its source and listing a name beside the text it showed. It was written for a transcript, so it scrolled away as the session went on, and reading a value again meant running the command again.

Where the report could be reached decided its future. Jefferson installs no footer outside pi's terminal mode, so the command has no store to read there: in RPC it already answered only that no footer was installed, and JSON and print drop that answer. No mode reached the report except the terminal.

Joel ruled that the reference becomes an overlay drawn over the transcript and read in place (R1). `AGENTS.md` requires a retired rule to be said in an ADR rather than dropped from a spec and left for the next reader to guess at, which is this record's job.

## Decision

- **`/jefferson` prints no report.** In pi's terminal mode it opens the reference overlay; every other mode answers as it did before, and none draws a report.
- **The overlay replaces the report's shape rather than extending it.** The printed table's two columns are retired: the reference draws one table per source with four columns, gathered under group headings, inside a frame and a header (R6).
- **Nothing keeps the report alive for a mode.** Because no mode reached it but the terminal, no branch, no option and no second command preserves it: the report's module, `extensions/jefferson/variables-report.ts`, and its tests are deleted.
- **What the report told a user, the reference states in place.** A variable's name, the text it shows now and whether it carries a number are drawn per line, and the reference adds a variable's meaning and its forms. It reads all of that from the registration and the variable itself, never from documentation.

## Alternatives weighed and not taken

- **Keeping the report for RPC.** Its stated premise was that RPC showed a report. It does not, because no store is installed outside terminal mode, so keeping the report would keep code no mode reaches.
- **Printing the report after the overlay closes, or from a second command.** Two homes for one reference, and the transcript's copy would hold values that were already stale when it landed.
- **Keeping the report's two columns inside the overlay.** They were decided for a printed table. R6 fixes four columns for the overlay, one of which is a variable's meaning, which the report never carried.

## Consequences

- A reader sees live values over the transcript, and the transcript holds nothing of the reference once the overlay closes.
- A release that ships this one no longer has a printed reference, and nothing in it can be restored by configuration. A revert restores the report whole, because no configuration key, published path or stored state changed.
- [Instruments](../instruments.md) is where a user reads the variables a format may name, and the reference's `Meaning` column is where their meanings are drawn, so no page states a meaning a second time.
