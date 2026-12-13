export function Logo({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d6194f" />
          <stop offset="1" stopColor="#5b2fd6" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#logo-grad)" />
      <path d="M8 13h20v3.2a2.3 2.3 0 0 0 0 4.6V24H8v-3.2a2.3 2.3 0 0 0 0-4.6z" fill="#fff" />
      <path d="M22 13v11" stroke="#d6194f" strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );
}
