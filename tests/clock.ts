/**
 * The clock a store test moves by hand, and a scheduler that records its arms and its cancels. One
 * home, because the store's own tests and the footer's commit test both drive a store (design D11).
 */
export function clock() {
  let now = 0;
  const pending: Array<{ at: number; callback: () => void }> = [];
  const arms: number[] = [];
  const cancels: number[] = [];
  const schedule = (callback: () => void, delayMs: number): (() => void) => {
    arms.push(delayMs);
    const handle = { at: now + delayMs, callback };
    pending.push(handle);
    return () => {
      cancels.push(handle.at);
      const index = pending.indexOf(handle);
      if (index >= 0) pending.splice(index, 1);
    };
  };
  return {
    now: () => now,
    schedule,
    arms,
    cancels,
    pending: () => pending.length,
    advance(ms: number): void {
      now += ms;
      for (const handle of [...pending].filter(item => item.at <= now)) {
        const index = pending.indexOf(handle);
        if (index >= 0) pending.splice(index, 1);
        handle.callback();
      }
    },
    /** Fire the oldest pending timer early, as a host clock may. */
    fire(): void {
      pending.shift()?.callback();
    },
    /** Move the clock without firing anything, as a read between timer events does. */
    move(ms: number): void {
      now += ms;
    },
  };
}
