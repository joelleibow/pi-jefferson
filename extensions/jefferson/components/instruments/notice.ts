/** The notice instrument: pi's notice in the footer, its kind's text composed into `$notice`. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

/** The visible time a notice takes when the document declares none. */
export const NOTICE_SECONDS = 10;

export const notice: InstrumentDeclaration = {
  name: "jefferson.default.notice",
  // The cell's format names the composed text, whose absence blanks the cell and its label.
  defaultFormat: "$notice",
  defaultLabel: "Notice:",
  // The whole notice shows or hides, label included: the timed visual compares this instant
  // against the render's.
  shownUntil: readings => readings.notice?.shownUntil,
  // The only shipped list holding a key outside the offered set (design D8, D20).
  options: Object.freeze([...OFFERED_OPTIONS, "seconds"]),
};
