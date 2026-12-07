import type { ReactNode } from 'react';
import { Breadcrumb, Eyebrow } from './primitives';

export function PageIntro({ trail, eyebrow, title, lede, children }: { trail: { label: string; to?: string }[]; eyebrow: string; title: string; lede?: string; children?: ReactNode }) {
  return (
    <section aria-labelledby="page-title" className="mk-container pb-[clamp(2rem,4vw,3.5rem)] pt-6">
      <Breadcrumb trail={trail} />
      <div className="mt-[clamp(2rem,5vw,4rem)] max-w-3xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 id="page-title" className="mk-display mk-h1 mt-7">{title}</h1>
        {lede && <p className="mk-lede mt-6">{lede}</p>}
      </div>
      {children}
    </section>
  );
}
