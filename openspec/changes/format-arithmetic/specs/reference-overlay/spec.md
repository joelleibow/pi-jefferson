# Spec Delta

## REMOVED Requirements

### Requirement: Modifiers is one page with five group headings
**Reason**: R7 adds `Calculations` as a sixth group in Modifiers, and R8 places it after `Number`.
**Migration**: Replaced by "Modifiers is one page with six group headings".

## MODIFIED Requirements

### Requirement: Jefferson and Modifiers groups take their painting colours

Jefferson's eight groups MUST take sun (Model), sea (Context), teal (Messages), sand (Tokens, this
session), gold (Tokens, last turn), pink (Cost), magenta (Workspace) and purple (Status), applied
only to Jefferson's tab. Modifiers' six groups MUST take sun (String), sea (Text attributes), sand
(Number), teal (Calculations), magenta (Colours) and purple (Visuals). Source:
`archive/2026-12-07-reference-look/owner-rulings.md` R2 item 4; `owner-rulings.md` R7, R8.

#### Scenario: Variables group colours

- **WHEN** Variables draws Jefferson's tab on a truecolor theme
- **THEN** each of the eight headings draws in its assigned painting colour (R2 item 4 of
  `archive/2026-12-07-reference-look/owner-rulings.md`), and no extension group borrows Jefferson's
  colour by title match

#### Scenario: Modifiers group colours

- **WHEN** Modifiers draws on a truecolor theme
- **THEN** `String`, `Text attributes`, `Number`, `Calculations`, `Colours` and `Visuals` draw in
  sun, sea, sand, teal, magenta and purple (`owner-rulings.md` R7, R8) respectively

### Requirement: Modifiers copies each line ready to paste in a format

Each modifier and colour line MUST copy as `|<name>`, each visual line as `$bar(contextPercent)` or
`$timed(notice, 8)`, and the calculation line as its written `$calc(...)` text, ready to paste
regardless of which columns show, while the written column clips with `…` when short. Source:
`archive/2026-12-07-reference-look/owner-rulings.md` R2 items 4 and 9; `owner-rulings.md` R7.

#### Scenario: Copying a modifier

- **WHEN** the highlight is on `group` in Modifiers and the user presses `enter`
- **THEN** `|group` reaches the clipboard and the confirmation reads `✦ copied |group`

#### Scenario: Copying a theme colour

- **WHEN** the highlight is on `accent` under `Colours` and the user presses `c`
- **THEN** `|accent` reaches the clipboard and the confirmation reads `✦ copied |accent`

#### Scenario: Copying each visual

- **WHEN** the user presses `enter` on the bar line and then `c` on the timed line
- **THEN** `$bar(contextPercent)` and `$timed(notice, 8)` reach the clipboard in turn

#### Scenario: Copying when the written column clips

- **WHEN** the overlay renders at the width this change's design names where the written column
  clips, and the user presses `c` on the highlighted bar line
- **THEN** `$bar(contextPercent)` reaches the clipboard whole, while the written column draws it
  clipped with `…`

#### Scenario: Copying the calculation example

- **WHEN** the highlight is on the `Calculations` line in Modifiers and the user presses `enter` or
  `c`
- **THEN** its written `$calc(...)` text reaches the clipboard whole and the confirmation reads
  `✦ copied ` followed by that written text

### Requirement: Modifiers draws without a live sample

When the store holds no live sample, Modifiers MUST read no example, leave live examples empty, and
name only the example variables without unmodified values. Its six groups, copy texts, theme colour
names, timed description and meanings MUST draw as with a live sample. Source: `owner-rulings.md` R7;
`reference-overlay/spec.md`, "Modifiers is one page with six group headings".

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no live sample
- **THEN** Modifiers reads no example, leaves modifier and bar examples empty, names only the
  example variables without unmodified values, and draws its six groups, copy texts, theme colour
  names, timed description and meanings as with a live sample

## ADDED Requirements

### Requirement: Modifiers is one page with six group headings

Modifiers MUST be one page with no tabs (`tab` and `shift+tab` do nothing) and six group headings
in order: `String`, `Text attributes`, `Number`, `Calculations`, `Colours` and `Visuals`. Inside its
body, it MUST name once each modifier and colour group's Jefferson variable and unmodified live
text, or only the variables with no sample. Source: `owner-rulings.md` R7, R8.

#### Scenario: Six groups in order

- **WHEN** the user presses `m`
- **THEN** Modifiers draws one table with heading lines `String`, `Text attributes`, `Number`,
  `Calculations`, `Colours` and `Visuals` in that order, with the first selectable line highlighted

#### Scenario: The tab keys in Modifiers

- **WHEN** Modifiers is in view and the user presses `tab`, and then `shift+tab`
- **THEN** nothing changes, because Modifiers is one page

#### Scenario: Headings are skipped

- **WHEN** the highlight moves past the last line under `String` under "Arrows or j and k move the
  highlight"
- **THEN** the heading line `Text attributes` and its spacer sit between them and are skipped, and
  `String`, `Number`, `Calculations`, `Colours` and `Visuals` are skipped the same way

#### Scenario: Statement names the example variables

- **WHEN** the session holds live data and Modifiers draws
- **THEN** Modifiers names once inside its body the Jefferson variable each modifier and colour
  group reads and its unmodified live text

### Requirement: Calculations shows one live example

`Calculations` MUST show one valid `$calc(...)` example whose `looks like` column draws the live
sample's calculated value through the format language and whose written form does not widen
Modifiers' `write` column beyond existing lines. With no live sample or an unknown operand,
`looks like` draws empty without throwing. Source: `owner-rulings.md` R7;
`archive/2026-12-07-reference-look/owner-rulings.md` R2 item 6.

#### Scenario: A live calculation example

- **WHEN** the session holds live data for the example's operands and Modifiers draws
- **THEN** `Calculations` shows one line with its `$calc(...)` expression and the calculated value
  rendered through the format language

#### Scenario: The example parses

- **WHEN** the `Calculations` line's written text is passed to the format parser
- **THEN** it parses with no error

#### Scenario: No live sample or unknown operands

- **WHEN** the footer is released or an operand of the calculation is unknown
- **THEN** the `Calculations` line draws its written text and meaning with an empty `looks like`
  column and does not throw
