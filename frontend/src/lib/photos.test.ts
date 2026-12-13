import { photoUrl } from './photos';

describe('photoUrl', () => {
  it('returns nothing for a name with no photo in src/assets/photos', () => {
    expect(photoUrl('definitely-not-there')).toBeUndefined();
  });
});
