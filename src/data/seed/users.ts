import type { SessionRecord, TeamMember, User, UserPreferences } from '@/types/user.types';
import type { SeedContext } from './context';

export const CURRENT_USER_ID = 'u_avery';

export function seedUser(): User {
  return {
    id: CURRENT_USER_ID,
    name: 'Avery Chen',
    title: 'Senior Marketing Manager',
    department: 'Marketing',
    email: 'avery.chen@himark.demo',
    phone: '+27 11 555 0142',
    location: 'Johannesburg, South Africa',
    avatar: '/images/profiles/avery-chen.webp',
  };
}

export function seedPreferences(): UserPreferences {
  return {
    language: 'en-ZA',
    theme: 'light',
    calendarView: 'month',
    motion: 'system',
    notifications: { campaignUpdates: true, contentActivity: true, calendarReminders: false, approvalRequests: true },
  };
}

export function seedTeam(ctx: SeedContext): TeamMember[] {
  return [
    { id: 'u_jordan', name: 'Jordan Lee', email: 'jordan.lee@himark.demo', title: 'Head of Communications', role: 'owner', status: 'active', avatar: null, teams: ['Leadership', 'Marketing'], joinedAt: ctx.day(-720) },
    { id: CURRENT_USER_ID, name: 'Avery Chen', email: 'avery.chen@himark.demo', title: 'Senior Marketing Manager', role: 'marketing_manager', status: 'active', avatar: '/images/profiles/avery-chen.webp', teams: ['Marketing', 'Content', 'Campaigns'], joinedAt: ctx.day(-540) },
    { id: 'u_sipho', name: 'Sipho Dlamini', email: 'sipho.dlamini@himark.demo', title: 'Digital Operations Lead', role: 'administrator', status: 'active', avatar: null, teams: ['Marketing'], joinedAt: ctx.day(-400) },
    { id: 'u_taylor', name: 'Taylor Morgan', email: 'taylor.morgan@himark.demo', title: 'Content Editor', role: 'editor', status: 'active', avatar: null, teams: ['Content'], joinedAt: ctx.day(-300) },
    { id: 'u_thandi', name: 'Thandi Mokoena', email: 'thandi.mokoena@himark.demo', title: 'Legal & Compliance Reviewer', role: 'approver', status: 'active', avatar: null, teams: ['Compliance'], joinedAt: ctx.day(-260) },
    { id: 'u_riley', name: 'Riley Carter', email: 'riley.carter@himark.demo', title: 'Sales Enablement', role: 'viewer', status: 'active', avatar: null, teams: ['Sales'], joinedAt: ctx.day(-120) },
  ];
}

export function seedSessions(ctx: SeedContext): SessionRecord[] {
  return [
    { id: 's1', device: 'Chrome on Windows · this device', location: 'Johannesburg, ZA', lastActive: ctx.ago(0), current: true },
    { id: 's2', device: 'Safari on iPhone', location: 'Johannesburg, ZA', lastActive: ctx.ago(5), current: false },
    { id: 's3', device: 'Edge on Windows', location: 'Cape Town, ZA', lastActive: ctx.ago(52), current: false },
  ];
}
