import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { ApiError } from '../api/client';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import { ToastProvider } from '../components/Toast';
import { makeEvent, makeUser } from '../test/fixtures';
import { HomePage } from './HomePage';

vi.mock('../api', () => ({ api: { listEvents: vi.fn(), bookEvent: vi.fn() } }));
import { api } from '../api';
const mocked = vi.mocked(api);

const rock = makeEvent({ id: 1, name: 'Rock Night', category: 'concert', seatsAvailable: 100 });
const last = makeEvent({ id: 2, name: 'Last Seats Show', category: 'comedy', seatsAvailable: 3 });

const Probe = () => <p data-testid="url">{useLocation().pathname + useLocation().search}</p>;

function renderHome(user: AuthContextValue['user']) {
  const value: AuthContextValue = { user, ready: true, login: vi.fn(), register: vi.fn(), logout: vi.fn() };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter>
        <ToastProvider>
          <HomePage />
          <Probe />
        </ToastProvider>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  mocked.listEvents.mockResolvedValue([rock, last]);
});

describe('HomePage for visitors', () => {
  it('introduces the site without loading any events', () => {
    renderHome(null);

    expect(screen.getByRole('heading', { level: 1, name: /live events across india/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'How it works' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Browse by category' })).toBeInTheDocument();
    expect(mocked.listEvents).not.toHaveBeenCalled();
  });

  it('invites visitors to create an account or sign in', () => {
    renderHome(null);

    expect(screen.getByRole('link', { name: 'Create a free account' })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('sends a search to the events page', async () => {
    renderHome(null);

    await userEvent.type(screen.getByLabelText('Search events'), 'rock{Enter}');

    expect(screen.getByTestId('url')).toHaveTextContent('/events?name=rock');
  });

  it('links the city shortcuts to the events page', () => {
    renderHome(null);

    expect(screen.getByRole('link', { name: 'Jaipur' })).toHaveAttribute('href', '/events?city=Jaipur');
  });
});

describe('HomePage for signed-in users', () => {
  it('shows what is coming up and what is selling fast', async () => {
    renderHome(makeUser());

    const soon = await screen.findByRole('region', { name: 'Coming up soon' });
    expect(within(soon).getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    const fast = screen.getByRole('region', { name: 'Selling fast' });
    expect(within(fast).getByRole('heading', { name: 'Last Seats Show' })).toBeInTheDocument();
    expect(within(fast).queryByRole('heading', { name: 'Rock Night' })).not.toBeInTheDocument();
  });

  it('hides the "Selling fast" row when nothing is running low', async () => {
    mocked.listEvents.mockResolvedValue([rock]);
    renderHome(makeUser());

    await screen.findByRole('region', { name: 'Coming up soon' });
    expect(screen.queryByRole('region', { name: 'Selling fast' })).not.toBeInTheDocument();
  });

  it('shows event counts on the category tiles', async () => {
    renderHome(makeUser());

    await waitFor(() => expect(screen.getByRole('link', { name: /concerts/i })).toHaveTextContent('1 event'));
  });

  it('lets them book straight from a row', async () => {
    mocked.bookEvent.mockResolvedValue({} as never);
    renderHome(makeUser());
    const soon = await screen.findByRole('region', { name: 'Coming up soon' });

    await userEvent.click(within(soon).getAllByRole('button', { name: 'Book tickets' })[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    await waitFor(() => expect(mocked.bookEvent).toHaveBeenCalledWith(1, 1));
    expect(await screen.findByText('Booked 1 ticket for Rock Night')).toBeInTheDocument();
  });

  it('shows an error with a retry when the events cannot be loaded', async () => {
    mocked.listEvents.mockRejectedValueOnce(new ApiError(500, 'INTERNAL', 'Server down'));
    renderHome(makeUser());

    expect(await screen.findByRole('alert')).toHaveTextContent('Server down');

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Coming up soon' })).toBeInTheDocument();
  });
});
