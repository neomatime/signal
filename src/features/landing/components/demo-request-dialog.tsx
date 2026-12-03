import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field, Input, Textarea } from '@/components/ui/input';
import { sleep } from '@/lib/utils';

const demoSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(80),
  email: z.string().trim().min(1, 'Enter your work email address.').email('Enter a valid work email address.'),
  organisation: z.string().trim().min(2, 'Enter your organisation’s name.').max(120),
  message: z.string().trim().max(600, 'Keep your message under 600 characters.').optional(),
});
type DemoValues = z.infer<typeof demoSchema>;

/**
 * Simulated demo request. Nothing is sent anywhere — the details stay in this dialog and are
 * discarded when it closes.
 */
export function DemoRequestDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState } = useForm<DemoValues>({ resolver: zodResolver(demoSchema), defaultValues: { name: '', email: '', organisation: '', message: '' } });

  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) window.setTimeout(() => {
      reset();
      setSentTo(null);
    }, 250);
  };

  const submit = handleSubmit(async (v) => {
    await sleep(600);
    setSentTo(v.name.split(' ')[0]);
  });

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      title={sentTo ? 'Request received' : 'Book a demo'}
      description={sentTo ? 'Simulated confirmation — this prototype doesn’t send any information.' : 'Tell us a little about you and we’ll arrange a walkthrough of SIGNAL.'}
      footer={
        sentTo ? (
          <Button onClick={() => close(false)}>Done</Button>
        ) : (
          <>
            <Button variant="outline" onClick={() => close(false)}>Cancel</Button>
            <Button onClick={submit} loading={formState.isSubmitting}>Request Demo</Button>
          </>
        )
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        {sentTo ? (
          <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4 py-2" role="status">
            <CheckCircle2 className="size-7 shrink-0 text-accent" strokeWidth={1.5} />
            <div>
              <p className="text-fg">Thanks, {sentTo}. Your demo request has been recorded.</p>
              <p className="mt-2 text-sm text-fg-muted">This is a demonstration: no email was sent and your details weren’t stored or shared. In the live product, the HIMARK team would contact you to arrange a time.</p>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0 }} onSubmit={submit} noValidate className="space-y-5">
            <Field label="Full name" required error={formState.errors.name?.message}>
              <Input autoComplete="name" {...register('name')} />
            </Field>
            <Field label="Work email address" required error={formState.errors.email?.message}>
              <Input type="email" autoComplete="email" {...register('email')} />
            </Field>
            <Field label="Organisation name" required error={formState.errors.organisation?.message}>
              <Input autoComplete="organization" {...register('organisation')} />
            </Field>
            <Field label="Message" hint="Optional — what would you like to see?" error={formState.errors.message?.message}>
              <Textarea rows={3} {...register('message')} />
            </Field>
            <button type="submit" hidden aria-hidden tabIndex={-1} />
          </motion.form>
        )}
      </AnimatePresence>
    </Dialog>
  );
}
