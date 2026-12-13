import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ApiError } from '../api/client';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import { makeUser } from '../test/fixtures';
import { RegisterPage } from './RegisterPage';

function setup(register = vi.fn().mockResolvedValue(makeUser())) {
  const value: AuthContextValue = { user: null, ready: true, login: vi.fn(), register, logout: vi.fn() };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return { register };
}

async function fill() {
  await userEvent.type(screen.getByLabelText('Full name'), 'Jane Doe');
  await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'Password123');
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterPage', () => {
  it('creates the account and lands on the events page', async () => {
    const { register } = setup();

    await fill();

    expect(register).toHaveBeenCalledWith('Jane Doe', 'jane@example.com', 'Password123');
    expect(await screen.findByText('Home page')).toBeInTheDocument();
  });

  it('lists the server\'s validation problems', async () => {
    setup(vi.fn().mockRejectedValue(new ApiError(400, 'VALIDATION_ERROR', 'The request contains invalid data', [
      { field: 'email', message: 'Enter a valid email address' },
    ])));

    await fill();

    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a valid email address');
  });

  it('explains when the email is already registered', async () => {
    setup(vi.fn().mockRejectedValue(new ApiError(409, 'EMAIL_TAKEN', 'An account with this email already exists')));

    await fill();

    expect(await screen.findByRole('alert')).toHaveTextContent('already exists');
  });
});
