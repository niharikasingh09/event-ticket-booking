import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { makeEvent, NOW } from '../test/fixtures';
import { TicketCard } from './TicketCard';

const renderCard = (overrides = {}, onBook = vi.fn()) => {
  render(<MemoryRouter><TicketCard event={makeEvent(overrides)} now={NOW} onBook={onBook} /></MemoryRouter>);
  return onBook;
};

describe('TicketCard', () => {
  it('shows the event name, venue, category and price', () => {
    renderCard();

    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByText('City Arena')).toBeInTheDocument();
    expect(screen.getByText('concert')).toBeInTheDocument();
    expect(screen.getByText('₹1,499')).toBeInTheDocument();
  });

  it('links the event name to its own page', () => {
    renderCard({ id: 42 });

    expect(screen.getByRole('link', { name: 'Rock Night' })).toHaveAttribute('href', '/events/42');
  });

  it('opens booking for the event when "Book" is pressed', async () => {
    const onBook = renderCard();

    await userEvent.click(screen.getByRole('button', { name: /book/i }));

    expect(onBook).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  });

  it('disables the button and says "Sold out" when no seats remain', () => {
    renderCard({ seatsAvailable: 0 });

    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled();
  });

  it('disables the button once the event has started', () => {
    renderCard({ startsAt: '2029-12-31T10:00:00.000Z' });

    expect(screen.getByRole('button', { name: 'Started' })).toBeDisabled();
  });

  it('flags low availability', () => {
    renderCard({ seatsAvailable: 3 });

    expect(screen.getByText('Only 3 left')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book/i })).toBeEnabled();
  });
});
