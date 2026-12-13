import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import { makeUser } from '../test/fixtures';
import { NavBar } from './NavBar';

function renderNav(user: AuthContextValue['user']) {
  const value: AuthContextValue = { user, ready: true, login: vi.fn(), register: vi.fn(), logout: vi.fn() };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter><NavBar /></MemoryRouter>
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
});
