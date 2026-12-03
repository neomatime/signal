import type { ContentType } from '@/types/content.types';

export const CONTENT_TYPES: Record<ContentType, { label: string; short: string }> = {
  social_post: { label: 'Social media post', short: 'Post' },
  blog_article: { label: 'Blog article', short: 'Article' },
  newsletter: { label: 'Newsletter', short: 'Newsletter' },
  social_graphic: { label: 'Social graphic', short: 'Graphic' },
  campaign_copy: { label: 'Campaign copy', short: 'Campaign' },
  announcement: { label: 'Corporate announcement', short: 'Announcement' },
};

export const CONTENT_TYPE_IDS = Object.keys(CONTENT_TYPES) as ContentType[];
