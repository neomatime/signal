import { BRAND_ASSETS } from '@/config/app.config';
import { useMediaUrl } from '@/hooks/use-media-url';
import { useResolvedTheme } from '@/hooks/use-theme';
import { cn, initials } from '@/lib/utils';

/** Official wordmark — never redrawn. Picks the variant for the current surface. */
export function Wordmark({ className, variant }: { className?: string; variant?: 'black' | 'white' }) {
  const theme = useResolvedTheme();
  const v = variant ?? (theme === 'dark' ? 'white' : 'black');
  return <img src={v === 'white' ? BRAND_ASSETS.wordmarkWhite : BRAND_ASSETS.wordmarkBlack} alt="SIGNAL" className={cn('h-5 w-auto select-none', className)} draggable={false} />;
}

export function BrandIcon({ className, variant, style }: { className?: string; variant?: 'black' | 'white'; style?: React.CSSProperties }) {
  const theme = useResolvedTheme();
  const v = variant ?? (theme === 'dark' ? 'white' : 'black');
  return <img src={v === 'white' ? BRAND_ASSETS.iconWhite : BRAND_ASSETS.iconBlack} alt="" aria-hidden className={cn('h-6 w-auto select-none', className)} style={style} draggable={false} />;
}

/**
 * The icon artwork has transparent padding (the glyph fills ~68% of the file's height).
 * This sizes the *visible glyph* to `size` without altering the supplied file.
 */
export function BrandIconGlyph({ size, variant, className }: { size: string; variant?: 'black' | 'white'; className?: string }) {
  return (
    <span className={cn('relative inline-flex items-center justify-center', className)} style={{ height: size, width: `calc(${size} * 0.82)` }} aria-hidden>
      <BrandIcon variant={variant} className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-[49%]" style={{ height: `calc(${size} * 1.466)` }} />
    </span>
  );
}

/** Four-point SIGNAL AI spark used beside "SIGNAL AI" labels in the approved designs. */
export function Spark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('size-6 text-accent', className)} aria-hidden>
      <path d="M12 1.5c.5 5.6 4.9 10 10.5 10.5-5.6.5-10 4.9-10.5 10.5C11.5 16.9 7.1 12.5 1.5 12 7.1 11.5 11.5 7.1 12 1.5z" fill="currentColor" />
    </svg>
  );
}

/** Prefix for avatars uploaded to IndexedDB (e.g. `idb:media_123`). Static paths are used as-is. */
export const IDB_AVATAR_PREFIX = 'idb:';

export function Avatar({ name, src: raw, className, size = 40 }: { name: string; src?: string | null; className?: string; size?: number }) {
  const isIdb = !!raw?.startsWith(IDB_AVATAR_PREFIX);
  const src = useMediaUrl(isIdb ? raw!.slice(IDB_AVATAR_PREFIX.length) : null, isIdb ? null : (raw ?? null));
  return src ? (
    <img src={src} alt={name} width={size} height={size} style={{ width: size, height: size }} className={cn('shrink-0 rounded-full object-cover', className)} />
  ) : (
    <span
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-clay font-medium text-deep-vermilion', className)}
      aria-label={name}
      role="img"
    >
      {initials(name)}
    </span>
  );
}

/**
 * Abstract peach/clay dune ribbons — the soft imagery used in hero panels of the approved designs.
 * Pure SVG so it stays crisp and light.
 */
export function DuneArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMaxYMid slice" className={cn('pointer-events-none select-none', className)} aria-hidden>
      <defs>
        <linearGradient id="dune-a" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#F2D8CF" stopOpacity="0" />
          <stop offset="0.45" stopColor="#F4BFAE" stopOpacity="0.85" />
          <stop offset="1" stopColor="#E9967D" />
        </linearGradient>
        <linearGradient id="dune-b" x1="0" y1="1" x2="1" y2="0.1">
          <stop offset="0" stopColor="#F7E3DB" stopOpacity="0" />
          <stop offset="0.6" stopColor="#F2C9BA" />
          <stop offset="1" stopColor="#D9785C" />
        </linearGradient>
        <linearGradient id="dune-c" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBEDE7" stopOpacity="0" />
          <stop offset="1" stopColor="#F0B39F" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path d="M60 260C170 230 250 150 300 60 330 10 370-5 400-10V260H60Z" fill="url(#dune-c)" />
      <path d="M120 260C220 235 290 170 330 90 355 40 380 20 400 12V260H120Z" fill="url(#dune-a)" />
      <path d="M210 260C290 240 345 190 372 120 386 85 394 70 400 64V260H210Z" fill="url(#dune-b)" />
      <g stroke="#ffffff" strokeOpacity="0.18" strokeWidth="0.6" fill="none">
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M${150 + i * 12} 260C${240 + i * 8} ${238 - i * 3} ${300 + i * 5} ${178 - i * 4} ${336 + i * 4} ${96 - i * 3}`} />
        ))}
      </g>
    </svg>
  );
}
