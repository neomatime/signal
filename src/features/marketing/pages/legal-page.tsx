import { Breadcrumb } from '../components/primitives';
import { useSeo } from '../lib/use-seo';

type Kind = 'privacy' | 'terms';

const COPY: Record<Kind, { title: string; description: string; intro: string; sections: { h: string; p: string }[] }> = {
  privacy: {
    title: 'Privacy',
    description: 'How the SIGNAL prototype handles information: what it keeps, where, and what it never sends.',
    intro: 'SIGNAL is a functional prototype. A formal privacy policy has not been published, and this page is a plain description of how the prototype behaves today, not a legal document.',
    sections: [
      { h: 'Information you enter', p: 'The sign-in and the demo request are simulated. Whatever you type into them is not sent to a server and is not stored beyond the open dialog or session.' },
      { h: 'Data in the workspace', p: 'The demonstration workspace keeps its data in your own browser (local storage and IndexedDB). It is demonstration data, it never leaves your device, and clearing your browser data removes it.' },
      { h: 'Cookies and tracking', p: 'This site does not include analytics or advertising trackers. Our hosting provider may keep standard server logs of requests.' },
      { h: 'Questions', p: 'To raise a privacy question, book a demo and ask the HIMARK team.' },
    ],
  },
  terms: {
    title: 'Terms',
    description: 'Terms of use for the SIGNAL prototype: what it is, how to use it, and what it does not promise.',
    intro: 'Formal terms of service have not been published. Until they are, please treat SIGNAL as a demonstration.',
    sections: [
      { h: 'A prototype', p: 'SIGNAL is a functional prototype built to show how the product works. Integrations, publishing, AI assistance and billing are simulated.' },
      { h: 'Use of the demonstration', p: 'Explore it freely. Please do not enter real credentials, personal data or confidential information; the prototype is not a secure place to keep them.' },
      { h: 'No commitments', p: 'Nothing on this site is an offer, a price, a service level or a guarantee of what a future release will include.' },
      { h: 'Ownership', p: 'SIGNAL is a HIMARK product. Brand names and marks belong to their owners.' },
    ],
  },
};

export default function LegalPage({ kind }: { kind: Kind }) {
  const c = COPY[kind];
  useSeo({ title: `${c.title} — SIGNAL.`, description: c.description, path: `/${kind}` });
  return (
    <article className="mk-container max-w-[52rem] py-[clamp(1.5rem,4vw,3rem)]">
      <Breadcrumb trail={[{ label: 'SIGNAL', to: '/' }, { label: c.title }]} />
      <h1 className="mk-display mk-h1 mt-10">{c.title}</h1>
      <p className="mk-lede mt-5">{c.intro}</p>
      <div className="mt-10 space-y-8 pb-16">
        {c.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-xl font-medium text-fg">{s.h}</h2>
            <p className="mt-2 leading-relaxed text-fg-muted">{s.p}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
