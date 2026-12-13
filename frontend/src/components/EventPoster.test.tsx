import { render } from '@testing-library/react';
import { EventPoster } from './EventPoster';

vi.mock('../lib/photos', () => ({ photoUrl: (name: string) => (name === 'concert' ? '/photos/concert.jpg' : undefined) }));

describe('EventPoster', () => {
  it('lays a photo over the gradient when one exists for the category', () => {
    const { container } = render(<EventPoster category="concert" />);

    expect(container.querySelector('img')).toHaveAttribute('src', '/photos/concert.jpg');
  });

  it('falls back to the drawn pattern when there is no photo', () => {
    const { container } = render(<EventPoster category="comedy" />);

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });
});
