import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ApiError } from '../api/client';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import { makeUser } from '../test/fixtures';
import { LoginPage } from './LoginPage';

function setup(login = vi.fn().mockResolvedValue(makeUser())) {
  const value: AuthContextValue = {
    user: null,
    ready: true,
    login,
    register: vi.fn(),
    logout: vi.fn(),
  };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Home page</p>} />
          <Route path="/register" element={<p>Register page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return { login };
}

describe('LoginPage', () => {
  it('signs in with the entered credentials and goes to the events page', async () => {
    const { login } = setup();

    await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'Password123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(login).toHaveBeenCalledWith('jane@example.com', 'Password123');
    expect(await screen.findByText('Home page')).toBeInTheDocument();
  });

  it('shows the server\'s reason when sign-in fails', async () => {
    const { login } = setup(
      vi.fn().mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password')),
    );

    await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password');
    expect(login).toHaveBeenCalledTimes(1);
  });

  it('links to registration', async () => {
    setup();

    await userEvent.click(screen.getByRole('link', { name: /create an account/i }));

    expect(screen.getByText('Register page')).toBeInTheDocument();
  });
});
