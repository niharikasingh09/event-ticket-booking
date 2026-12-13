import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ApiError } from '../api/client';
import { ToastProvider } from '../components/Toast';
import { fromLocalInput } from '../lib/format';
import { makeEvent } from '../test/fixtures';
import { AdminPage } from './AdminPage';

vi.mock('../api', () => ({
  api: { listEvents: vi.fn(), createEvent: vi.fn(), updateEvent: vi.fn(), deleteEvent: vi.fn(), addSeats: vi.fn() },
}));
import { api } from '../api';
const mocked = vi.mocked(api);

const rock = makeEvent({ id: 1, name: 'Rock Night', code: 'ROCK-1', seatsAvailable: 20 });

function renderPage() {
  render(
    <MemoryRouter>
      <ToastProvider>
        <AdminPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

async function fillEventForm(values: { code: string; name: string }) {
  await userEvent.type(screen.getByLabelText('Event code'), values.code);
  await userEvent.type(screen.getByLabelText('Name'), values.name);
  await userEvent.type(screen.getByLabelText('Venue'), 'City Arena');
  await userEvent.type(screen.getByLabelText('Category'), 'Concert');
  fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: '2030-06-01T18:30' } });
  await userEvent.type(screen.getByLabelText('Ticket price'), '49.99');
  await userEvent.type(screen.getByLabelText('Seats available'), '120');
}

beforeEach(() => {
  vi.resetAllMocks();
  mocked.listEvents.mockResolvedValue([rock]);
});

describe('AdminPage', () => {
  it('lists events with their code and remaining seats', async () => {
    renderPage();

    const row = (await screen.findByText('Rock Night')).closest('tr')!;
    expect(within(row).getByText('ROCK-1')).toBeInTheDocument();
    expect(within(row).getByText('20')).toBeInTheDocument();
  });

  it('summarises the catalogue in headline numbers', async () => {
    mocked.listEvents.mockResolvedValue([rock, makeEvent({ id: 2, code: 'B', name: 'Full House', seatsAvailable: 0 })]);
    renderPage();

    await screen.findByText('Rock Night');

    expect(screen.getByTestId('stat-events')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-seats')).toHaveTextContent('20');
    expect(screen.getByTestId('stat-soldout')).toHaveTextContent('1');
  });

  it('creates an event from the form, sending normalised values to the API', async () => {
    mocked.createEvent.mockResolvedValue(makeEvent({ id: 2 }));
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Add event' }));

    await fillEventForm({ code: 'JAZZ-9', name: 'Jazz Evening' });
    await userEvent.click(screen.getByRole('button', { name: 'Create event' }));

    await waitFor(() =>
      expect(mocked.createEvent).toHaveBeenCalledWith({
        code: 'JAZZ-9',
        name: 'Jazz Evening',
        venue: 'City Arena',
        category: 'Concert',
        startsAt: fromLocalInput('2030-06-01T18:30'),
        price: 49.99,
        seatsAvailable: 120,
      }),
    );
    expect(await screen.findByText('Event created')).toBeInTheDocument();
  });

  it('shows the server\'s message when the event code is already used', async () => {
    mocked.createEvent.mockRejectedValue(new ApiError(409, 'EVENT_CODE_TAKEN', 'Event code "JAZZ-9" is already in use'));
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Add event' }));
    await fillEventForm({ code: 'JAZZ-9', name: 'Jazz Evening' });

    await userEvent.click(screen.getByRole('button', { name: 'Create event' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('already in use');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('edits an event, prefilled with its current details', async () => {
    mocked.updateEvent.mockResolvedValue(rock);
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Edit Rock Night' }));

    expect(screen.getByLabelText('Name')).toHaveValue('Rock Night');
    await userEvent.clear(screen.getByLabelText('Name'));
    await userEvent.type(screen.getByLabelText('Name'), 'Rock Night II');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(mocked.updateEvent).toHaveBeenCalledWith(1, expect.objectContaining({ name: 'Rock Night II', code: 'ROCK-1' })));
    expect(await screen.findByText('Event saved')).toBeInTheDocument();
  });

  it('adds seats to an event', async () => {
    mocked.addSeats.mockResolvedValue({ ...rock, seatsAvailable: 70 });
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Add seats to Rock Night' }));

    await userEvent.type(screen.getByLabelText('Seats to add'), '50');
    await userEvent.click(screen.getByRole('button', { name: 'Add seats' }));

    await waitFor(() => expect(mocked.addSeats).toHaveBeenCalledWith(1, 50));
    expect(await screen.findByText('Added 50 seats')).toBeInTheDocument();
  });

  it('deletes an event only after confirmation', async () => {
    mocked.deleteEvent.mockResolvedValue(undefined);
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Rock Night' }));
    expect(mocked.deleteEvent).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Delete event' }));

    await waitFor(() => expect(mocked.deleteEvent).toHaveBeenCalledWith(1));
    expect(await screen.findByText('Event deleted')).toBeInTheDocument();
  });

  it('explains why an event with bookings cannot be deleted', async () => {
    mocked.deleteEvent.mockRejectedValue(new ApiError(409, 'EVENT_HAS_BOOKINGS', 'Event has 3 confirmed booking(s) and cannot be deleted'));
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Rock Night' }));

    await userEvent.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('3 confirmed booking(s)');
  });
});
