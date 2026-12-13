import type { ReactNode } from 'react';

/** Two-column frame shared by the sign-in and registration pages. */
export function AuthShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
      <div>
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-md text-lg text-ink-soft">{intro}</p>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-[0_1px_0_var(--color-mist),0_20px_40px_-28px_rgba(21,26,61,0.5)] sm:p-8">{children}</div>
    </main>
  );
}
