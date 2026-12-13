import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ApiError } from '../api/client';
import { ToastProvider } from '../components/Toast';
import { makeBooking, makeEvent } from '../test/fixtures';
import { EventsPage } from './EventsPage';

vi.mock('../api', () => ({
  api: { listEvents: vi.fn(), searchEvents: vi.fn(), bookEvent: vi.fn() },
}));
import { api } from '../api';
const mocked = vi.mocked(api);

const rock = makeEvent({ id: 1, name: 'Rock Night', category: 'concert' });
const hamlet = makeEvent({ id: 2, name: 'Hamlet', category: 'theatre', venue: 'Old Theatre', price: 35 });

function renderPage(entry = '/events') {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <ToastProvider>
        <EventsPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  mocked.listEvents.mockResolvedValue([rock, hamlet]);
  mocked.searchEvents.mockResolvedValue([rock]);
});

describe('EventsPage deep links', () => {
  it('starts filtered by the category and city in the URL', async () => {
    renderPage('/events?category=concert&city=Mumbai');

    await waitFor(() =>
      expect(mocked.searchEvents).toHaveBeenCalledWith(expect.objectContaining({ category: 'concert', venue: 'Mumbai' })),
    );
    expect(mocked.listEvents).not.toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: 'Concert' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('starts with the search text from the URL', async () => {
    renderPage('/events?name=rock');

    expect(await screen.findByLabelText('Search by name')).toHaveValue('rock');
  });
});

describe('EventsPage', () => {
  it('lists upcoming events with a count', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hamlet' })).toBeInTheDocument();
    expect(screen.getByText('2 events coming up')).toBeInTheDocument();
    expect(mocked.searchEvents).not.toHaveBeenCalled();
  });

  it('searches by name once the user pauses typing', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Hamlet' });

    await userEvent.type(screen.getByLabelText('Search by name'), 'rock');

    await waitFor(() => expect(mocked.searchEvents).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'rock' })));
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Hamlet' })).not.toBeInTheDocument());
  });

  it('filters by a category chip and by price range', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Hamlet' });

    await userEvent.click(screen.getByRole('button', { name: 'Theatre' }));
    expect(screen.getByRole('button', { name: 'Theatre' })).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(mocked.searchEvents).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'theatre' })));

    await userEvent.click(screen.getByRole('button', { name: /more filters/i }));
    await userEvent.type(screen.getByLabelText('Max price'), '40');
    await waitFor(() => expect(mocked.searchEvents).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'theatre', maxPrice: '40' })));
  });

  it('filters by city using the quick city chips and lets the user switch it off again', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Hamlet' });

    await userEvent.click(screen.getByRole('button', { name: 'Mumbai' }));
    await waitFor(() => expect(mocked.searchEvents).toHaveBeenLastCalledWith(expect.objectContaining({ venue: 'Mumbai' })));

    mocked.listEvents.mockClear();
    await userEvent.click(screen.getByRole('button', { name: 'Mumbai' }));
    await waitFor(() => expect(mocked.listEvents).toHaveBeenCalled());
  });

  it('shows an empty state with a way to clear filters', async () => {
    mocked.searchEvents.mockResolvedValue([]);
    renderPage();
    await screen.findByRole('heading', { name: 'Hamlet' });

    await userEvent.type(screen.getByLabelText('Search by name'), 'zzz');

    expect(await screen.findByText(/no events match/i)).toBeInTheDocument();
    mocked.listEvents.mockResolvedValue([rock, hamlet]);
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByRole('heading', { name: 'Hamlet' })).toBeInTheDocument();
  });

  it('books the chosen number of tickets and refreshes the list', async () => {
    mocked.bookEvent.mockResolvedValue(makeBooking({ tickets: 2 }));
    renderPage();
    const card = (await screen.findByRole('heading', { name: 'Rock Night' })).closest('article')!;

    await userEvent.click(within(card).getByRole('button', { name: 'Book tickets' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    await waitFor(() => expect(mocked.bookEvent).toHaveBeenCalledWith(1, 2));
    expect(await screen.findByText(/booked 2 tickets for rock night/i)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mocked.listEvents).toHaveBeenCalledTimes(2);
  });

  it('keeps the dialog open and explains why a booking failed', async () => {
    mocked.bookEvent.mockRejectedValue(new ApiError(409, 'INSUFFICIENT_SEATS', 'Only 1 seat(s) left, but 2 requested'));
    renderPage();
    const card = (await screen.findByRole('heading', { name: 'Rock Night' })).closest('article')!;

    await userEvent.click(within(card).getByRole('button', { name: 'Book tickets' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat(s) left');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('offers a retry when events cannot be loaded', async () => {
    mocked.listEvents.mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server.'));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
  });
});
