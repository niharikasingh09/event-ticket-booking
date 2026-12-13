import { useId, type ReactNode } from 'react';
import { getCategoryTheme, type PosterPattern } from '../lib/categoryTheme';
import { photoUrl } from '../lib/photos';

const white = (opacity: number) => ({ fill: '#fff', fillOpacity: opacity });

/** Simple geometric artwork per category, drawn in translucent white over the gradient. */
function Pattern({ kind, uid }: { kind: PosterPattern; uid: string }) {
  switch (kind) {
    case 'bars': {
      const heights = [40, 70, 55, 95, 60, 110, 80, 50, 100, 65, 85, 45, 75, 105, 58, 90];
      return (
        <g {...white(0.18)}>
          {heights.map((h, i) => <rect key={i} x={i * 26 + 6} y={220 - h} width="14" height={h} rx="7" />)}
        </g>
      );
    }
    case 'dots':
      return (
        <>
          <defs>
            <pattern id={uid} width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.8" {...white(0.35)} /></pattern>
          </defs>
          <rect width="420" height="220" fill={`url(#${uid})`} />
        </>
      );
    case 'rings':
      return (
        <g fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="3">
          {[40, 80, 120, 170].map((r) => <circle key={r} cx="330" cy="150" r={r} />)}
          <line x1="330" y1="-20" x2="330" y2="260" />
        </g>
      );
    case 'curtain':
      return (
        <>
          <defs>
            <pattern id={uid} width="44" height="220" patternUnits="userSpaceOnUse"><rect width="22" height="220" {...white(0.12)} /></pattern>
          </defs>
          <rect width="420" height="220" fill={`url(#${uid})`} />
        </>
      );
    case 'confetti':
      return (
        <g {...white(0.3)}>
          {[[40, 40, 7], [120, 150, 5], [210, 60, 8], [300, 170, 6], [360, 50, 7], [70, 190, 6], [250, 120, 4], [180, 195, 5]].map(([x, y, r], i) =>
            i % 2 ? <circle key={i} cx={x} cy={y} r={r} /> : <rect key={i} x={x} y={y} width={r * 2} height={r * 1.2} rx="2" transform={`rotate(${i * 25} ${x} ${y})`} />,
          )}
        </g>
      );
    case 'diagonal':
      return (
        <>
          <defs>
            <pattern id={uid} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="26" {...white(0.14)} /></pattern>
          </defs>
          <rect width="420" height="220" fill={`url(#${uid})`} />
        </>
      );
    case 'smile':
      return (
        <>
          <defs>
            <pattern id={uid} width="52" height="52" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="9" {...white(0.14)} /></pattern>
          </defs>
          <rect width="420" height="220" fill={`url(#${uid})`} />
          <path d="M250 120 Q320 190 390 120" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="9" strokeLinecap="round" />
        </>
      );
    default:
      return (
        <g fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="3">
          {[110, 140, 170].map((y) => <path key={y} d={`M0 ${y} Q 105 ${y - 40} 210 ${y} T 420 ${y}`} />)}
        </g>
      );
  }
}

interface EventPosterProps {
  category: string;
  className?: string;
  children?: ReactNode;
}

/** The coloured "poster" behind an event: a category gradient with matching artwork. */
export function EventPoster({ category, className = '', children }: EventPosterProps) {
  const theme = getCategoryTheme(category);
  const uid = `p${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const photo = photoUrl(category);

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundImage: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}>
      {photo ? (
        <>
          <img src={photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          {/* Tint in the category colour so text stays readable and the colour coding survives. */}
          <div className="absolute inset-0 opacity-55 mix-blend-multiply" style={{ backgroundImage: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        </>
      ) : (
        <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice">
          <Pattern kind={theme.pattern} uid={uid} />
        </svg>
      )}
      <div className="relative z-10 size-full">{children}</div>
    </div>
  );
}
