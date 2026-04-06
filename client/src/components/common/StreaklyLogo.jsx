import { Link } from 'react-router-dom';

/**
 * Streakly Logo Component
 * A clean, modern SVG logo with an animated flame/streak motif
 * Props:
 *   size: 'sm' | 'md' | 'lg' (default: 'md')
 *   variant: 'full' | 'icon' (default: 'full')
 *   linkTo: string | null (default: null — no link wrapping)
 */
export default function StreaklyLogo({ size = 'md', variant = 'full', linkTo = null }) {
  const sizes = {
    sm: { icon: 32, font: 16, sub: 10 },
    md: { icon: 40, font: 20, sub: 11 },
    lg: { icon: 52, font: 26, sub: 13 },
  };
  const s = sizes[size] || sizes.md;

  const icon = (
    <svg
      width={s.icon}
      height={s.icon}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, filter: 'drop-shadow(0 4px 12px rgba(99,102,241,0.45))' }}
      aria-label="Streakly icon"
    >
      {/* Background pill */}
      <rect width="48" height="48" rx="14" fill="url(#logo-grad)" />

      {/* Streak / lightning bolt path */}
      <path
        d="M27 7L14 27h10l-3 14 17-22H28L31 7z"
        fill="white"
        fillOpacity="0.95"
        strokeLinejoin="round"
      />

      {/* Small accent dot */}
      <circle cx="36" cy="12" r="3.5" fill="white" fillOpacity="0.6" />

      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366f1" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
    </svg>
  );

  const content = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: size === 'lg' ? 16 : 12,
        textDecoration: 'none',
        userSelect: 'none',
      }}
    >
      {icon}
      {variant === 'full' && (
        <div style={{ lineHeight: 1 }}>
          <div
            style={{
              fontWeight: 900,
              fontSize: s.font,
              color: 'var(--text-primary)',
              letterSpacing: '-0.5px',
              fontFamily: "'Inter', sans-serif",
            }}
          >
            Streakly
          </div>
        </div>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link to={linkTo} style={{ textDecoration: 'none' }}>
        {content}
      </Link>
    );
  }

  return content;
}
