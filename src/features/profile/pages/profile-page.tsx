import { zodResolver } from '@hookform/resolvers/zod';
import { Bell, Building2, Calendar, Camera, ChevronRight, Globe, KeyRound, Laptop, Lock, Mail, MapPin, MessageCircle, Megaphone, Pencil, Phone, ShieldCheck, Sun, User, Users } from 'lucide-react';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { AreaChart } from '@/components/charts/charts';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { Avatar, DuneArt, IDB_AVATAR_PREFIX } from '@/components/shared/brand';
import { ConfirmDialog, EmptyState, SimulatedNote } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, SectionLabel } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Drawer } from '@/components/ui/drawer';
import { Field, Input } from '@/components/ui/input';
import { Badge, Switch } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { LANGUAGES } from '@/config/app.config';
import { PERMISSION_LABELS, ROLES } from '@/config/permissions.config';
import { ActivityList } from '@/features/overview/components/overview-panels';
import { usePermissions } from '@/hooks/use-permissions';
import { useTodayKey } from '@/hooks/use-shared-data';
import { formatDateKey, formatRelative } from '@/lib/format';
import { deleteMedia, saveMedia, validateUpload } from '@/lib/storage/media-db';
import { toast, withToast } from '@/lib/toast';
import { workspaceService } from '@/services';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import { useIntegrationStore } from '@/stores/integration-store';
import { useNotificationStore } from '@/stores/notification-store';
import { useUserStore } from '@/stores/user-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { CalendarViewPreference, PersonalNotificationPreferences, ThemePreference, UserPreferences } from '@/types/user.types';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(80),
  title: z.string().trim().min(2, 'Enter your job title.').max(80),
  department: z.string().trim().min(2, 'Enter your team.').max(60),
  phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/, 'Use digits, spaces, +, ( ) and - only.'),
  location: z.string().trim().max(80),
});
type ProfileForm = z.infer<typeof profileSchema>;

const NOTIFICATION_ROWS: { key: keyof PersonalNotificationPreferences; icon: ReactNode; label: string; hint: string }[] = [
  { key: 'campaignUpdates', icon: <Megaphone />, label: 'Campaign updates', hint: 'Progress, approvals and key changes' },
  { key: 'contentActivity', icon: <MessageCircle />, label: 'Content activity', hint: 'Mentions, comments and draft updates' },
  { key: 'calendarReminders', icon: <Calendar />, label: 'Calendar reminders', hint: 'Upcoming deadlines and scheduled posts' },
  { key: 'approvalRequests', icon: <Bell />, label: 'Approval requests', hint: 'Content waiting for your review' },
];

export default function ProfilePage() {
  const user = useUserStore((s) => s.user);
  const prefs = useUserStore((s) => s.preferences);
  const sessions = useUserStore((s) => s.sessions);
  const member = useWorkspaceStore((s) => s.team.find((m) => m.id === user.id));
  const contents = useContentStore((s) => s.contents);
  const campaigns = useCampaignStore((s) => s.campaigns);
  const integrations = useIntegrationStore((s) => s.integrations);
  const allActivity = useNotificationStore((s) => s.activity);
  const { role, assigned, previewing } = usePermissions();
  const todayKey = useTodayKey();

  const [editOpen, setEditOpen] = useState(false);
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [removePhoto, setRemovePhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const mine = useMemo(() => contents.filter((c) => c.createdBy === user.id), [contents, user.id]);
  const drafts = mine.length;
  const published = mine.filter((c) => c.status === 'published').length;
  const myCampaigns = useMemo(() => campaigns.filter((c) => c.status !== 'archived' && (c.memberIds.includes(user.id) || c.createdBy === user.id)), [campaigns, user.id]);
  const integrationsUsed = integrations.filter((i) => i.status === 'connected').length;
  const activity = useMemo(() => allActivity.filter((a) => a.actorId === user.id).slice(0, 5), [allActivity, user.id]);

  const contributions = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const value = mine.filter((c) => c.createdAt.slice(0, 7) <= key).length;
      return { label: d.toLocaleDateString(prefs.language, { month: 'short' }), value, tooltipLabel: d.toLocaleDateString(prefs.language, { month: 'long', year: 'numeric' }) };
    });
  }, [mine, prefs.language]);

  const setPref = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K], message: string) =>
    void withToast(() => workspaceService.updatePreferences({ [key]: value } as Partial<UserPreferences>), message);

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    const err = validateUpload(file);
    if (err || !file.type.startsWith('image/')) {
      toast.error(err ?? 'Choose an image file (PNG, JPG, WebP or GIF).');
      return;
    }
    try {
      const key = await saveMedia(file);
      const previous = user.avatar;
      workspaceService.updateProfile({ avatar: `${IDB_AVATAR_PREFIX}${key}` });
      if (previous?.startsWith(IDB_AVATAR_PREFIX)) await deleteMedia(previous.slice(IDB_AVATAR_PREFIX.length));
      toast.success('Photo updated', { description: 'Stored in this browser only.' });
    } catch {
      toast.error('Could not save the photo.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const permissionChips = ROLES[role].permissions.map((p) => PERMISSION_LABELS[p]).filter(Boolean) as string[];

  return (
    <PageContainer>
      <PageHeader title="Profile" description="Manage your personal information, role, preferences and creative activity." />
      <Stagger className="space-y-6">
        {/* Hero + stats */}
        <StaggerItem className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <Card className="relative overflow-hidden p-6 sm:p-8">
            <DuneArt className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 opacity-90 md:block" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
              <Avatar name={user.name} src={user.avatar} size={120} className="ring-4 ring-surface" />
              <div className="min-w-0 flex-1">
                <h2 className="text-3xl font-light tracking-tight text-fg">{user.name}</h2>
                <p className="mt-1 text-fg-muted">{user.title}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <Badge tone="accent">{user.department}</Badge>
                  <span className="text-fg-muted">{user.email}</span>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:w-52">
                <Button onClick={() => setEditOpen(true)} className="uppercase tracking-[0.18em]">
                  <Pencil className="size-4" /> Edit profile
                </Button>
                <Button variant="outline" className="bg-surface uppercase tracking-[0.18em]" onClick={() => fileRef.current?.click()}>
                  <Camera className="size-4" /> Change photo
                </Button>
                {user.avatar && (
                  <button type="button" className="text-xs text-fg-muted underline-offset-4 hover:underline" onClick={() => setRemovePhoto(true)}>
                    Remove photo
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" aria-label="Upload profile photo" onChange={(e) => void onPhoto(e.target.files?.[0])} />
              </div>
            </div>
          </Card>
          <Card className="grid grid-cols-2 gap-y-6 p-6 sm:grid-cols-4 sm:p-8 xl:grid-cols-2 2xl:grid-cols-4">
            <Stat label="Campaigns contributed to" value={myCampaigns.length} />
            <Stat label="Drafts created" value={drafts} />
            <Stat label="Published posts" value={published} />
            <Stat label="Integrations used" value={integrationsUsed} />
          </Card>
        </StaggerItem>

        {/* Info / preferences / role */}
        <StaggerItem className="grid gap-6 lg:grid-cols-3">
          <Card className="p-6 sm:p-7">
            <SectionLabel>Personal information</SectionLabel>
            <dl className="mt-4 divide-y divide-line text-sm">
              <InfoRow icon={<User />} label="Full name" value={user.name} />
              <InfoRow icon={<Mail />} label="Email" value={user.email} />
              <InfoRow icon={<Building2 />} label="Team" value={user.department} />
              <InfoRow icon={<Phone />} label="Phone" value={user.phone || '—'} />
              <InfoRow icon={<MapPin />} label="Location" value={user.location || '—'} />
            </dl>
          </Card>

          <Card className="p-6 sm:p-7">
            <SectionLabel>Preferences</SectionLabel>
            <div className="mt-4 divide-y divide-line text-sm">
              <PrefRow icon={<Globe />} label="Language">
                <Select size="sm" aria-label="Language" value={prefs.language} onValueChange={(v) => setPref('language', v, 'Language updated')} options={LANGUAGES.map((l) => ({ value: l.value, label: l.label }))} triggerClassName="w-48" />
              </PrefRow>
              <PrefRow icon={<Sun />} label="Theme">
                <Select size="sm" aria-label="Theme" value={prefs.theme} onValueChange={(v) => setPref('theme', v as ThemePreference, `Theme set to ${v}`)} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'Match system' }]} triggerClassName="w-48" />
              </PrefRow>
              <PrefRow icon={<Calendar />} label="Default calendar view">
                <Select size="sm" aria-label="Default calendar view" value={prefs.calendarView} onValueChange={(v) => setPref('calendarView', v as CalendarViewPreference, 'Default calendar view updated')} options={[{ value: 'month', label: 'Month' }, { value: 'week', label: 'Week' }, { value: 'list', label: 'List' }]} triggerClassName="w-48" />
              </PrefRow>
              <PrefRow icon={<Laptop />} label="Motion">
                <Select size="sm" aria-label="Motion" value={prefs.motion} onValueChange={(v) => setPref('motion', v as UserPreferences['motion'], 'Motion preference updated')} options={[{ value: 'system', label: 'Match system' }, { value: 'reduce', label: 'Reduced' }, { value: 'full', label: 'Full' }]} triggerClassName="w-48" />
              </PrefRow>
            </div>
          </Card>

          <Card className="p-6 sm:p-7">
            <SectionLabel>Brand role & permissions</SectionLabel>
            <dl className="mt-4 divide-y divide-line text-sm">
              <InfoRow icon={<ShieldCheck />} label="Role" value={<>{ROLES[assigned].label}{previewing && <Badge tone="info" className="ml-2">Previewing {ROLES[role].label}</Badge>}</>} />
              <div className="flex gap-3 py-3">
                <span className="mt-0.5 text-fg-muted [&_svg]:size-[18px] [&_svg]:stroke-[1.5]"><KeyRound /></span>
                <dt className="w-28 shrink-0 text-fg">Permissions</dt>
                <dd className="flex flex-1 flex-wrap justify-end gap-1.5">
                  {permissionChips.length ? permissionChips.map((p) => <span key={p} className="rounded-md bg-clay px-2 py-0.5 text-xs text-carbon">{p}</span>) : <span className="text-fg-muted">Read-only</span>}
                </dd>
              </div>
              <InfoRow icon={<Users />} label="Team access" value={member?.teams.length ? member.teams.join(', ') : user.department} />
            </dl>
            <p className="mt-3 text-[11px] text-fg-subtle">Roles are assigned by an administrator in Settings. You can’t raise your own privileges.</p>
          </Card>
        </StaggerItem>

        {/* Activity / campaigns / contributions */}
        <StaggerItem className="grid gap-6 lg:grid-cols-3">
          <Card className="p-6 sm:p-7">
            <CardHeader title="Recent activity" description="Your latest actions across SIGNAL." />
            <div className="mt-3">{activity.length ? <ActivityList items={activity} compact /> : <p className="py-6 text-sm text-fg-muted">No activity yet.</p>}</div>
          </Card>

          <Card className="p-6 sm:p-7">
            <CardHeader title="Assigned campaigns" description="Campaigns you’re contributing to." />
            {myCampaigns.length === 0 ? (
              <EmptyState title="No campaigns yet" description="You’ll see campaigns here once you’re added to one." className="py-6" />
            ) : (
              <ul className="mt-3 space-y-3">
                {myCampaigns.slice(0, 4).map((c) => {
                  const pct = timelinePct(c.startDate, c.endDate, todayKey);
                  return (
                    <li key={c.id}>
                      <Link to={`/campaigns/${c.id}`} className="flex items-center gap-3 rounded-lg p-1 -m-1 transition-colors hover:bg-surface-sunken">
                        <img src={c.coverImage} alt="" className="h-11 w-16 shrink-0 rounded-md object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm text-fg">{c.name}</p>
                          <p className="truncate text-xs text-fg-muted">{formatDateKey(c.startDate, { day: 'numeric', month: 'short' })} – {formatDateKey(c.endDate, { day: 'numeric', month: 'short' })}</p>
                        </div>
                        <div className="w-28 shrink-0" title="Share of the campaign timeline elapsed">
                          <div className="flex items-center gap-2">
                            <span className="w-9 text-right text-xs tabular-nums text-fg">{pct}%</span>
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${c.name} timeline elapsed`}>
                              <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 text-[11px] text-fg-subtle">Progress = share of each campaign’s timeline elapsed.</p>
          </Card>

          <Card className="p-6 sm:p-7">
            <CardHeader title="Drafts & contributions" description="Your content creation and contribution activity." />
            <div className="mt-4 flex gap-8">
              <div><p className="text-4xl font-light tabular-nums text-fg">{drafts}</p><p className="text-sm text-fg-muted">Drafts created</p></div>
              <div><p className="text-4xl font-light tabular-nums text-fg">{published}</p><p className="text-sm text-fg-muted">Published posts</p></div>
            </div>
            <div className="mt-4">
              <AreaChart data={contributions} height={120} showAxes={false} valueFormatter={(n) => `${n} total`} ariaLabel="Cumulative content you created, last six months" />
            </div>
          </Card>
        </StaggerItem>

        {/* Notifications / security */}
        <StaggerItem className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6 sm:p-7">
            <CardHeader title="Notification preferences" description="Choose what you’d like to be notified about." />
            <ul className="mt-3 divide-y divide-line">
              {NOTIFICATION_ROWS.map((n) => (
                <li key={n.key} className="flex items-center gap-4 py-3">
                  <span className="text-fg-muted [&_svg]:size-[18px] [&_svg]:stroke-[1.5]">{n.icon}</span>
                  <span className="w-40 shrink-0 text-sm text-fg">{n.label}</span>
                  <span className="hidden flex-1 text-xs text-fg-muted sm:block">{n.hint}</span>
                  <Switch
                    label={n.label}
                    className="ml-auto"
                    checked={prefs.notifications[n.key]}
                    onCheckedChange={(v) => setPref('notifications', { ...prefs.notifications, [n.key]: v }, `${n.label} ${v ? 'on' : 'off'}`)}
                  />
                </li>
              ))}
            </ul>
            <SimulatedNote className="mt-3">In-app only — the prototype sends no emails.</SimulatedNote>
          </Card>

          <Card className="p-6 sm:p-7">
            <CardHeader title="Security" description="Keep your account secure." />
            <ul className="mt-3 divide-y divide-line text-sm">
              <SecurityRow icon={<Lock />} label="Password" value="Managed by your identity provider" />
              <SecurityRow icon={<ShieldCheck />} label="Two-factor authentication" value={<Badge tone="success" dot>Enabled</Badge>} />
              <li>
                <button type="button" onClick={() => setSessionsOpen(true)} className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:text-accent">
                  <span className="text-fg-muted [&_svg]:size-[18px] [&_svg]:stroke-[1.5]"><Laptop /></span>
                  <span className="flex-1 text-fg">Active sessions</span>
                  <span className="text-fg-muted">{sessions.length} {sessions.length === 1 ? 'device' : 'devices'}</span>
                  <ChevronRight className="size-4 text-fg-muted" />
                </button>
              </li>
            </ul>
            <p className="mt-3 text-[11px] text-fg-subtle">Prototype: no passwords are stored. Sign-in and two-factor are illustrative.</p>
          </Card>
        </StaggerItem>
      </Stagger>

      <EditProfileDialog open={editOpen} onOpenChange={setEditOpen} />
      <SessionsDrawer open={sessionsOpen} onOpenChange={setSessionsOpen} />
      <ConfirmDialog
        open={removePhoto}
        onOpenChange={setRemovePhoto}
        title="Remove your photo?"
        description="Your initials will be shown instead. You can upload a new photo at any time."
        confirmLabel="Remove photo"
        onConfirm={async () => {
          const prev = user.avatar;
          await withToast(() => workspaceService.updateProfile({ avatar: null }), 'Photo removed');
          if (prev?.startsWith(IDB_AVATAR_PREFIX)) await deleteMedia(prev.slice(IDB_AVATAR_PREFIX.length));
        }}
      />
    </PageContainer>
  );
}

function timelinePct(start: string, end: string, today: string) {
  const s = Date.parse(start), e = Date.parse(end), t = Date.parse(today);
  if (t <= s) return 0;
  if (t >= e || e <= s) return 100;
  return Math.round(((t - s) / (e - s)) * 100);
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-line pr-4 sm:border-r sm:last:border-r-0 xl:border-r-0 2xl:border-r 2xl:last:border-r-0">
      <p className="type-label max-w-[9rem] text-fg-muted">{label}</p>
      <p className="mt-3 text-4xl font-light tabular-nums text-fg">{value}</p>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="text-fg-muted [&_svg]:size-[18px] [&_svg]:stroke-[1.5]">{icon}</span>
      <dt className="w-28 shrink-0 text-fg">{label}</dt>
      <dd className="min-w-0 flex-1 truncate text-right text-fg-muted">{value}</dd>
    </div>
  );
}

function PrefRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="text-fg-muted [&_svg]:size-[18px] [&_svg]:stroke-[1.5]">{icon}</span>
      <span className="flex-1 text-fg">{label}</span>
      {children}
    </div>
  );
}

function SecurityRow({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="text-fg-muted [&_svg]:size-[18px] [&_svg]:stroke-[1.5]">{icon}</span>
      <span className="flex-1 text-fg">{label}</span>
      <span className="text-fg-muted">{value}</span>
    </li>
  );
}

function EditProfileDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const user = useUserStore((s) => s.user);
  const { register, handleSubmit, reset, formState } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: { name: user.name, title: user.title, department: user.department, phone: user.phone, location: user.location },
  });
  const submit = handleSubmit(async (v) => {
    const ok = await withToast(() => workspaceService.updateProfile(v), 'Profile updated');
    if (ok !== undefined) onOpenChange(false);
  });
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
      title="Edit profile"
      description="Your email address is managed by your workspace administrator."
      footer={<><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={submit} disabled={!formState.isDirty}>Save changes</Button></>}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Full name" required error={formState.errors.name?.message}><Input autoComplete="name" {...register('name')} /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Job title" required error={formState.errors.title?.message}><Input autoComplete="organization-title" {...register('title')} /></Field>
          <Field label="Team" required error={formState.errors.department?.message}><Input {...register('department')} /></Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Phone" error={formState.errors.phone?.message}><Input type="tel" autoComplete="tel" {...register('phone')} /></Field>
          <Field label="Location" error={formState.errors.location?.message}><Input {...register('location')} /></Field>
        </div>
        <Field label="Email" hint="Read-only"><Input value={user.email} readOnly disabled /></Field>
      </form>
    </Dialog>
  );
}

function SessionsDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const sessions = useUserStore((s) => s.sessions);
  const [ending, setEnding] = useState<string | null>(null);
  const target = sessions.find((s) => s.id === ending);
  return (
    <Drawer open={open} onOpenChange={onOpenChange} title="Active sessions" description="Devices signed in to your account (simulated).">
      <ul className="divide-y divide-line">
        {sessions.map((s) => (
          <li key={s.id} className="flex items-center gap-3 py-4">
            <Laptop className="size-5 shrink-0 text-fg-muted" />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-fg">{s.device} {s.current && <Badge tone="success" className="ml-1">This device</Badge>}</p>
              <p className="text-xs text-fg-muted">{s.location} · {s.current ? 'Active now' : `Last active ${formatRelative(s.lastActive)}`}</p>
            </div>
            {!s.current && <Button variant="ghost" size="sm" onClick={() => setEnding(s.id)}>Sign out</Button>}
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={!!target}
        onOpenChange={(o) => !o && setEnding(null)}
        title={`Sign out ${target?.device}?`}
        description="That device will need to sign in again."
        confirmLabel="Sign out device"
        onConfirm={async () => void (await withToast(() => workspaceService.signOutSession(target!.id), 'Device signed out'))}
      />
    </Drawer>
  );
}
