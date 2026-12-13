import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeUser } from '../test/fixtures';
import { AuthProvider, useAuth } from './AuthContext';
import { SESSION_EXPIRED_EVENT, tokenStorage } from './tokenStorage';

vi.mock('../api', () => ({ api: { me: vi.fn(), login: vi.fn(), register: vi.fn() } }));
import { api } from '../api';
const mocked = vi.mocked(api);

function Probe() {
  const { user, ready, login, register, logout } = useAuth();
  return (
    <div>
      <p>{ready ? 'ready' : 'checking'}</p>
      <p>{user ? `user:${user.name}` : 'signed-out'}</p>
      <button onClick={() => login('a@b.co', 'pw')}>login</button>
      <button onClick={() => register('Jane', 'a@b.co', 'password1')}>register</button>
      <button onClick={logout}>logout</button>
    </div>
  );
}

const renderProbe = () => render(<AuthProvider><Probe /></AuthProvider>);

beforeEach(() => vi.resetAllMocks());

describe('AuthProvider', () => {
  it('is immediately ready and signed out when no token is stored', async () => {
    renderProbe();

    expect(await screen.findByText('ready')).toBeInTheDocument();
    expect(screen.getByText('signed-out')).toBeInTheDocument();
    expect(mocked.me).not.toHaveBeenCalled();
  });

  it('restores the user from a stored token', async () => {
    tokenStorage.set('stored');
    mocked.me.mockResolvedValue({ user: makeUser({ name: 'Jane Doe' }) });

    renderProbe();

    expect(await screen.findByText('user:Jane Doe')).toBeInTheDocument();
  });

  it('discards a stored token the server no longer accepts', async () => {
    tokenStorage.set('stale');
    mocked.me.mockRejectedValue(new Error('401'));

    renderProbe();

    await waitFor(() => expect(screen.getByText('ready')).toBeInTheDocument());
    expect(screen.getByText('signed-out')).toBeInTheDocument();
    expect(tokenStorage.get()).toBeNull();
  });

  it('stores the token on login and registration, and clears it on logout', async () => {
    mocked.login.mockResolvedValue({ token: 'tok-login', user: makeUser({ name: 'Logged In' }) });
    mocked.register.mockResolvedValue({ token: 'tok-reg', user: makeUser({ name: 'Registered' }) });
    renderProbe();
    await screen.findByText('ready');

    await userEvent.click(screen.getByText('login'));
    expect(await screen.findByText('user:Logged In')).toBeInTheDocument();
    expect(tokenStorage.get()).toBe('tok-login');

    await userEvent.click(screen.getByText('register'));
    expect(await screen.findByText('user:Registered')).toBeInTheDocument();
    expect(tokenStorage.get()).toBe('tok-reg');

    await userEvent.click(screen.getByText('logout'));
    expect(screen.getByText('signed-out')).toBeInTheDocument();
    expect(tokenStorage.get()).toBeNull();
  });

  it('signs out when the API reports an expired session', async () => {
    tokenStorage.set('stored');
    mocked.me.mockResolvedValue({ user: makeUser({ name: 'Jane Doe' }) });
    renderProbe();
    await screen.findByText('user:Jane Doe');

    act(() => {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    });

    expect(screen.getByText('signed-out')).toBeInTheDocument();
  });
});
