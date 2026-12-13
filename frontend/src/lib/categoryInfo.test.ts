import { CATEGORY_ORDER, categoryBlurb, categoryLabel } from './categoryInfo';
import { getCategoryTheme } from './categoryTheme';

describe('categoryInfo', () => {
  it('has a plural label and a blurb for every themed category', () => {
    for (const category of CATEGORY_ORDER) {
      expect(categoryLabel(category)).not.toBe('');
      expect(categoryBlurb(category).length).toBeGreaterThan(30);
      expect(getCategoryTheme(category).pattern).not.toBe('waves'); // i.e. it is a known category
    }
  });

  it('labels in plural form', () => {
    expect(categoryLabel('concert')).toBe('Concerts');
    expect(categoryLabel('comedy')).toBe('Comedy');
  });

  it('falls back gracefully for categories it does not know', () => {
    expect(categoryLabel('street food')).toBe('Street Food');
    expect(categoryBlurb('street food')).toMatch(/live event/i);
  });
});
