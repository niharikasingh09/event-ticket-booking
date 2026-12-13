import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ApiError } from '../api/client';
import { ToastProvider } from '../components/Toast';
import { makeEvent } from '../test/fixtures';
import { EventDetailPage } from './EventDetailPage';

vi.mock('../api', () => ({ api: { getEvent: vi.fn(), bookEvent: vi.fn() } }));
import { api } from '../api';
const mocked = vi.mocked(api);

function renderPage(path = '/events/1') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <Routes>
          <Route path="/events/:id" element={<EventDetailPage />} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  mocked.getEvent.mockResolvedValue(makeEvent({ id: 1, name: 'Rock Night', venue: 'City Arena', price: 1499 }));
});

describe('EventDetailPage', () => {
  it('shows the event with its venue, price and a short description', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { level: 1, name: 'Rock Night' })).toBeInTheDocument();
    expect(mocked.getEvent).toHaveBeenCalledWith(1);
    expect(screen.getByText('City Arena')).toBeInTheDocument();
    expect(screen.getByText('₹1,499')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'About this event' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Good to know' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /all events/i })).toHaveAttribute('href', '/events');
  });

  it('books tickets from the page', async () => {
    mocked.bookEvent.mockResolvedValue({} as never);
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Book tickets' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    await waitFor(() => expect(mocked.bookEvent).toHaveBeenCalledWith(1, 1));
    expect(await screen.findByText('Booked 1 ticket for Rock Night')).toBeInTheDocument();
  });

  it('disables booking when the event is sold out', async () => {
    mocked.getEvent.mockResolvedValue(makeEvent({ seatsAvailable: 0 }));
    renderPage();

    expect(await screen.findByRole('button', { name: 'Sold out' })).toBeDisabled();
  });

  it('explains when the event does not exist', async () => {
    mocked.getEvent.mockRejectedValue(new ApiError(404, 'EVENT_NOT_FOUND', 'Event 9 does not exist'));
    renderPage('/events/9');

    expect(await screen.findByRole('alert')).toHaveTextContent('Event 9 does not exist');
    expect(screen.getByRole('link', { name: 'Browse all events' })).toHaveAttribute('href', '/events');
  });

  it('treats a non-numeric id as not found without calling the API', async () => {
    renderPage('/events/abc');

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(mocked.getEvent).not.toHaveBeenCalled();
  });
});
