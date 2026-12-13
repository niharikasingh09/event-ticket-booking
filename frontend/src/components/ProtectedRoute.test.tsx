import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import { makeUser } from '../test/fixtures';
import { ProtectedRoute } from './ProtectedRoute';

function renderAt(auth: Partial<AuthContextValue>, adminOnly = false) {
  const value: AuthContextValue = { user: null, ready: true, login: vi.fn(), register: vi.fn(), logout: vi.fn(), ...auth };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={['/secret']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/" element={<p>Home page</p>} />
          <Route path="/secret" element={<ProtectedRoute adminOnly={adminOnly}><p>Secret</p></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('ProtectedRoute', () => {
  it('sends signed-out visitors to the login page', () => {
    renderAt({ user: null });
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('waits while the stored session is being checked', () => {
    renderAt({ user: null, ready: false });
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('shows the page to a signed-in user', () => {
    renderAt({ user: makeUser() });
    expect(screen.getByText('Secret')).toBeInTheDocument();
  });

  it('keeps regular users out of admin pages', () => {
    renderAt({ user: makeUser({ role: 'user' }) }, true);
    expect(screen.getByText('Home page')).toBeInTheDocument();
  });

  it('lets admins into admin pages', () => {
    renderAt({ user: makeUser({ role: 'admin' }) }, true);
    expect(screen.getByText('Secret')).toBeInTheDocument();
  });
});
