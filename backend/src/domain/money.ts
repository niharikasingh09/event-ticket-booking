/** Money is held as integer cents internally so totals never suffer floating point drift. */
export const toCents = (amount: number): number => Math.round(amount * 100);
export const fromCents = (cents: number): number => cents / 100;
