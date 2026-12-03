import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CircleAlert, Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PublicButton } from '@/features/landing/components/public-button';
import { reveal } from '@/features/landing/components/reveal';
import { useAuthentication } from '../hooks/use-authentication';
import { loginSchema, type LoginValues } from '../schemas/login.schema';
import { MicrosoftSignIn } from './microsoft-sign-in';
import { PasswordInput } from './password-input';
import { PublicField } from './public-field';

export function LoginForm({ onAuthenticated, locked }: { onAuthenticated: () => void; locked: boolean }) {
  const { signIn, signInWithMicrosoft } = useAuthentication();
  const [authError, setAuthError] = useState<string | null>(null);
  const { register, handleSubmit, formState, setFocus } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const busy = formState.isSubmitting || locked;

  const submit = handleSubmit(async (v) => {
    setAuthError(null);
    try {
      await signIn(v);
      onAuthenticated();
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : 'Sign-in failed. Please try again.');
      setFocus('password');
    }
  });

  return (
    <motion.div variants={reveal} custom={0.3} initial="hidden" animate="show" className="mt-[clamp(2rem,6vh,3.5rem)] w-full">
      <form onSubmit={submit} noValidate aria-label="Sign in" className="space-y-[clamp(1rem,2.6vh,1.6rem)]">
        <PublicField label="Email address" icon={<Mail />} type="email" autoComplete="email" inputMode="email" placeholder="Email address" error={formState.errors.email?.message} disabled={busy} {...register('email', { onChange: () => setAuthError(null) })} />
        <PasswordInput error={formState.errors.password?.message} disabled={busy} {...register('password', { onChange: () => setAuthError(null) })} />

        <AnimatePresence initial={false}>
          {authError && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              className="overflow-hidden"
            >
              <p className="flex items-start gap-3 rounded-[6px] border border-[var(--public-error)]/40 bg-[var(--public-error)]/[0.07] px-4 py-3 text-left text-sm text-[var(--public-error)]">
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                {authError}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <PublicButton type="submit" loading={formState.isSubmitting} disabled={locked} className="group h-[clamp(56px,7vh,64px)] w-full text-[clamp(1rem,1.2vw,1.2rem)] font-medium uppercase tracking-[0.32em]">
          Sign in <ArrowRight className="size-6 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={1.5} />
        </PublicButton>
      </form>

      <div className="my-[clamp(1.5rem,4vh,2.5rem)] flex items-center gap-8 text-sm tracking-[0.12em] text-white/65" role="separator" aria-label="or">
        <span className="h-px flex-1 bg-white/20" />
        OR
        <span className="h-px flex-1 bg-white/20" />
      </div>

      <MicrosoftSignIn
        disabled={busy}
        onContinue={async () => {
          await signInWithMicrosoft();
          onAuthenticated();
        }}
      />

      <p className="mt-6 text-center text-xs text-white/55">Demonstration sign-in — any email and a password of 8+ characters. Nothing is sent or stored.</p>
    </motion.div>
  );
}
