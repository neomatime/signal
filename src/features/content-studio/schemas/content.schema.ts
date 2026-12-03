import { z } from 'zod';
import { CHANNELS } from '@/config/channels.config';
import { splitList } from '@/lib/utils';

export const contentSchema = z
  .object({
    title: z.string().trim().min(3, 'Add a title of at least 3 characters.').max(120, 'Keep the title under 120 characters.'),
    summary: z.string().trim().max(160, 'Keep the summary under 160 characters.'),
    type: z.enum(['social_post', 'blog_article', 'newsletter', 'social_graphic', 'campaign_copy', 'announcement']),
    channel: z.enum(['linkedin', 'instagram', 'x', 'youtube', 'facebook', 'blog', 'newsletter']),
    body: z.string().trim().min(10, 'Write at least a sentence (10 characters).'),
    hashtags: z.string().refine((v) => splitList(v.replace(/\s+/g, ',')).every((t) => /^#?[\p{L}\p{N}_]+$/u.test(t)), 'Hashtags may only contain letters, numbers and underscores.'),
    campaignId: z.string(),
    thumbnail: z.string(),
    sensitiveCategory: z.string(),
    requiresApproval: z.boolean(),
  })
  .superRefine((v, ctx) => {
    const limit = CHANNELS[v.channel].captionLimit;
    if (v.body.length > limit) ctx.addIssue({ code: 'custom', path: ['body'], message: `${CHANNELS[v.channel].label} allows up to ${limit.toLocaleString()} characters (currently ${v.body.length.toLocaleString()}).` });
  });

export type ContentFormValues = z.infer<typeof contentSchema>;

export const parseHashtags = (v: string) =>
  splitList(v.replace(/\s+/g, ','))
    .map((t) => (t.startsWith('#') ? t : `#${t}`))
    .filter((t, i, arr) => arr.indexOf(t) === i);
