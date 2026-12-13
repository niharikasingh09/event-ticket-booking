import { getCategoryTheme, titleCase } from './categoryTheme';

describe('getCategoryTheme', () => {
  it.each(['concert', 'comedy', 'sports', 'conference', 'theatre', 'festival', 'workshop'])(
    'gives %s its own colours and pattern',
    (category) => {
      const theme = getCategoryTheme(category);

      expect(theme.from).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme.to).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme).not.toEqual(getCategoryTheme('something-unknown'));
    },
  );

  it('is case-insensitive and ignores surrounding spaces', () => {
    expect(getCategoryTheme('  CONCERT ')).toEqual(getCategoryTheme('concert'));
  });

  it('falls back to a neutral theme for categories it does not know', () => {
    expect(getCategoryTheme('robotics')).toEqual(getCategoryTheme('anything-else'));
  });

  it('uses a different gradient for every known category', () => {
    const gradients = ['concert', 'comedy', 'sports', 'conference', 'theatre', 'festival', 'workshop'].map(
      (c) => `${getCategoryTheme(c).from}-${getCategoryTheme(c).to}`,
    );

    expect(new Set(gradients).size).toBe(gradients.length);
  });
});

describe('titleCase', () => {
  it('capitalises each word', () => {
    expect(titleCase('stand up comedy')).toBe('Stand Up Comedy');
    expect(titleCase('concert')).toBe('Concert');
  });
});
