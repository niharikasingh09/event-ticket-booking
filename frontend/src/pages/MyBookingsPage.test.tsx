import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ApiError } from '../api/client';
import { ToastProvider } from '../components/Toast';
import { makeBooking } from '../test/fixtures';
import { MyBookingsPage } from './MyBookingsPage';

vi.mock('../api', () => ({ api: { myBookings: vi.fn(), cancelBooking: vi.fn() } }));
import { api } from '../api';
const mocked = vi.mocked(api);

const upcoming = makeBooking({ id: 7, eventName: 'Rock Night' });
const cancelled = makeBooking({ id: 8, eventName: 'Hamlet', status: 'cancelled', cancellable: false, cancelledAt: '2030-01-02T00:00:00.000Z' });

function renderPage() {
  render(
    <MemoryRouter>
      <ToastProvider>
        <MyBookingsPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  mocked.myBookings.mockResolvedValue([upcoming, cancelled]);
});

describe('MyBookingsPage', () => {
  it('separates upcoming bookings from cancelled or past ones', async () => {
    renderPage();

    const upcomingSection = (await screen.findByRole('region', { name: 'Upcoming' }));
    const historySection = screen.getByRole('region', { name: 'Cancelled and past' });
    expect(within(upcomingSection).getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(within(historySection).getByRole('heading', { name: 'Hamlet' })).toBeInTheDocument();
  });

  it('invites the user to browse events when there are no bookings', async () => {
    mocked.myBookings.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText(/haven.t booked anything yet/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse events' })).toHaveAttribute('href', '/');
  });

  it('asks for confirmation, then cancels and refreshes', async () => {
    mocked.cancelBooking.mockResolvedValue({ ...upcoming, status: 'cancelled', cancellable: false });
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));

    expect(mocked.cancelBooking).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));

    await waitFor(() => expect(mocked.cancelBooking).toHaveBeenCalledWith(7));
    expect(await screen.findByText('Booking cancelled. Your tickets are back on sale.')).toBeInTheDocument();
    expect(mocked.myBookings).toHaveBeenCalledTimes(2);
  });

  it('leaves the booking alone if the user keeps it', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));

    await userEvent.click(screen.getByRole('button', { name: 'Keep booking' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mocked.cancelBooking).not.toHaveBeenCalled();
  });

  it('shows why a cancellation was refused', async () => {
    mocked.cancelBooking.mockRejectedValue(new ApiError(409, 'EVENT_STARTED', 'The event has already started, so this booking can no longer be cancelled'));
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));

    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('already started');
  });
});
