import type { BrandAsset } from '@/types/content.types';
import type { SeedContext } from './context';

export function seedBrandAssets(ctx: SeedContext): BrandAsset[] {
  const a = (p: Partial<BrandAsset> & Pick<BrandAsset, 'id' | 'name' | 'category'>): BrandAsset => ({
    description: '', url: null, mediaKey: null, mimeType: null, value: null, tags: [], createdBy: 'u_avery', createdAt: ctx.ago(600), updatedAt: ctx.ago(200), ...p,
  });
  const photo = (id: string, name: string, file: string, tags: string[]) => a({ id, name, category: 'photography', url: `/images/content/${file}.webp`, mimeType: 'image/webp', tags, description: 'Placeholder photography cropped from the approved design references.' });
  return [
    photo('as_haul_truck', 'Haul truck at dawn', 'haul-truck', ['fleet', 'site']),
    photo('as_steel', 'Steel diagonal', 'steel-diagonal', ['abstract', 'industrial']),
    photo('as_ridge', 'Blue ridge', 'blue-ridge', ['landscape']),
    photo('as_trucks', 'Haul trucks pair', 'haul-trucks-pair', ['fleet']),
    photo('as_excavator', 'Excavator site', 'excavator-site', ['site']),
    photo('as_dunes', 'Desert dunes', 'desert-dunes', ['landscape', 'campaign']),
    a({ id: 'as_wordmark_black', name: 'SIGNAL wordmark — black', category: 'logo', url: '/brand/signal-wordmark-black.png', mimeType: 'image/png', tags: ['logo', 'light surfaces'], description: 'Use on light surfaces. Do not alter geometry or the vermilion period.' }),
    a({ id: 'as_wordmark_white', name: 'SIGNAL wordmark — white', category: 'logo', url: '/brand/signal-wordmark-white.png', mimeType: 'image/png', tags: ['logo', 'dark surfaces'], description: 'Use on dark surfaces. The vermilion period is never recoloured.' }),
    a({ id: 'as_icon_black', name: 'SIGNAL icon — black', category: 'logo', url: '/brand/signal-icon-black.png', mimeType: 'image/png', tags: ['icon'] }),
    a({ id: 'as_brand_film', name: 'Brand film 2026 (placeholder)', category: 'video', tags: ['video', 'LOOK AGAIN'], description: 'Video placeholder — upload the final cut to replace.' }),
    a({ id: 'as_guidelines', name: 'Brand guidelines v3', category: 'guidelines', tags: ['guidelines'], description: 'Summary of logo use, colour, typography and photography principles.', value: 'Lead with real places and people. Keep layouts spacious. Use vermilion sparingly as a signal, never as a background flood.' }),
    a({ id: 'as_tpl_post', name: 'Approved LinkedIn post layout', category: 'template', url: '/images/content/sand-ridge.webp', mimeType: 'image/webp', tags: ['template'] }),
    a({ id: 'as_graphic_stat', name: 'Statistic card graphic', category: 'graphic', url: '/images/content/peach-dunes.webp', mimeType: 'image/webp', tags: ['graphic'] }),
    a({ id: 'as_colours', name: 'Signal Frequency palette', category: 'colour', value: '#F05A40, #17191F, #F7F5F0, #FFFFFF, #F2D8CF, #686B73, #B93824', tags: ['colour'] }),
    a({ id: 'as_tone', name: 'Tone of voice', category: 'tone', value: 'Confident, conversational and grounded. Plain language over jargon. Evidence before adjectives.', tags: ['voice'] }),
    a({ id: 'as_messaging', name: 'Corporate messaging pillars', category: 'messaging', value: 'Safer operations · Smarter decisions · Stronger communities. Never imply guarantees about safety or environmental outcomes.', tags: ['messaging'] }),
  ];
}
