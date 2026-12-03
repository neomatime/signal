import { Bell, CalendarClock, CircleAlert, Eye, Megaphone, Sparkles, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useNotificationStore } from '@/stores/notification-store';
import type { NotificationKind } from '@/types/notification.types';

const ICONS: Record<NotificationKind, React.ReactNode> = {
  approval: <Eye />,
  schedule: <CalendarClock />,
  agent: <Sparkles />,
  failure: <CircleAlert />,
  campaign: <Megaphone />,
  system: <Info />,
};

export function NotificationDropdown() {
  const navigate = useNavigate();
  const notifications = useNotificationStore((s) => s.notifications);
  const { markRead, markAllRead, clearEligible, clearOne } = useNotificationStore.getState();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <DropdownMenu
      label="Notifications"
      contentClassName="w-[min(92vw,400px)] p-0"
      trigger={
        <button type="button" className="relative flex size-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-muted" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
          <Bell className="size-[22px]" strokeWidth={1.5} />
          <AnimatePresence>
            {unread > 0 && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-2 top-1.5 size-2.5 rounded-full border-2 border-bg bg-accent" aria-hidden />}
          </AnimatePresence>
        </button>
      }
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="type-label">Notifications</p>
            <div className="flex gap-3 text-xs">
              <button type="button" className="text-fg-muted hover:text-fg disabled:opacity-40" onClick={markAllRead} disabled={unread === 0}>
                Mark all read
              </button>
              <button type="button" className="text-fg-muted hover:text-fg" onClick={clearEligible} title="Approval requests stay until they are resolved">
                Clear
              </button>
            </div>
          </div>
          <ul className="scrollbar-thin max-h-[420px] overflow-y-auto py-1">
            <AnimatePresence initial={false}>
              {notifications.length === 0 && <li className="px-4 py-10 text-center text-sm text-fg-muted">You’re all caught up.</li>}
              {notifications.map((n) => (
                <motion.li key={n.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      markRead(n.id);
                      if (n.href) {
                        close();
                        navigate(n.href);
                      }
                    }}
                    className={cn('flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted', !n.read && 'bg-surface-accent/60')}
                  >
                    <span className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted [&_svg]:size-4', n.kind === 'failure' ? 'text-danger' : 'text-fg-muted')}>{ICONS[n.kind]}</span>
                    <span className="min-w-0 flex-1 pr-5">
                      <span className="flex items-center gap-2 text-sm text-fg">
                        {n.title}
                        {!n.read && <span className="size-1.5 rounded-full bg-accent" aria-label="Unread" />}
                      </span>
                      <span className="mt-0.5 block text-xs text-fg-muted">{n.body}</span>
                      <span className="mt-1 block text-[11px] text-fg-subtle">{formatRelative(n.createdAt)}</span>
                    </span>
                  </button>
                  {n.clearable && (
                    <button type="button" onClick={() => clearOne(n.id)} className="absolute right-3 top-3 rounded p-1 text-fg-subtle opacity-0 transition-opacity hover:bg-surface-muted hover:text-fg focus:opacity-100 group-hover:opacity-100" aria-label={`Dismiss ${n.title}`}>
                      <X className="size-3.5" />
                    </button>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </DropdownMenu>
  );
}
