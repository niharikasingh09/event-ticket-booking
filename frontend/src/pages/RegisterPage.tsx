import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { AuthShell } from '../components/AuthShell';
import { btn, input, labelText } from '../components/ui';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { describeError } from '../lib/format';

export function RegisterPage() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(form.name, form.email, form.password);
      navigate('/', { replace: true });
    } catch (e) {
      setError(describeError(e));
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Your seat is waiting" intro="Create an account to book tickets for concerts, conferences, matches and more.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelText}>Full name</label>
          <input id="name" autoComplete="name" required value={form.name} onChange={set('name')} className={input} />
        </div>
        <div>
          <label htmlFor="email" className={labelText}>Email</label>
          <input id="email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} className={input} />
        </div>
        <div>
          <label htmlFor="password" className={labelText}>Password</label>
          <input id="password" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={set('password')} className={input} aria-describedby="pw-hint" />
          <p id="pw-hint" className="mt-1.5 text-xs text-ink-soft">At least 8 characters.</p>
        </div>
        {error && <p role="alert" className="rounded-lg bg-rose/10 px-3 py-2 text-sm text-rose">{error}</p>}
        <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="text-center text-sm text-ink-soft">
          Already registered? <Link to="/login" className="font-semibold text-stub underline underline-offset-2">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
