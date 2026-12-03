import { BarChart3, CalendarDays, Layers, Sparkle } from 'lucide-react';
import { motion } from 'motion/react';
import { reveal } from './reveal';

const FEATURES = [
  { icon: Layers, title: 'Create', body: 'Turn ideas into on-brand content, faster.' },
  { icon: CalendarDays, title: 'Plan', body: 'Organise campaigns and publishing with ease.' },
  { icon: BarChart3, title: 'Measure', body: 'Track performance and turn insight into impact.' },
  { icon: Sparkle, title: 'Automate', body: 'Let your AI agent create, schedule and publish for you.' },
];

export function FeatureStrip() {
  return (
    <section aria-label="What SIGNAL does" className="grid gap-y-8 sm:grid-cols-2 sm:gap-x-8 xl:grid-cols-4 xl:gap-x-0">
      {FEATURES.map((f, i) => (
        <motion.div
          key={f.title}
          variants={reveal}
          custom={0.62 + i * 0.09}
          initial="hidden"
          animate="show"
          className="flex gap-6 xl:justify-center xl:border-l xl:border-white/20 xl:px-8 xl:first:border-l-0 xl:first:pl-0"
        >
          <f.icon className="mt-0.5 size-11 shrink-0 text-white/90" strokeWidth={1.1} aria-hidden />
          <div>
            <h2 className="public-eyebrow text-[0.9rem] font-semibold tracking-[0.28em] text-white">{f.title}</h2>
            <p className="mt-2.5 max-w-[15rem] text-base font-light leading-relaxed text-white/80">{f.body}</p>
          </div>
        </motion.div>
      ))}
    </section>
  );
}
