# 19. An instruments-block key is checked once its instrument registers

Date: 2026-11-16
Status: Accepted. Retires the `reshape-the-configuration` rule that a block key naming no instrument warns in a form of its own. Superseded in part by [ADR 0026](0026-a-document-defines-the-instruments-its-rows-place.md): the clause that a block key is silent and unchecked whatever it holds now covers only a key with a dot that defines nothing, because a bare key that is no shipped instrument's name defines one and is checked as the document is read. What survives is that a name that may still register is not a fault, and that a row naming an unregistered instrument warns. The rulings are Joel's of 2026-11-07 and 2026-11-30, in the `custom-instruments` change's `owner-rulings.md`, and the decisions are that change's `design.md` (D13, D14).

## Context

Registration makes "unknown" provisional. Before this change, the only instruments were Jefferson's own, so a name in the `instruments` block that no instrument answered to could only be a typo. The archived `reshape-the-configuration` change recorded that reading in `openspec/specs/statusline/spec.md`: a block key naming an unknown instrument warned after startup in a form of its own, placed by the block rather than by a row, and a non-object value under such a name rejected the configuration file.

Once an extension can register an instrument later in the session, that reading splits. A name in a row is a user's claim that the row renders something, and it renders `blank` until the instrument arrives. A name in the block is only a setting. A provider that loads after the read still owns the name, and its settings are checked when it registers, so a warning at startup would be false.

Joel asked, during Validate: *"should we not scan settings at all for instruments we don't know and only check them once we're aware of them? It seems that there's no harm in config for an unknown instrument sitting there that we're never made aware of."* He was offered two choices: Jefferson stays silent about an `instruments`-block key whose instrument never registers, or Jefferson warns once after startup. He chose the first: *"Silent (Recommended)"*.

## Decision

- **A block key whose instrument never registers draws no warning and is never checked, whatever it holds.** This holds for a provided name and for a name in Jefferson's namespace alike. A number under such a key is no longer a configuration file fault.
- **A provided instrument's settings are checked when it registers**, in either load order, because the check runs as soon as the configuration file and the registration are both in hand.
- **A row naming an unregistered instrument still warns after startup**, because the row renders `blank`. The row is the user's claim, and the blank instrument is visible.
- **Jefferson's own registered instruments keep the whole-configuration-file rule.** A setting one of them does not declare still rejects the configuration file.

## Alternatives weighed and not taken

- **Warn once after startup for a block-only name.** It reports a typo, and it also reports a provider that has not loaded yet, which is not a fault. Joel chose silence.
- **Keep the block form and add the row form beside it.** Two warnings for one name, and two placements to keep in step, for a fault the user cannot act on.

## Consequences

- A typo in a block key passes silently. The block's names are the user's settings, and a key that names nothing has no effect to observe.
- The block-form string and its D17 placement are gone. `unknownNames` holds only names a row places, each with its row, and the accepted-warning composer prints one form.
- `{ "nope": 5 }` no longer rejects a configuration file. It draws nothing, and Jefferson checks it only if an instrument by that name registers.
