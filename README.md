# pi-jefferson

A starship-style statusline for [pi](https://github.com/earendil-works/pi). You place instruments in rows, Jefferson lays the rows out across the footer, and each instrument takes its own format.

The name is a nod to the lineage: Jefferson Airplane became Jefferson Starship became Starship.

![Jefferson's footer in a cosmic star-dragon theme](https://raw.githubusercontent.com/joelleibow/pi-jefferson/main/docs/images/jefferson-cosmic-star-dragon.png)

## Status

Pre-1.0. A configuration file written for an earlier version can be rejected, and [Upgrading](https://github.com/joelleibow/pi-jefferson/blob/main/docs/configuration.md#upgrading) says what to change. Earlier releases renamed nine variables, moved a bar to `$bar(name)` and moved the `notice` instrument's visible time into its format: [Formats](https://github.com/joelleibow/pi-jefferson/blob/main/docs/formats.md#upgrading-from-an-earlier-release) has the rename table. A file can define instruments of its own ([Instruments](https://github.com/joelleibow/pi-jefferson/blob/main/docs/instruments.md#instruments-you-define)).

## Install

```bash
pi install npm:pi-jefferson
```

Then run `/jefferson`. It opens a reference overlay over the transcript with a menu bar for four sections:

- **Variables (`v`)** — opens first: Jefferson's own variables gathered under headings, then one tab for each extension that provides variables, showing each name, its live text, its number and a one-line meaning.
- **Instruments (`i`)** — one tab for Jefferson's shipped instruments, one (`Configuration`) for instruments your configuration file defines, and one for each extension that provides instruments, showing the name you write in a row, where in your footer it sits, its default label and its default format.
- **Rows (`r`)** — one page showing your live footer picture row by row (`row 1`, `row 2`, …), pointing from the picked instrument to a detail card (where it comes from or why it renders `blank`, its row and side, why it is not drawn past the tenth or when squeezed, and the format in force), and stating beneath the card which configuration file (or default row) feeds the footer.
- **Modifiers (`m`)** — one page with six groups: format modifiers (`String`, `Text attributes`, `Number`), `Calculations` (`$calc(cost * 100)` live), the running theme's foreground `Colours` (with a live example drawn in that colour), and `Visuals` (`$bar(contextPercent)` live and `$timed(notice, 8)` described). Each line shows the syntax you write and copy, a live example over Jefferson's own variables (or a description for `$timed`), and a one-line meaning for modifiers, visuals and calculations.

`v`, `i`, `r` and `m` switch section (each remembers its highlight, and Variables and Instruments remember their tab), `j`, `k` and the arrows move, `enter` or `c` copies the highlighted name, `tab` and `shift+tab` switch source in Variables and Instruments, and `esc` closes. With no footer installed, `/jefferson` says that instead.

## Configure

Write a `pi-jefferson.json` to choose your instruments. This one puts the model on the left and the context window on the right:

```json
{
  "rows": [
    [
      { "instrument": "model" },
      { "instrument": "context", "align": "right" }
    ]
  ],
  "instruments": {
    "model": {
      "format": "🧠: $model from $provider",
      "style": { "fg": "accent", "bold": true }
    },
    "context": {
      "format": "$bar(contextPercent) $contextPercent"
    }
  }
}
```

[Configuration](https://github.com/joelleibow/pi-jefferson/blob/main/docs/configuration.md) says where the file goes, and lists every key and every rule.

## Documentation

- [Configuration](https://github.com/joelleibow/pi-jefferson/blob/main/docs/configuration.md): where the file lives, rows, names, alignment, the gap between rows, and what Jefferson rejects.
- [Instruments](https://github.com/joelleibow/pi-jefferson/blob/main/docs/instruments.md): every instrument, with its options and defaults, the variables Jefferson provides, and how a file defines its own.
- [Formats](https://github.com/joelleibow/pi-jefferson/blob/main/docs/formats.md): how an instrument's text is written, with variables, forms, modifiers, calculations, styles, the bar and the timed piece.
- [Notices](https://github.com/joelleibow/pi-jefferson/blob/main/docs/notices.md): the `notice` instrument, its kinds, their words and how long they show.
- [Provide instruments from your extension](https://github.com/joelleibow/pi-jefferson/blob/main/docs/extension-authors.md): put your own extension's instruments in the footer.

## Why another statusline

`pi-powerline-footer` is excellent, and it is the reason this package exists. It renders its row as one joined string from a fixed set of presets. So its segment spacing is fixed, a segment cannot carry another segment's value, and its groups are one flat list rather than rows.

This package is for when you want a layout and per-instrument formatting, with the pi session's own data behind each instrument. The layout means rows, alignment, a gap between rows and a stated truncation rule.

## Contributing

[CONTRIBUTING.md](https://github.com/joelleibow/pi-jefferson/blob/main/CONTRIBUTING.md) has the development and release steps.

## License

MIT
