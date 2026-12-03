import { AnimatePresence, motion } from 'motion/react';
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PublicFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: ReactNode;
  error?: string;
  trailing?: ReactNode;
}

/** Transparent, integrated field for the dark sign-in page. The label is visually hidden but always present. */
export const PublicField = forwardRef<HTMLInputElement, PublicFieldProps>(({ label, icon, error, trailing, className, id: idProp, ...props }, ref) => {
  const autoId = useId();
  const id = idProp ?? autoId;
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="public-field flex h-[clamp(56px,7vh,66px)] items-center gap-4 rounded-[6px] px-6" data-invalid={error ? 'true' : undefined}>
        <span className="text-white/90 [&_svg]:size-6 [&_svg]:stroke-[1.4]" aria-hidden>
          {icon}
        </span>
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn('h-full min-w-0 flex-1 bg-transparent text-[clamp(1rem,1.15vw,1.125rem)] text-white outline-none', className)}
          {...props}
        />
        {trailing}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            key={error}
            id={errorId}
            role="alert"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden pt-2 text-left text-sm text-[var(--public-error)]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
});
PublicField.displayName = 'PublicField';
