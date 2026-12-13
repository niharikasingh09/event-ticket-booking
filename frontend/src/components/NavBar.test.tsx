import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import { makeUser } from '../test/fixtures';
import { NavBar } from './NavBar';

const Probe = () => <p data-testid="url">{useLocation().pathname + useLocation().search}</p>;

function renderNav(user: AuthContextValue['user']) {
  const value: AuthContextValue = { user, ready: true, login: vi.fn(), register: vi.fn(), logout: vi.fn() };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter><NavBar /><Probe /></MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('NavBar', () => {
  it('offers sign-in and registration to visitors', () => {
    renderNav(null);

    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create account' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'My bookings' })).not.toBeInTheDocument();
  });

  it('shows bookings and sign-out to a customer, but not event management', () => {
    renderNav(makeUser({ role: 'user' }));

    expect(screen.getByRole('link', { name: 'My bookings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Manage events' })).not.toBeInTheDocument();
  });

  it('shows event management to admins', () => {
    renderNav(makeUser({ role: 'admin' }));

    expect(screen.getByRole('link', { name: 'Manage events' })).toBeInTheDocument();
  });

  it('links to home and the event list for everyone', () => {
    renderNav(null);

    expect(screen.getByRole('link', { name: 'Ticketside' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Events' })).toHaveAttribute('href', '/events');
  });

  it('has quick links to each category', () => {
    renderNav(null);
    const categories = within(screen.getByRole('navigation', { name: 'Categories' }));

    expect(categories.getByRole('link', { name: 'Concerts' })).toHaveAttribute('href', '/events?category=concert');
    expect(categories.getByRole('link', { name: 'Sports' })).toHaveAttribute('href', '/events?category=sports');
  });

  it('jumps to a city\'s events from the city picker', async () => {
    renderNav(makeUser());

    await userEvent.selectOptions(screen.getByLabelText('City'), 'Pune');

    expect(screen.getByTestId('url')).toHaveTextContent('/events?city=Pune');
  });

  it('goes back to all events when "All cities" is chosen', async () => {
    renderNav(makeUser());
    await userEvent.selectOptions(screen.getByLabelText('City'), 'Pune');

    await userEvent.selectOptions(screen.getByLabelText('City'), 'All cities');

    expect(screen.getByTestId('url')).toHaveTextContent(/^\/events$/);
  });
});
