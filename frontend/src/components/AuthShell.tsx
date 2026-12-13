import type { ReactNode } from 'react';

const perks = [
  'Book in a few taps and see your tickets instantly',
  'Cancel any time before the event starts',
  'Search by city, date, category and price',
];

/** Split-screen frame shared by sign-in and registration: brand panel on the left, form on the right. */
export function AuthShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-5xl overflow-hidden px-4 py-8 sm:px-6 md:grid-cols-2 md:py-14">
      <div className="relative flex flex-col justify-between overflow-hidden rounded-t-3xl bg-gradient-to-br from-navy via-[#3b1a8f] to-brand p-8 text-white md:rounded-l-3xl md:rounded-tr-none md:p-10">
        <div className="pointer-events-none absolute -bottom-20 -right-20 size-72 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-sm text-white/80">{intro}</p>
        </div>
        <ul className="relative mt-8 space-y-3 text-sm">
          {perks.map((perk) => (
            <li key={perk} className="flex items-start gap-3">
              <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 text-gold" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.86-9.64a.75.75 0 1 0-1.22-.88l-3.24 4.5-1.87-1.87a.75.75 0 0 0-1.06 1.06l2.5 2.5a.75.75 0 0 0 1.13-.09l3.76-5.22z" clipRule="evenodd" />
              </svg>
              {perk}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-b-3xl bg-white p-6 shadow-[0_20px_40px_-28px_rgba(27,27,58,0.5)] sm:p-10 md:flex md:flex-col md:justify-center md:rounded-bl-none md:rounded-r-3xl">
        {children}
      </div>
    </main>
  );
}
