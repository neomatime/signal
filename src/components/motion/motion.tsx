import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DURATION, EASE, fadeUp, staggerParent } from '@/config/motion.config';
import { cn } from '@/lib/utils';

/** Staggered section reveal on first entry. Children should be <Reveal.Item>. Does not replay on state updates. */
export function Stagger({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'ul' }) {
  const Comp = as === 'ul' ? motion.ul : as === 'section' ? motion.section : motion.div;
  return (
    <Comp variants={staggerParent} initial="hidden" animate="show" className={className}>
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'li' | 'section' }) {
  const Comp = as === 'li' ? motion.li : as === 'section' ? motion.section : motion.div;
  return (
    <Comp variants={fadeUp} className={className}>
      {children}
    </Comp>
  );
}

/** Gently animates a numeric value when it changes. Formatting is applied per frame. */
export function AnimatedNumber({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (reduce || prev.current === value) {
      setDisplay(value);
      prev.current = value;
      return;
    }
    const controls = animate(prev.current, value, { duration: 0.6, ease: EASE.entrance, onUpdate: setDisplay });
    prev.current = value;
    return () => controls.stop();
  }, [value, reduce]);
  return <span className={cn('tabular-nums', className)}>{format(display)}</span>;
}

/** The signature vermilion dot as a subtle processing indicator. */
export function ProcessingDot({ active = true, className, label = 'Processing' }: { active?: boolean; className?: string; label?: string }) {
  return (
    <span className={cn('relative inline-flex size-2.5', className)} role={active ? 'status' : undefined} aria-label={active ? label : undefined}>
      {active && <span className="absolute inset-0 rounded-full bg-accent/30 signal-dot-pulse" style={{ transform: 'scale(1.8)' }} aria-hidden />}
      <span className={cn('relative inline-block size-2.5 rounded-full bg-accent', active && 'signal-dot-pulse')} aria-hidden />
    </span>
  );
}

/** Progressive text reveal for simulated AI responses. Instant when reduced motion is preferred. */
export function TypewriterText({ text, onDone, className, speed = 14 }: { text: string; onDone?: () => void; className?: string; speed?: number }) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(reduce ? text.length : 0);
  const done = count >= text.length;
  useEffect(() => {
    if (reduce) {
      setCount(text.length);
      return;
    }
    const step = Math.max(2, Math.ceil(text.length / 120));
    const id = window.setInterval(() => setCount((c) => Math.min(text.length, c + step)), speed);
    return () => window.clearInterval(id);
  }, [text, reduce, speed]);
  useEffect(() => {
    if (done) onDone?.();
  }, [done, onDone]);
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span className={cn('whitespace-pre-wrap', !done && 'typing-caret')} aria-hidden>
        {text.slice(0, count)}
      </span>
    </span>
  );
}

/** Fades content in once when scrolled into view (charts). */
export function InView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : undefined} transition={{ duration: DURATION.chart, ease: EASE.entrance }} className={className}>
      {children}
    </motion.div>
  );
}
