import { zodResolver } from '@hookform/resolvers/zod';
import { MoreHorizontal, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Avatar } from '@/components/shared/brand';
import { ConfirmDialog } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Field, Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { ROLE_IDS, ROLES } from '@/config/permissions.config';
import { usePermissions } from '@/hooks/use-permissions';
import { canAssignRole } from '@/lib/permissions/can';
import { toast, withToast } from '@/lib/toast';
import { workspaceService } from '@/services';
import { useUserStore } from '@/stores/user-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { RoleId, TeamMember } from '@/types/user.types';
import { SettingsSection } from './settings-section';

const inviteSchema = z.object({
  name: z.string().trim().min(2, 'Enter their name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  title: z.string().trim().max(60),
  role: z.enum(['owner', 'administrator', 'marketing_manager', 'editor', 'approver', 'viewer']),
});
type Invite = z.infer<typeof inviteSchema>;

export function TeamPanel() {
  const team = useWorkspaceStore((s) => s.team);
  const seats = useWorkspaceStore((s) => s.workspace.plan.seats);
  const me = useUserStore((s) => s.user.id);
  const { role, assigned, previewing, can } = usePermissions();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const manage = can('team.manage');
  const assignable = ROLE_IDS.filter((r) => canAssignRole(role, r));

  return (
    <Card className="p-6 sm:p-7">
      <SettingsSection icon={<Users />} title="Team & Permissions" description="Manage team members, roles and access." stacked>
        <ul className="divide-y divide-line">
          {team.map((m) => {
            const editable = manage && m.id !== me && ROLES[m.role].rank <= ROLES[role].rank && m.role !== 'owner';
            return (
              <li key={m.id} className="flex items-center gap-3 py-3">
                <Avatar name={m.name} src={m.avatar} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-fg">
                    {m.name} {m.id === me && <span className="text-fg-muted">(you)</span>} {m.status === 'invited' && <Badge tone="info" className="ml-1">Invited</Badge>}
                  </p>
                  <p className="truncate text-xs text-fg-muted">{m.email}</p>
                </div>
                {editable ? (
                  <Select size="sm" aria-label={`Role for ${m.name}`} value={m.role} onValueChange={(v) => void withToast(() => workspaceService.changeRole(m.id, v as RoleId), `${m.name} is now ${ROLES[v as RoleId].label}`)} options={ROLE_IDS.map((r) => ({ value: r, label: ROLES[r].label, disabled: !canAssignRole(role, r) }))} triggerClassName="w-44" />
                ) : (
                  <span className="w-44 px-3 text-sm text-fg-muted" title={m.id === me ? 'You can’t change your own role.' : undefined}>{ROLES[m.role].label}</span>
                )}
                {editable ? (
                  <DropdownMenu label={`Actions for ${m.name}`} trigger={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${m.name}`}><MoreHorizontal className="size-4" /></Button>} items={[{ label: 'Remove from workspace', danger: true, onSelect: () => setRemoving(m) }]} />
                ) : (
                  <span className="w-8" />
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {manage && (
            <Button variant="ghost" size="sm" onClick={() => setInviteOpen(true)} disabled={team.length >= seats}>
              <UserPlus className="size-4" /> Invite member
            </Button>
          )}
          <div className="flex items-center gap-2 text-xs text-fg-muted">
            <span>Preview as</span>
            <Select
              size="sm"
              aria-label="Preview the interface as role"
              value={previewing ? role : 'self'}
              onValueChange={(v) => void withToast(() => workspaceService.setPreviewRole(v === 'self' ? null : (v as RoleId)), v === 'self' ? 'Back to your own role' : `Previewing as ${ROLES[v as RoleId].label}`)}
              options={[{ value: 'self', label: `Myself (${ROLES[assigned].label})` }, ...ROLE_IDS.filter((r) => ROLES[r].rank < ROLES[assigned].rank).map((r) => ({ value: r, label: ROLES[r].label }))]}
              triggerClassName="w-48"
            />
          </div>
        </div>
        <p className="mt-3 text-[11px] text-fg-subtle">You can only assign roles at or below your own, and can’t change your own role. Preview only lowers privileges.</p>
      </SettingsSection>
      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} roles={assignable} />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Remove ${removing?.name}?`}
        confirmLabel="Remove"
        description="They lose access to this workspace. Content they created and their activity history are kept."
        onConfirm={async () => void (await withToast(() => workspaceService.removeMember(removing!.id), 'Member removed'))}
      />
    </Card>
  );
}

function InviteDialog({ open, onOpenChange, roles }: { open: boolean; onOpenChange: (o: boolean) => void; roles: RoleId[] }) {
  const { register, control, handleSubmit, reset, formState } = useForm<Invite>({ resolver: zodResolver(inviteSchema), defaultValues: { name: '', email: '', title: '', role: 'editor' } });
  const submit = handleSubmit((v) => {
    try {
      workspaceService.inviteMember(v);
      toast.success(`Invitation created for ${v.name}`, { description: 'Simulated — no email is sent.' });
      reset();
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not invite.');
    }
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Invite a team member" description="Simulated invitation — no email is sent." footer={<><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={submit}>Send invite</Button></>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Full name" required error={formState.errors.name?.message}><Input {...register('name')} /></Field>
        <Field label="Email" required error={formState.errors.email?.message}><Input type="email" {...register('email')} placeholder="name@himark.demo" /></Field>
        <Field label="Job title"><Input {...register('title')} /></Field>
        <Controller control={control} name="role" render={({ field }) => (
          <Field label="Role" hint={ROLES[field.value].description}>
            <Select value={field.value} onValueChange={field.onChange} options={roles.map((r) => ({ value: r, label: ROLES[r].label }))} />
          </Field>
        )} />
      </form>
    </Dialog>
  );
}
