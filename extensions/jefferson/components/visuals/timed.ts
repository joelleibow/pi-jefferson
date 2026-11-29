/**
 * The timed visual: a datum's text while the render's instant is before the instant its seconds run
 * out, and nothing from that instant on. Two pure functions of the text and the instants they are
 * handed, so the file reads no clock, holds no time and imports no file of this package (ADR 0011;
 * design D11 point 2).
 */

/** The instant a piece's seconds run out: the datum's last change plus the format's seconds. */
export function expiresAt(changedAt: number, seconds: number): number {
  return changedAt + seconds * 1_000;
}

/**
 * The piece's text while the render's `sampledAt` is before `expiresAt(changedAt, seconds)`, and the
 * hidden answer, `undefined`, at or after it, or when either instant is missing. `undefined` is the
 * hidden answer rather than an empty string, so a hidden piece is unknown to the format's resolution
 * and never looks like a value that renders nothing.
 */
export function timed(
  text: string,
  changedAt: number | undefined,
  seconds: number,
  sampledAt: number | undefined,
): string | undefined {
  if (changedAt === undefined || sampledAt === undefined) return undefined;
  return sampledAt < expiresAt(changedAt, seconds) ? text : undefined;
}
