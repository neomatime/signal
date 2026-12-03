import type { ContentTemplate } from '@/types/content.types';
import type { SeedContext } from './context';

export function seedTemplates(ctx: SeedContext): ContentTemplate[] {
  const t = (id: string, name: string, description: string, type: ContentTemplate['type'], channel: ContentTemplate['channel'], body: string, hashtags: string[]): ContentTemplate => ({
    id, name, description, type, channel, body, hashtags, createdAt: ctx.ago(900), updatedAt: ctx.ago(200),
  });
  return [
    t('tpl_linkedin', 'LinkedIn insight post', 'Hook, insight, proof point and a question.', 'social_post', 'linkedin', '[Hook: one surprising line]\n\n[Insight: what we learned on site]\n\n[Proof point: a verified figure or quote]\n\n[Question to the community]', ['#Mining', '#HIMARK']),
    t('tpl_product', 'Product update', 'Announce a feature with the problem it solves.', 'social_post', 'linkedin', 'New in [product]: [feature].\n\nThe problem: [pain point operators told us about].\nWhat changes: [benefit in one sentence].\n\nSee it in action → [link]', ['#ProductUpdate', '#HIMARK']),
    t('tpl_article', 'Thought-leadership article', 'Long-form structure for an executive point of view.', 'blog_article', 'blog', '# [Title]\n\n## The shift\n[Context]\n\n## What it means for operators\n[Three practical implications]\n\n## Where we go next\n[Call to action]', ['#ThoughtLeadership']),
    t('tpl_newsletter', 'Monthly newsletter', 'Three stories, one number, one invitation.', 'newsletter', 'newsletter', 'This month at HIMARK\n\n1. [Story one]\n2. [Story two]\n3. [Story three]\n\nNumber of the month: [verified figure]\n\nJoin us: [event or link]', []),
    t('tpl_graphic', 'Instagram visual caption', 'Short caption for a strong image.', 'social_graphic', 'instagram', '[One-line caption]\n\n[Context in two sentences]', ['#LookAgain', '#MiningLife']),
    t('tpl_announcement', 'Corporate announcement', 'Formal announcement — requires approval.', 'announcement', 'linkedin', 'HIMARK today announced [news].\n\n[Quote from spokesperson]\n\n[Background paragraph]', ['#HIMARK']),
  ];
}
