/** Shared Tailwind class strings so buttons and inputs look the same everywhere. */
const base =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const btn = {
  primary: `${base} bg-ink text-white hover:bg-stub`,
  gold: `${base} bg-gold text-ink hover:bg-[#ffd15c]`,
  quiet: `${base} border border-mist bg-white text-ink hover:border-ink`,
  danger: `${base} bg-rose text-white hover:bg-[#a3174a]`,
};

export const input =
  'w-full rounded-xl border border-mist bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 hover:border-ink-soft/50';

export const labelText = 'mb-1.5 block text-sm font-medium text-ink';
