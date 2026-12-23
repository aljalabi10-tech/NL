import { useState } from 'react';
import type { Venue } from '../types';

const THEME_STYLES: Record<
  Venue['themeVariant'],
  { gradient: string; accent: string; line: string }
> = {
  plum: {
    gradient: 'from-[#2A0B3D] via-[#1B0928] to-[#0D0614]',
    accent: '#E5B466',
    line: 'rgba(229,180,102,0.28)',
  },
  emerald: {
    gradient: 'from-[#0C3529] via-[#0B241E] to-[#071312]',
    accent: '#7FD6B0',
    line: 'rgba(127,214,176,0.28)',
  },
  amber: {
    gradient: 'from-[#3D220D] via-[#241309] to-[#0F0908]',
    accent: '#F0AE5B',
    line: 'rgba(240,174,91,0.3)',
  },
  indigo: {
    gradient: 'from-[#181743] via-[#12102C] to-[#080614]',
    accent: '#D8BA7D',
    line: 'rgba(216,186,125,0.28)',
  },
};

interface VenueArtProps {
  variant: Venue['themeVariant'];
  imageUrl?: string;
  alt?: string;
  title?: string;
  subtitle?: string;
  className?: string;
  aspect?: 'card' | 'hero' | 'thumb';
}

/** High-resolution photography surface with zero-broken-image SVG fallback and measured contrast scrim */
export function VenueArt({
  variant,
  imageUrl,
  alt,
  title,
  subtitle,
  className = '',
  aspect = 'card',
}: VenueArtProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const style = THEME_STYLES[variant];
  const heightCls =
    aspect === 'hero'
      ? 'min-h-[280px] md:min-h-[380px]'
      : aspect === 'thumb'
        ? 'h-20 w-24 shrink-0'
        : 'aspect-[16/10]';

  const showImage = Boolean(imageUrl) && !imgFailed;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${style.gradient} ${heightCls} ${className}`}
    >
      {showImage ? (
        <img
          src={imageUrl}
          alt={alt || title || 'Luxury nightlife setting'}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 400 260"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`glow-${variant}`} cx="78%" cy="18%" r="65%">
              <stop offset="0%" stopColor={style.accent} stopOpacity="0.28" />
              <stop offset="100%" stopColor={style.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="260" fill={`url(#glow-${variant})`} />
          <g stroke={style.line} strokeWidth="1" fill="none">
            <path d="M200 24 L230 100 L306 130 L230 160 L200 236 L170 160 L94 130 L170 100 Z" opacity="0.55" />
            <circle cx="200" cy="130" r="64" opacity="0.35" />
            <circle cx="200" cy="130" r="98" opacity="0.18" />
          </g>
        </svg>
      )}

      {/* Measured contrast scrim for crisp overlay typography */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/30 to-transparent" />

      {(title || subtitle) && aspect !== 'thumb' && (
        <div className="relative z-10 flex h-full flex-col justify-end p-5">
          {subtitle && (
            <p className="text-xs font-medium tracking-wide text-[#F4DFB0]">{subtitle}</p>
          )}
          {title && (
            <p className="mt-1 font-display text-xl font-bold tracking-tight text-white">
              {title}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
