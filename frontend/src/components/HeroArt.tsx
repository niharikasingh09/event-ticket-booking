/** Decorative stack of tilted tickets for the home page banner. */
export function HeroArt() {
  const ticket = (x: number, y: number, rot: number, from: string, to: string, id: string) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="250" height="130" rx="18" fill={`url(#${id})`} />
      <circle cx="170" cy="-1" r="11" fill="#2a1a78" />
      <circle cx="170" cy="131" r="11" fill="#2a1a78" />
      <line x1="170" y1="14" x2="170" y2="116" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="5 6" />
      <rect x="22" y="26" width="104" height="12" rx="6" fill="#fff" fillOpacity="0.85" />
      <rect x="22" y="50" width="76" height="8" rx="4" fill="#fff" fillOpacity="0.5" />
      <rect x="22" y="94" width="52" height="16" rx="8" fill="#fff" fillOpacity="0.28" />
      <g fill="#fff" fillOpacity="0.8">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={188 + i * 8} y={34} width={i % 2 ? 3 : 5} height={62} />)}
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 420 380" className="w-full max-w-md drop-shadow-2xl" aria-hidden="true">
      {ticket(90, 10, 8, '#fbbf24', '#f97316', 'ha1')}
      {ticket(40, 120, -7, '#6d28d9', '#c026d3', 'ha2')}
      {ticket(110, 235, 4, '#d6194f', '#fb7185', 'ha3')}
    </svg>
  );
}
