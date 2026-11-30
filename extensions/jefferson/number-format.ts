/**
 * The number formatter: a finite number, the formatting a chain asked for and a locale become text.
 * Every string the platform can write comes from the platform's own `Intl`, so no locale's patterns,
 * units or separators are Jefferson's to spell (design D6, D7). It imports nothing of this package,
 * refuses nothing, and throws nothing: a caller that hands it a spec the parser accepts always gets
 * text. It records no log event and holds no state (design D11).
 *
 * The strings were checked against Node 22.22.0 (ICU 77.1) and Node 26.13.1 (ICU 78.3), as
 * `data/notice.ts` records pi's pin; a floor bump re-checks them (design D13).
 */

/**
 * The six slots a number modifier may fill, each holding the one value the parser's table writes
 * there (design D1). An unfilled slot is an absent key, never `undefined`.
 */
export interface NumberSpec {
  readonly grouping?: "always";
  readonly notation?: "short" | "long";
  readonly style?: "currency" | "percent" | "bytes" | "duration";
  readonly digits?: 0 | 2;
  readonly plus?: "always";
  readonly accounting?: "always";
}

/** The one currency a number is written as: providers hand Jefferson dollars (design Non-Goals). */
const CURRENCY = "USD";

/**
 * The number formatting a chain asked for, in the locale the document set or the platform's default.
 * No locale argument at all when the document sets none, so the platform decides (design D5).
 */
export function formatNumber(spec: NumberSpec, value: number, locale?: string): string {
  // `bytes` and `duration` scale or split their own number, so each takes its own path (design D7).
  if (spec.style === "duration") return duration(spec, value, locale);
  if (spec.style === "bytes") return bytes(spec, value, locale);
  // The design's one rounding step, at the digit count the number will be shown with (design D7).
  const digits = spec.digits ?? 2;
  // Where the notation's own rounding would write a third decimal — exactly a number below 0.1 in
  // magnitude, measured — the step rounds it to two decimals first, so 0.0973 renders `0.1`. Every
  // other notated number takes no step, or it would round twice (design D7).
  const stepped = spec.notation !== undefined && spec.digits === undefined && Math.abs(value) < 0.1
    ? bound(value, 2) : value;
  const shown = noNegativeZero(stepped, digits);
  const options = optionsOf(spec);
  const formatter = new Intl.NumberFormat(locale, options);
  // `accounting` with no `currency` is the locale's own pattern with the symbol taken out (D9).
  if (spec.accounting === undefined || spec.style === "currency") return formatter.format(shown);
  return withoutCurrency(formatter.formatToParts(shown));
}

/** The platform's rounding at `digits` decimals, read back as a number: the design's one step. */
function bound(value: number, digits: 0 | 2): number {
  // Read back in en-US with grouping off, whatever the display locale, so its text has Latin digits, a
  // `.` and no separator, and `Number` reads it back exactly (design D7).
  return Number(new Intl.NumberFormat("en-US", {
    useGrouping: false, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(value));
}

/** A value whose rounding at the digit count shown is zero, as the zero it renders (M22). */
function noNegativeZero(value: number, digits: 0 | 2): number {
  return bound(value, digits) === 0 ? 0 : value;
}

/** The options a plain, percent, currency or accounting number is written with (design D6, D7, D9). */
function optionsOf(spec: NumberSpec): Intl.NumberFormatOptions {
  const options: Intl.NumberFormatOptions = {};
  // `group` forces the separators. Otherwise a notation's own pattern decides, and no other path
  // writes one (design D7; statusline, "group writes the locale's group separators").
  if (spec.grouping !== undefined) options.useGrouping = true;
  else if (spec.notation === undefined) options.useGrouping = false;
  if (spec.notation !== undefined) {
    // `long` is the parser's word, not the platform's: `notation: "long"` is a `RangeError` (D1).
    options.notation = "compact";
    if (spec.notation === "long") options.compactDisplay = "long";
  }
  if (spec.style === "currency" || (spec.style === undefined && spec.accounting !== undefined)) {
    options.style = "currency";
    options.currency = CURRENCY;
  } else if (spec.style === "percent") {
    // The per-cent style multiplies its number by 100, and the number is on the 0–100 scale already
    // (design D7). `bytes` and `duration` answer to their own paths.
    options.style = "unit";
    options.unit = "percent";
  }
  if (spec.accounting !== undefined) options.currencySign = "accounting";
  if (spec.plus !== undefined) options.signDisplay = "exceptZero";
  if (spec.digits !== undefined) {
    options.minimumFractionDigits = spec.digits;
    options.maximumFractionDigits = spec.digits;
  } else if (spec.notation === undefined) {
    // Money keeps the decimals its meaning needs, and every other number shows at most two with a
    // trailing zero dropped. Under a notation the platform's own rounding decides (design D6, D7).
    options.maximumFractionDigits = 2;
  }
  return options;
}

/** The byte ladder's units, base 1000, from the byte to the platform's largest, the petabyte (D7). */
const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte", "petabyte"] as const;

/**
 * A number of bytes scaled by 1000 up to the petabyte and written with the platform's short unit for
 * the locale, the magnitude scaled and the sign kept (design D7; statusline, "bytes scales its number
 * by 1000").
 */
function bytes(spec: NumberSpec, raw: number, locale: string | undefined): string {
  const digits = spec.digits ?? 2;
  // The unit moves up while the number, rounded as it will be shown, is 1000 or more: 999999 renders
  // `1 MB` and 999994 `999.99 kB` (design D7).
  let unit: (typeof BYTE_UNITS)[number] = "byte";
  let scale = 1;
  for (const next of BYTE_UNITS.slice(1)) {
    if (bound(Math.abs(raw) / scale, digits) < 1000) break;
    scale *= 1000;
    unit = next;
  }
  const value = noNegativeZero(raw / scale, digits);
  const options: Intl.NumberFormatOptions = {
    style: "unit", unit, unitDisplay: "short", useGrouping: spec.grouping !== undefined,
    ...(spec.plus === undefined ? {} : { signDisplay: "exceptZero" as const }),
    ...(spec.digits === undefined
      ? { maximumFractionDigits: 2 }
      : { minimumFractionDigits: digits, maximumFractionDigits: digits }),
  };
  return new Intl.NumberFormat(locale, options).format(value);
}

/** One part of a duration: the unit it writes, and the number of it. */
type DurationUnit = "day" | "hour" | "minute" | "second";

/** The seconds in each unit that is larger than a second. */
const SECONDS_IN: Readonly<Record<Exclude<DurationUnit, "second">, number>> = {
  day: 86_400, hour: 3_600, minute: 60,
};

/**
 * A number read as seconds, split into days, hours, minutes and seconds after the rounding step, and
 * written with the platform's narrow units joined by its own list. `Intl.DurationFormat` is absent on
 * Node 22 and outside `lib: ES2023`, so the parts are built from a unit and a list (design D8).
 */
function duration(spec: NumberSpec, raw: number, locale: string | undefined): string {
  const digits = spec.digits ?? 2;
  // Rounded as it will be shown, before the split, so a rounding carries into the next unit (D7, D8).
  const seconds = noNegativeZero(bound(raw, digits), digits);
  const magnitude = Math.abs(seconds);
  const whole = Math.floor(magnitude);
  const parts: { unit: DurationUnit; value: number }[] = [
    { unit: "day", value: Math.floor(whole / SECONDS_IN.day) },
    { unit: "hour", value: Math.floor(whole / SECONDS_IN.hour) % 24 },
    { unit: "minute", value: Math.floor(whole / SECONDS_IN.minute) % 60 },
    // A fraction of a second survives the split, which is what makes 66.75 render `1m 6.75s`.
    { unit: "second", value: whole % 60 + (magnitude - whole) },
  ];
  const shown = parts.filter(part => part.value !== 0);
  // A duration that rounds to zero writes its seconds part alone, because joining an empty list
  // answers the empty string (design D8).
  if (shown.length === 0) shown.push({ unit: "second", value: 0 });
  const sign = seconds < 0 ? -1 : 1;
  const written = shown.map((part, index) => {
    // The sign and the plus sit on the first part alone, and a written digit count sets the seconds
    // part's decimals alone (design D8).
    const first = index === 0;
    const options: Intl.NumberFormatOptions = {
      style: "unit", unit: part.unit, unitDisplay: "narrow", useGrouping: spec.grouping !== undefined,
      ...(first && spec.plus !== undefined ? { signDisplay: "exceptZero" as const } : {}),
      ...(part.unit === "second" && spec.digits !== undefined
        ? { minimumFractionDigits: digits, maximumFractionDigits: digits }
        : { maximumFractionDigits: 2 }),
    };
    return new Intl.NumberFormat(locale, options).format(first ? part.value * sign : part.value);
  });
  return new Intl.ListFormat(locale, { style: "narrow", type: "unit" }).format(written);
}

/** The locale's parts with the currency's taken out, and any whitespace-only literal beside it. */
function withoutCurrency(parts: readonly Intl.NumberFormatPart[]): string {
  const dropped = new Set<number>();
  parts.forEach((part, index) => {
    if (part.type === "currency") dropped.add(index);
  });
  parts.forEach((part, index) => {
    if (part.type === "literal" && part.value.trim() === "" && (dropped.has(index - 1) || dropped.has(index + 1))) {
      dropped.add(index);
    }
  });
  return parts.filter((_, index) => !dropped.has(index)).map(part => part.value).join("");
}
