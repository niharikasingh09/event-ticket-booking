import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CategoryTiles } from './CategoryTiles';

describe('CategoryTiles', () => {
  it('links every category to a filtered event list', () => {
    render(<MemoryRouter><CategoryTiles /></MemoryRouter>);

    expect(screen.getByRole('link', { name: /concerts/i })).toHaveAttribute('href', '/events?category=concert');
    expect(screen.getByRole('link', { name: /comedy/i })).toHaveAttribute('href', '/events?category=comedy');
    expect(screen.getAllByRole('link')).toHaveLength(7);
  });

  it('shows how many events each category has when counts are known', () => {
    render(<MemoryRouter><CategoryTiles counts={{ concert: 6, comedy: 1 }} /></MemoryRouter>);

    expect(screen.getByRole('link', { name: /concerts/i })).toHaveTextContent('6 events');
    expect(screen.getByRole('link', { name: /comedy/i })).toHaveTextContent('1 event');
    expect(screen.getByRole('link', { name: /sports/i })).not.toHaveTextContent(/event/);
  });
});
