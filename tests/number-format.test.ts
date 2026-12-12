/**
 * The number formatter's own proof: one case per family, every locale named explicitly, and every
 * space that is not U+0020 asserted as its code point, so a typed space can never pass (design D13;
 * `redgreen-derek.md`, "A. The formatter"). Each spec below is the shape the parser's one table fills,
 * and its strings are the ones both delta specs pin.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { formatNumber, type NumberSpec } from "../extensions/jefferson/number-format.ts";

/** Every name the one table fills, as the spec each hands the formatter. */
const GROUP: NumberSpec = { grouping: "always" };
const COMPACT: NumberSpec = { notation: "short" };
const LONG: NumberSpec = { notation: "long" };
const CURRENCY: NumberSpec = { style: "currency" };
const PERCENT: NumberSpec = { style: "percent" };
const BYTES: NumberSpec = { style: "bytes" };
const DURATION: NumberSpec = { style: "duration" };
const ROUND: NumberSpec = { digits: 0 };
const DECIMAL: NumberSpec = { digits: 2 };
const SIGN: NumberSpec = { plus: "always" };
const ACCOUNTING: NumberSpec = { accounting: "always" };

/** The eleven specs A18 walks, one per modifier name. */
const EVERY: readonly NumberSpec[] = [
  GROUP, COMPACT, LONG, CURRENCY, PERCENT, BYTES, DURATION, ROUND, DECIMAL, SIGN, ACCOUNTING,
];

test("A1 group writes the locale's separators, and no other modifier does", () => {
  assert.equal(formatNumber(GROUP, 117986, "en-US"), "117,986", "the count, grouped");
  assert.equal(formatNumber(GROUP, 2000000, "en-US"), "2,000,000", "a second separator, and a third");
  assert.equal(formatNumber(GROUP, 117986, "de-DE"), "117.986", "the locale's own separator");
  assert.equal(formatNumber(GROUP, 0.0973, "en-US"), "0.1", "at most two decimals, the trailing zero dropped");
  assert.equal(formatNumber(ROUND, 117986.6, "en-US"), "117987", "round writes no separator");
  assert.equal(formatNumber(DECIMAL, 200000, "en-US"), "200000.00", "decimal writes no separator");
  assert.equal(formatNumber(CURRENCY, 117986, "en-US"), "$117986.00", "currency writes none either");
  assert.equal(formatNumber(COMPACT, 117986, "en-US"), "118K", "a notation writes its own pattern");
});

test("A2 compact writes the platform's short form", () => {
  assert.equal(formatNumber(COMPACT, 117986, "en-US"), "118K", "no space after the number");
  assert.equal(formatNumber(COMPACT, 1e6, "en-US"), "1M", "the million");
  assert.equal(formatNumber(COMPACT, 1.2e6, "en-US"), "1.2M", "a fraction of a million");
  assert.equal(formatNumber(COMPACT, 43.2, "en-US"), "43", "the notation's own rounding below a thousand");
  assert.equal(formatNumber(COMPACT, 117986, "de-DE"), "117.986", "German abbreviates no thousands");
  assert.equal(formatNumber(COMPACT, 1e6, "de-DE"), "1\u00A0Mio.", "German writes U+00A0 and its own word");
  assert.equal(formatNumber(COMPACT, 999.999, "en-US"), "1K", "the notation's boundary is the platform's");
  assert.equal(formatNumber(COMPACT, 999999, "en-US"), "1M", "and again at the million");
});

test("A3 a notation grouped on request", () => {
  assert.equal(formatNumber(COMPACT, 1234, "de-DE"), "1234", "German's short form abbreviates no thousands");
  assert.equal(formatNumber({ ...COMPACT, ...GROUP }, 1234, "de-DE"), "1.234", "group forces the separators it leaves off");
});

test("A4 long writes the platform's long notation", () => {
  assert.equal(formatNumber(LONG, 117986, "en-US"), "118 thousand", "the space is U+0020");
  assert.equal(formatNumber(LONG, 117986, "de-DE"), "118 Tausend", "and German's own word");
  assert.equal(formatNumber(LONG, 0.0973, "en-US"), "0.1", "a notation rounds below 0.1 to two decimals");
});

test("A5 a number shows at most two of its decimals", () => {
  assert.equal(formatNumber(PERCENT, 11.798599999999999, "en-US"), "11.8%", "the bound alone, no step before it");
  assert.equal(formatNumber(COMPACT, 0.0973, "en-US"), "0.1", "where the notation would write a third decimal");
  assert.equal(formatNumber(COMPACT, 1.2451, "en-US"), "1.2", "where it would not, the number is rounded once");
  assert.equal(formatNumber({ ...ROUND, ...COMPACT }, 1499.5, "en-US"), "1K", "the whole-number count under a notation");
  assert.equal(formatNumber({ ...DECIMAL, ...COMPACT }, 117986, "en-US"), "117.99K", "a digit count sets the notated number's");
  assert.equal(formatNumber({ ...CURRENCY, ...COMPACT }, 117986, "en-US"), "$118K", "money's two give way to a notation");
  assert.equal(formatNumber(CURRENCY, 0.0973, "en-US"), "$0.10", "money keeps both decimals");
  assert.equal(formatNumber(ACCOUNTING, 0.0973, "en-US"), "0.10", "and accounting writes them too");
});

test("A6 each path is pinned at a half on the third decimal", () => {
  assert.equal(formatNumber({}, 2.675, "en-US"), "2.68", "the plain path");
  assert.equal(formatNumber(BYTES, 2675, "en-US"), "2.68 kB", "the byte ladder");
  assert.equal(formatNumber(BYTES, -2675, "en-US"), "-2.68 kB", "with the sign kept");
  assert.equal(formatNumber(DURATION, 2.675, "en-US"), "2.68s", "the duration's seconds");
  assert.equal(formatNumber(PERCENT, 1.005, "en-US"), "1.01%", "the percent unit, never the per-cent style");
  assert.equal(formatNumber(COMPACT, 1.2451, "en-US"), "1.2", "the notation keeps its own rounding");
  assert.equal(formatNumber({ ...ROUND, ...COMPACT }, 1499.5, "en-US"), "1K", "no step before a notation twice");
});

test("A7 decimal writes two decimals", () => {
  assert.equal(formatNumber(DECIMAL, 5, "en-US"), "5.00", "the zeroes are written");
  assert.equal(formatNumber(DECIMAL, 200000, "en-US"), "200000.00", "and nothing groups them");
  assert.equal(formatNumber(DECIMAL, -0.0973, "en-US"), "-0.10", "a negative fraction keeps its minus");
});

test("A8 percent reads the number on the 0-100 scale", () => {
  assert.equal(formatNumber(PERCENT, 43.2, "en-US"), "43.2%", "43.2 is 43.2 per cent, not 4320");
  assert.equal(formatNumber(PERCENT, 0.5, "en-US"), "0.5%", "a fraction of one percent");
  assert.equal(formatNumber(PERCENT, 43.2, "de-DE"), "43,2\u00A0%", "the locale's own per-cent pattern");
  assert.equal(formatNumber({ ...DECIMAL, ...PERCENT }, 43.2, "en-US"), "43.20%", "a digit count beside the style");
});

test("A9 currency writes US dollars", () => {
  assert.equal(formatNumber(CURRENCY, 0.42, "en-US"), "$0.42", "the symbol first");
  assert.equal(formatNumber(CURRENCY, 117986, "en-US"), "$117986.00", "a count of dollars");
  assert.equal(formatNumber(CURRENCY, 0.42, "de-DE"), "0,42\u00A0$", "the locale puts the symbol last, after U+00A0");
  assert.equal(formatNumber({ ...ROUND, ...CURRENCY }, 0.42, "en-US"), "$0", "a written digit count replaces money's two");
});

test("A10 accounting writes the locale's own negative and no symbol of its own", () => {
  assert.equal(formatNumber(ACCOUNTING, -0.0973, "en-US"), "(0.10)", "parentheses in place of the minus");
  assert.equal(formatNumber(ACCOUNTING, 0.0973, "en-US"), "0.10", "a positive carries nothing");
  assert.equal(formatNumber(ACCOUNTING, -0.0973, "de-DE"), "-0,10", "the minus its own pattern writes");
  assert.equal(formatNumber(ACCOUNTING, -0.0973, "nl-NL"), "(0,10)", "the space the dropped symbol left is gone");
  assert.equal(formatNumber({ ...CURRENCY, ...ACCOUNTING }, -0.0973, "en-US"), "($0.10)", "beside currency the symbol stays");
});

test("A11 sign writes a plus and nothing on zero", () => {
  assert.equal(formatNumber(SIGN, 5, "en-US"), "+5", "a positive");
  assert.equal(formatNumber(SIGN, -5, "en-US"), "-5", "a negative");
  assert.equal(formatNumber(SIGN, 0, "en-US"), "0", "zero carries no sign");
  assert.equal(formatNumber({ ...SIGN, ...ACCOUNTING }, 5, "en-US"), "+5.00", "the two compose");
  assert.equal(formatNumber({ ...SIGN, ...ACCOUNTING }, -5, "en-US"), "(5.00)", "and accounting still writes no symbol");
  assert.equal(formatNumber({ ...SIGN, ...PERCENT }, 43.2, "en-US"), "+43.2%", "a plus beside a style");
});

test("A12 two number modifiers in either order render alike", () => {
  assert.equal(formatNumber({ ...PERCENT, ...SIGN }, 43.2, "en-US"), "+43.2%", "as written");
  assert.equal(formatNumber({ ...SIGN, ...PERCENT }, 43.2, "en-US"), "+43.2%", "and the other way round");
});

test("A13 round writes the nearest whole number", () => {
  assert.equal(formatNumber(ROUND, 43.2, "en-US"), "43", "a percentage rounded down");
  assert.equal(formatNumber(ROUND, 0.5, "en-US"), "1", "a half goes away from zero");
  assert.equal(formatNumber(ROUND, -0.5, "en-US"), "-1", "and so does a negative half");
  assert.equal(formatNumber(ROUND, -0.0973, "en-US"), "0", "a small negative rounds to nothing");
});

test("A14 no number renders as negative zero", () => {
  assert.equal(formatNumber(ROUND, -0.001, "en-US"), "0", "a rounded negative");
  assert.equal(formatNumber(DECIMAL, -0.001, "en-US"), "0.00", "a negative that keeps decimals");
  assert.equal(formatNumber(ACCOUNTING, -0.001, "en-US"), "0.00", "accounting on a value that rounds to zero");
  assert.equal(formatNumber(CURRENCY, -0.001, "en-US"), "$0.00", "currency on one");
  assert.equal(formatNumber(COMPACT, -0.0001, "en-US"), "0", "a notation on one");
  assert.equal(formatNumber(SIGN, -0.001, "en-US"), "0", "sign on one");
  assert.equal(formatNumber(DURATION, -0.001, "en-US"), "0s", "a duration on one");
  assert.equal(formatNumber(BYTES, -0.001, "en-US"), "0 byte", "and the byte ladder on one");
  assert.equal(formatNumber(GROUP, -0, "en-US"), "0", "the value the platform carries for minus zero");
  assert.equal(formatNumber(GROUP, -0.0001, "de-DE"), "0", "and the same in a locale whose mark is a comma");
});

test("A15 duration reads its number as seconds", () => {
  assert.equal(formatNumber(DURATION, 66, "en-US"), "1m 6s", "a minute and six seconds");
  assert.equal(formatNumber(DURATION, 3725, "en-US"), "1h 2m 5s", "hours, minutes and seconds");
  assert.equal(formatNumber(DURATION, 45, "en-US"), "45s", "less than a minute");
  assert.equal(formatNumber(DURATION, 3600, "en-US"), "1h", "a whole hour writes no empty part");
  assert.equal(formatNumber(DURATION, 66, "de-DE"), "1 Min., 6 Sek.", "the locale's own units and list");
  assert.equal(formatNumber(DURATION, 0, "en-US"), "0s", "zero writes its seconds part alone");
  assert.equal(formatNumber(DURATION, 90000, "en-US"), "1d 1h", "a day rather than twenty-five hours");
  assert.equal(formatNumber(DURATION, 66.75, "en-US"), "1m 6.75s", "a fraction of a second survives");
  assert.equal(formatNumber({ ...DURATION, ...DECIMAL }, 66, "en-US"), "1m 6.00s", "a digit count sets the seconds alone");
  assert.equal(formatNumber({ ...DURATION, ...SIGN }, 66, "en-US"), "+1m 6s", "the plus sits on the first part");
  assert.equal(formatNumber({ ...DURATION, ...SIGN }, -66, "en-US"), "-1m 6s", "and so does the minus");
  assert.equal(formatNumber({ ...DURATION, ...SIGN }, 0, "en-US"), "0s", "zero carries no sign");
  assert.equal(formatNumber({ ...DURATION, ...GROUP }, 1e9, "en-US"), "11,574d 1h 46m 40s", "each part's number is grouped");
});

test("A16 duration rounds before the split", () => {
  assert.equal(formatNumber(DURATION, 59.999, "en-US"), "1m", "the seconds round to sixty and carry");
  assert.equal(formatNumber({ ...DURATION, ...ROUND }, 59.6, "en-US"), "1m", "the whole-second count carries too");
  assert.equal(formatNumber(DURATION, 3599.999, "en-US"), "1h", "and the carry reaches the hour");
  assert.equal(formatNumber(DURATION, -66, "en-US"), "-1m 6s", "the minus sits on the first part");
});

test("A17 bytes scales its number by 1000", () => {
  assert.equal(formatNumber(BYTES, 1200000, "en-US"), "1.2 MB", "a megabyte");
  assert.equal(formatNumber(BYTES, 1337, "en-US"), "1.34 kB", "a kilobyte, base 1000, two decimals");
  assert.equal(formatNumber(BYTES, 512, "en-US"), "512 byte", "the platform's own short unit");
  assert.equal(formatNumber(BYTES, 1337, "de-DE"), "1,34 kB", "the locale's own mark");
  assert.equal(formatNumber(BYTES, 999999, "en-US"), "1 MB", "the unit moves up from the number as it is shown");
  assert.equal(formatNumber(BYTES, 999994, "en-US"), "999.99 kB", "just below the next unit");
  assert.equal(formatNumber(BYTES, 995000, "en-US"), "995 kB", "the unit moves up only at 1000");
  assert.equal(formatNumber({ ...BYTES, ...ROUND }, 999600, "en-US"), "1 MB", "a whole-number count moves it up too");
  assert.equal(formatNumber(BYTES, 0, "en-US"), "0 byte", "zero");
  assert.equal(formatNumber(BYTES, 0.4, "en-US"), "0.4 byte", "a fraction of a byte");
  assert.equal(formatNumber(BYTES, -1337, "en-US"), "-1.34 kB", "the magnitude is scaled and the sign kept");
  assert.equal(formatNumber(BYTES, 1e18, "en-US"), "1000 PB", "the platform's largest unit is the petabyte");
  assert.equal(formatNumber({ ...BYTES, ...SIGN }, 1337, "en-US"), "+1.34 kB", "the plus on a positive");
  assert.equal(formatNumber({ ...BYTES, ...SIGN }, 0, "en-US"), "0 byte", "and nothing on zero");
  assert.equal(formatNumber({ ...BYTES, ...GROUP }, 1e18, "en-US"), "1,000 PB", "the separators, on request");
});

test("A18 an input whose shortest string is exponential still renders text", () => {
  const extremes = [1e-7, 1e21, -1e21, Number.MAX_VALUE, Number.MIN_VALUE];
  for (const spec of EVERY) {
    for (const value of extremes) {
      for (const locale of ["en-US", undefined]) {
        const text = formatNumber(spec, value, locale);
        const where = `${JSON.stringify(spec)} on ${value} in ${locale ?? "no locale"}`;
        assert.equal(typeof text, "string", where);
        assert.notEqual(text, "", where);
        assert.equal(text.includes("NaN"), false, where);
        assert.equal(text.includes("∞"), false, where);
      }
    }
  }
  assert.equal(formatNumber(BYTES, 1e-7, "en-US"), "0 byte", "the smallest magnitudes write nothing");
  assert.equal(formatNumber(DURATION, 1e-7, "en-US"), "0s", "and in the duration too");
});

test("FA-NF1 the empty spec writes an unmodified number, and its strings are ICU's", () => {
  // The formatting a calculation's unmodified result takes: no grouping, at most two decimals, and
  // no negative zero. Every string is pinned with its locale, as the formatter's own pins are.
  const EMPTY: NumberSpec = {};
  assert.equal(formatNumber(EMPTY, 10 / 3, "en-US"), "3.33");
  assert.equal(formatNumber(EMPTY, 0.1 + 0.2, "en-US"), "0.3");
  assert.equal(formatNumber(EMPTY, 1234567 + 0.891, "en-US"), "1234567.89");
  assert.equal(formatNumber(EMPTY, -0.001, "en-US"), "0", "no negative zero");
  assert.equal(formatNumber(EMPTY, -2, "en-US"), "-2");
  assert.equal(formatNumber(EMPTY, 1000000000000000000000, "en-US"), "1000000000000000000000");
  assert.equal(formatNumber(EMPTY, 10 / 3, "de-DE"), "3,33");
});
