import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-[var(--dur-hover)] ease-[var(--ease-standard)] active:translate-y-px disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-on-accent type-button hover:bg-[#e14d33] active:bg-deep-vermilion shadow-[0_1px_0_rgba(185,56,36,0.25)]',
        secondary: 'border border-line-strong bg-surface-raised text-fg type-button hover:border-fg/40 hover:bg-surface',
        outline: 'border border-line-strong bg-surface-raised text-fg text-sm font-medium hover:border-fg/40',
        ghost: 'text-fg text-sm font-medium hover:bg-surface-muted',
        subtle: 'bg-surface-muted text-fg text-sm font-medium hover:bg-line',
        danger: 'border border-danger/50 bg-transparent text-danger type-button hover:bg-danger-soft',
        'danger-solid': 'bg-danger text-white type-button hover:opacity-90',
        link: 'text-accent-strong text-sm font-medium underline-offset-4 hover:underline px-0',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4',
        lg: 'h-12 px-6',
        icon: 'h-10 w-10',
        'icon-sm': 'h-8 w-8',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, loading, disabled, children, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {asChild ? (
        children
      ) : (
        <>
          {loading && <LoaderCircle className="absolute size-4 animate-spin" aria-hidden />}
          <span className={cn('inline-flex items-center gap-2', loading && 'opacity-0')}>{children}</span>
        </>
      )}
    </Comp>
  );
});
Button.displayName = 'Button';

export { buttonVariants };
