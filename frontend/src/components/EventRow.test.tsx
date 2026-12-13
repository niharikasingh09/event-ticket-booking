import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { makeEvent, NOW } from '../test/fixtures';
import { EventRow } from './EventRow';

const events = [makeEvent({ id: 1, name: 'Rock Night' }), makeEvent({ id: 2, name: 'Jazz Evening' })];

function renderRow(list = events, seeAllTo?: string) {
  render(
    <MemoryRouter>
      <EventRow title="Coming up soon" events={list} now={NOW} onBook={vi.fn()} seeAllTo={seeAllTo} />
    </MemoryRouter>,
  );
}

describe('EventRow', () => {
  it('is a named region with a card per event', () => {
    renderRow(events, '/events');

    const region = screen.getByRole('region', { name: 'Coming up soon' });
    expect(region).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Jazz Evening' })).toBeInTheDocument();
  });

  it('links to the full list when asked to', () => {
    renderRow(events, '/events');

    expect(screen.getByRole('link', { name: /see all/i })).toHaveAttribute('href', '/events');
  });

  it('omits the see-all link when there is no destination', () => {
    renderRow(events);

    expect(screen.queryByRole('link', { name: /see all/i })).not.toBeInTheDocument();
  });

  it('renders nothing for an empty list', () => {
    renderRow([]);

    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });
});
