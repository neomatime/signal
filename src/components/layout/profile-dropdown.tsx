import { LogOut, Settings, User } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Avatar } from '@/components/shared/brand';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { authService } from '@/services';
import { useUserStore } from '@/stores/user-store';

/** Profile and Settings live only here — never in primary navigation. */
export function ProfileDropdown() {
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  return (
    <DropdownMenu
      label="Account menu"
      contentClassName="min-w-52"
      trigger={
        <button type="button" className="rounded-full ring-offset-2 ring-offset-bg transition-shadow hover:ring-2 hover:ring-line-strong" aria-label={`Account menu for ${user.name}`}>
          <Avatar name={user.name} src={user.avatar} size={44} />
        </button>
      }
      items={[
        { label: 'Profile', icon: <User />, onSelect: () => navigate('/profile') },
        { label: 'Settings', icon: <Settings />, onSelect: () => navigate('/settings') },
        {
          label: 'Sign out',
          icon: <LogOut />,
          separatorBefore: true,
          danger: true,
          onSelect: () => {
            authService.signOut();
            navigate('/login', { replace: true });
          },
        },
      ]}
    />
  );
}
