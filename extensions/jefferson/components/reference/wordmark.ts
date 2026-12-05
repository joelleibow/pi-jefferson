/**
 * The approved "jefferson" wordmark, as half blocks: six character rows, one colour per column, and
 * the three stops the frame runs. Joel approved this art by eye and it is used as it is, never
 * redrawn (R3); `tests/fixtures/wordmark-half.json` is the same grid as handed off, and the test
 * beside it compares this file with that one character by character and colour by colour.
 *
 * Literals only, so nothing about the drawing depends on a theme, and a `.ts` file rather than JSON
 * because `tsconfig.json` sets no `resolveJsonModule` (design D7).
 */

/** The art's rows, each padded to the full width with spaces; a space draws no colour. */
export const WORDMARK_ROWS: readonly string[] = [
  "  ███            ▄████ ▄████                                            ",
  "  ▄▄▄   ▄▄▄▄▄   ▄███▄ ▄███▄   ▄▄▄▄▄   ▄▄▄ ▄▄  ▄▄▄▄▄▄   ▄▄▄▄▄     ▄▄▄▄▄  ",
  "  ███ ▄██▀▀▀██▄ ▀███▀ ▀███▀ ▄██▀▀▀██▄ ██████ ████▀▀▀ ▄██▀ ▀██▄ ▄███▀███▄",
  "  ███ ███▀▀▀▀▀▀  ███   ███  ███▀▀▀▀▀▀ ███▀    ▀▀███▄ ██▄   ▄██ ███   ███",
  "▄▄███  ▀██████▀  ███   ███   ▀██████▀ ███    ██████▀  ▀██▄██▀  ███   ███",
  "████▀                                                                   ",
];

/** One colour per column, left to right: the gradient the painting's wordmark runs. */
export const WORDMARK_COLUMNS: readonly string[] = [
  "#fd3064", "#fd2f67", "#fc2f69", "#fc2e6c", "#fc2d6e", "#fb2d71", "#fb2c74", "#fb2b76",
  "#fb2b79", "#fa2a7b", "#fa297e", "#fa2881", "#f92883", "#f92786", "#f92689", "#f8268b",
  "#f8258e", "#f82490", "#f72493", "#f72396", "#f72298", "#f7229b", "#f6219d", "#f620a0",
  "#f620a3", "#f51fa5", "#f51ea8", "#f51daa", "#f41dad", "#f41cb0", "#f21cb2", "#f01cb4",
  "#ee1cb5", "#ed1cb7", "#eb1cb9", "#e91cbb", "#e71cbd", "#e51cbf", "#e31cc1", "#e11cc3",
  "#df1dc5", "#dd1dc6", "#db1dc8", "#d91dca", "#d81dcc", "#d61dce", "#d41dd0", "#d21dd2",
  "#d01dd4", "#ce1dd6", "#cc1dd7", "#ca1dd9", "#c81ddb", "#c61ddd", "#c41ddf", "#c31de1",
  "#c11de3", "#bf1de5", "#bd1de6", "#bb1de8", "#b91dea", "#b71eec", "#b51eee", "#b31ef0",
  "#b11ef2", "#af1ef4", "#ae1ef6", "#ac1ef7", "#aa1ef9", "#a81efb", "#a61efd", "#a41eff",
];

/** The three stops the frame's edges run, and the art's columns along them. */
export const WORDMARK_STOPS: readonly string[] = ["#fd3064", "#f41cb0", "#a41eff"];
