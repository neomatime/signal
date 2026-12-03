import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { EmptyState, Pagination, StatusBadge } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { CHANNELS } from '@/config/channels.config';
import { useDebounce } from '@/hooks/use-debounce';
import { formatDate } from '@/lib/format';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import { useTimeZone } from '@/stores/workspace-store';
import type { ContentStatus } from '@/types/content.types';
import { CONTENT_TYPE_IDS, CONTENT_TYPES } from '../content-meta';
import { ContentRowMenu } from './content-actions';
import { ContentThumb } from './content-thumb';

type StatusFilter = 'active' | ContentStatus | 'all';
const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'active', label: 'All content' },
  { value: 'draft', label: 'Drafts' },
  { value: 'awaiting_approval', label: 'Awaiting approval' },
  { value: 'changes_requested', label: 'Changes requested' },
  { value: 'approved', label: 'Approved' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'published', label: 'Published' },
  { value: 'failed', label: 'Failed' },
  { value: 'archived', label: 'Archived' },
  { value: 'all', label: 'Everything (incl. archived)' },
];
type SortKey = 'updatedAt' | 'title' | 'status';
const PAGE = 8;

/** "Your Content Library" — search, filter, sort, paginate and act on content. */
export function ContentLibrary({ initialStatus = 'active' }: { initialStatus?: StatusFilter }) {
  const navigate = useNavigate();
  const tz = useTimeZone();
  const contents = useContentStore((s) => s.contents);
  const campaigns = useCampaignStore((s) => s.campaigns);
  const [q, setQ] = useState('');
  const query = useDebounce(q, 200).trim().toLowerCase();
  const [status, setStatus] = useState<StatusFilter>(initialStatus);
  const [type, setType] = useState('all');
  const [channel, setChannel] = useState('all');
  const [campaign, setCampaign] = useState('all');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'updatedAt', dir: -1 });
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const list = contents.filter((c) => {
      if (status === 'active' && c.status === 'archived') return false;
      if (status !== 'active' && status !== 'all' && c.status !== status) return false;
      if (type !== 'all' && c.type !== type) return false;
      if (channel !== 'all' && c.channel !== channel) return false;
      if (campaign !== 'all' && (campaign === 'none' ? c.campaignId : c.campaignId !== campaign)) return false;
      if (query && !`${c.title} ${c.summary} ${c.hashtags.join(' ')}`.toLowerCase().includes(query)) return false;
      return true;
    });
    return list.sort((a, b) => (a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0) * sort.dir);
  }, [contents, status, type, channel, campaign, query, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pageCount);
  const visible = rows.slice((current - 1) * PAGE, current * PAGE);
  const filtered = q || type !== 'all' || channel !== 'all' || campaign !== 'all' || status !== 'active';
  const reset = () => {
    setQ('');
    setType('all');
    setChannel('all');
    setCampaign('all');
    setStatus('active');
    setPage(1);
  };
  const toggleSort = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key ? ((s.dir * -1) as 1 | -1) : key === 'updatedAt' ? -1 : 1 }));
  const SortHead = ({ k, children, className }: { k: SortKey; children: string; className?: string }) => (
    <th scope="col" className={className} aria-sort={sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 font-normal hover:text-fg">
        {children}
        {sort.key === k && (sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
      </button>
    </th>
  );

  return (
    <Card className="p-6 sm:p-8">
      <CardHeader
        title="Your Content Library"
        description="Manage and reuse your content."
        action={<Select size="sm" aria-label="Filter by status" value={status} onValueChange={(v) => { setStatus(v as StatusFilter); setPage(1); }} options={STATUS_OPTIONS} triggerClassName="min-w-40" />}
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search content"
            aria-label="Search content"
            className="h-9 w-full rounded-[var(--radius-sm)] border border-line-strong bg-surface-raised pl-9 pr-3 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
          />
        </div>
        <Select size="sm" aria-label="Filter by type" value={type} onValueChange={(v) => { setType(v); setPage(1); }} options={[{ value: 'all', label: 'All types' }, ...CONTENT_TYPE_IDS.map((t) => ({ value: t, label: CONTENT_TYPES[t].label }))]} />
        <Select size="sm" aria-label="Filter by channel" value={channel} onValueChange={(v) => { setChannel(v); setPage(1); }} options={[{ value: 'all', label: 'All channels' }, ...Object.values(CHANNELS).map((c) => ({ value: c.id, label: c.label }))]} />
        <Select size="sm" aria-label="Filter by campaign" value={campaign} onValueChange={(v) => { setCampaign(v); setPage(1); }} options={[{ value: 'all', label: 'All campaigns' }, { value: 'none', label: 'No campaign' }, ...campaigns.map((c) => ({ value: c.id, label: c.name }))]} />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={filtered ? 'No content matches these filters' : 'No content yet'}
          description={filtered ? 'Try a different search or clear the filters.' : 'Create your first piece of content or ask SIGNAL AI for a draft.'}
          action={filtered ? <Button variant="outline" onClick={reset}>Clear filters</Button> : <Button asChild><Link to="/content-studio/new">New content</Link></Button>}
        />
      ) : (
        <div className="-mx-2 mt-6 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <caption className="sr-only">Content library, {rows.length} items</caption>
            <thead>
              <tr className="border-b border-line text-sm text-fg-muted [&_th]:px-2 [&_th]:pb-3 [&_th]:font-normal">
                <SortHead k="title">Title</SortHead>
                <th scope="col">Type</th>
                <SortHead k="status">Status</SortHead>
                <SortHead k="updatedAt">Last updated</SortHead>
                <th scope="col" className="text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr key={c.id} className="group border-b border-line last:border-0 [&_td]:px-2 [&_td]:py-3">
                  <td>
                    <button type="button" onClick={() => navigate(`/content-studio/content/${c.id}`)} className="flex w-full items-center gap-4 text-left">
                      <ContentThumb content={c} className="h-12 w-20 shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] text-fg group-hover:text-accent">{c.title}</span>
                        <span className="block truncate text-sm text-fg-muted">{c.summary || CHANNELS[c.channel].label}</span>
                      </span>
                    </button>
                  </td>
                  <td>
                    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm text-fg">
                      <ChannelIcon channel={c.channel} className="size-4 text-fg-muted" />
                      {c.channel === 'linkedin' && c.type === 'social_post' ? 'LinkedIn Post' : CONTENT_TYPES[c.type].short}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="whitespace-nowrap text-sm text-fg">{formatDate(c.updatedAt, tz)}</td>
                  <td className="text-right">
                    <ContentRowMenu content={c} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-5">
        <Pagination page={current} pageCount={pageCount} onPage={setPage} total={rows.length} label="items" />
      </div>
    </Card>
  );
}
