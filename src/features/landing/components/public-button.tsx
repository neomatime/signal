import { Slot } from '@radix-ui/react-slot';
import { LoaderCircle } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'outline' | 'outline-ink';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-vermilion text-white hover:bg-[#f86a51] active:bg-deep-vermilion shadow-[0_10px_30px_-14px_rgba(240,90,64,0.65)]',
  outline: 'border border-white/70 text-white hover:border-white hover:bg-white/[0.06] active:bg-white/[0.1]',
  // For ivory surfaces.
  'outline-ink': 'border border-carbon/70 text-carbon hover:border-carbon hover:bg-carbon/[0.05] active:bg-carbon/[0.09]',
};

/** Buttons for the dark public pages (the app's Button keeps its ivory styling). */
export const PublicButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; asChild?: boolean; loading?: boolean }>(
  ({ variant = 'primary', asChild, loading, disabled, className, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(
          'relative inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-[var(--radius-sm)] font-medium transition-[background-color,border-color,box-shadow,transform,opacity] duration-300 ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:shrink-0',
          VARIANTS[variant],
          className,
        )}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading && <LoaderCircle className="absolute size-5 animate-spin" aria-hidden />}
            <span className={cn('inline-flex items-center gap-2.5', loading && 'opacity-0')}>{children}</span>
          </>
        )}
      </Comp>
    );
  },
);
PublicButton.displayName = 'PublicButton';
