import { ArrowRight, Pencil, Save, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ProcessingDot } from '@/components/motion/motion';
import { Spark } from '@/components/shared/brand';
import { ChannelLabel } from '@/components/shared/channel-icon';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Textarea } from '@/components/ui/input';
import { DURATION, EASE } from '@/config/motion.config';
import { usePermissions } from '@/hooks/use-permissions';
import { detectSensitiveCategory, MANDATORY_CATEGORIES } from '@/lib/approval';
import { toast, withToast } from '@/lib/toast';
import { agentService, contentService } from '@/services';
import type { GeneratedDraft } from '@/types/agent.types';

const CHIPS = ['LinkedIn Post', 'Industry Insight', 'Product Update', 'Thought Leadership', 'Campaign Idea'];

/** "What would you like to create?" — generates an editable, simulated AI draft. */
export function AiComposer() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);

  const generate = async (preset?: string) => {
    setBusy(true);
    try {
      setDraft(await agentService.generateDraft(prompt, preset));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not generate a draft.');
    } finally {
      setBusy(false);
    }
  };

  const save = async (open: boolean) => {
    if (!draft) return;
    const category = detectSensitiveCategory(`${draft.title} ${draft.body}`);
    const created = await withToast(
      () =>
        contentService.create(
          { title: draft.title, summary: 'Generated with SIGNAL AI', type: draft.type, channel: draft.channel, body: draft.body, hashtags: draft.hashtags, assetIds: [], mediaKeys: [], thumbnail: '/images/content/sand-ridge.webp', campaignId: null, requiresApproval: !!category, sensitiveCategory: category },
          'ai_assistant',
        ),
      'Draft saved to your library',
      { description: category ? `Flagged “${MANDATORY_CATEGORIES[category].label}” — human approval will be required.` : undefined },
    );
    if (created) {
      setDraft(null);
      setPrompt('');
      if (open) navigate(`/content-studio/content/${created.id}/edit`);
    }
  };

  return (
    <Card className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[200px_1fr] lg:gap-8">
      <div className="lg:border-r lg:border-line lg:pr-8">
        <Spark className="size-8 text-accent" />
        <p className="type-label mt-4 text-fg">SIGNAL AI</p>
        <p className="mt-2 text-sm text-fg-muted">Generate ideas, create content and get it ready to publish.</p>
      </div>
      <div className="min-w-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void generate();
          }}
          className="relative"
        >
          <label htmlFor="ai-prompt" className="sr-only">
            What would you like to create?
          </label>
          <input
            id="ai-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="What would you like to create?"
            disabled={!can('content.create')}
            className="h-14 w-full rounded-full border border-line-strong bg-surface-raised pl-6 pr-16 text-base text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none disabled:opacity-50"
          />
          <Button type="submit" size="icon" variant="subtle" className="absolute right-2 top-2 rounded-full" aria-label="Generate draft" disabled={busy || !prompt.trim()}>
            {busy ? <ProcessingDot /> : <ArrowRight className="size-5" />}
          </Button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2.5" role="group" aria-label="Quick prompts">
          {CHIPS.map((c) => (
            <button
              key={c}
              type="button"
              disabled={busy || !can('content.create')}
              onClick={() => generate(c)}
              className="rounded-[var(--radius-sm)] border border-line-strong px-4 py-2 text-sm text-fg transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
            >
              {c}
            </button>
          ))}
        </div>
        {!can('content.create') && <p className="mt-3 text-xs text-fg-muted">Your role cannot create content.</p>}
        <AnimatePresence>
          {draft && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto', transition: { duration: DURATION.dropdown, ease: EASE.entrance } }}
              exit={{ opacity: 0, height: 0, transition: { duration: DURATION.small } }}
              className="overflow-hidden"
            >
              <div className="mt-6 space-y-4 rounded-[var(--radius-md)] border border-line bg-surface-muted/50 p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-fg-muted">
                    Simulated AI draft · <ChannelLabel channel={draft.channel} className="inline-flex" /> · review before use
                  </p>
                  <Button variant="ghost" size="icon-sm" aria-label="Discard draft" onClick={() => setDraft(null)}>
                    <X className="size-4" />
                  </Button>
                </div>
                <Field label="Title">
                  <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                </Field>
                <Field label="Draft">
                  <Textarea rows={7} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
                </Field>
                {draft.hashtags.length > 0 && <p className="text-sm text-info">{draft.hashtags.join(' ')}</p>}
                <div className="flex flex-wrap justify-end gap-3">
                  <Button variant="outline" onClick={() => save(false)}>
                    <Save className="size-4" /> Save draft
                  </Button>
                  <Button onClick={() => save(true)}>
                    <Pencil className="size-4" /> Open in editor
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
