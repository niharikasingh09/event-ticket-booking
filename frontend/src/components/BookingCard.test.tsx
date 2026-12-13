import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeBooking } from '../test/fixtures';
import { BookingCard } from './BookingCard';

const renderCard = (overrides = {}, onCancel = vi.fn()) => {
  render(<BookingCard booking={makeBooking(overrides)} onCancel={onCancel} cancelling={false} />);
  return onCancel;
};

describe('BookingCard', () => {
  it('summarises the booking', () => {
    renderCard();

    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByText('2 tickets')).toBeInTheDocument();
    expect(screen.getByText('₹2,998')).toBeInTheDocument();
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
  });

  it('uses singular wording for one ticket', () => {
    renderCard({ tickets: 1 });

    expect(screen.getByText('1 ticket')).toBeInTheDocument();
  });

  it('offers a Cancel button for a cancellable booking', async () => {
    const onCancel = renderCard();

    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }));

    expect(onCancel).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }));
  });

  it('hides the Cancel button when the booking can no longer be cancelled', () => {
    renderCard({ cancellable: false });

    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
  });

  it('labels a cancelled booking and offers no actions', () => {
    renderCard({ status: 'cancelled', cancellable: false, cancelledAt: '2030-01-02T10:00:00.000Z' });

    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
