import { Link } from 'react-router-dom';
import { btn } from '../components/ui';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-24 text-center sm:px-6">
      <p className="bg-gradient-to-br from-brand to-stub bg-clip-text text-8xl font-extrabold text-transparent" aria-hidden="true">404</p>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Page not found</h1>
      <p className="mt-3 text-ink-soft">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className={`${btn.primary} mt-8`}>Back to home</Link>
    </main>
  );
}
