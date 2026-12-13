import { formatPrice, fromLocalInput, toLocalInput, clampTickets } from './format';

describe('formatPrice', () => {
  it('shows two decimals with a currency symbol', () => {
    expect(formatPrice(49.99)).toBe('$49.99');
    expect(formatPrice(20)).toBe('$20.00');
    expect(formatPrice(0)).toBe('$0.00');
  });
});

describe('datetime-local conversion', () => {
  it('round-trips a UTC instant through the local input format', () => {
    const iso = new Date(2030, 5, 1, 18, 30).toISOString();

    expect(toLocalInput(iso)).toBe('2030-06-01T18:30');
    expect(fromLocalInput('2030-06-01T18:30')).toBe(iso);
  });
});

describe('clampTickets', () => {
  it.each([
    [0, 5, 1],
    [-3, 5, 1],
    [3, 5, 3],
    [9, 5, 5],
    [Number.NaN, 5, 1],
  ])('clamps %p within 1..%p to %p', (value, max, expected) => {
    expect(clampTickets(value, max)).toBe(expected);
  });

  it('never goes below 1 even if no seats are left', () => {
    expect(clampTickets(4, 0)).toBe(1);
  });
});
