import { Eye, EyeOff, Lock } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { PublicField } from './public-field';

export const PasswordInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { error?: string }>(({ error, ...props }, ref) => {
  const [visible, setVisible] = useState(false);
  return (
    <PublicField
      ref={ref}
      label="Password"
      icon={<Lock />}
      type={visible ? 'text' : 'password'}
      autoComplete="current-password"
      placeholder="Password"
      error={error}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="-mr-2 flex size-10 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={visible ? 'hide' : 'show'} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.14 }} className="flex">
              {visible ? <EyeOff className="size-6" strokeWidth={1.4} /> : <Eye className="size-6" strokeWidth={1.4} />}
            </motion.span>
          </AnimatePresence>
        </button>
      }
      {...props}
    />
  );
});
PasswordInput.displayName = 'PasswordInput';
