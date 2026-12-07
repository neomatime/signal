import {
  BarChart3, BadgeCheck, BookOpen, Building2, CalendarDays, Check, CircleHelp, Compass, Database, Download, Eye, FolderOpen, Headset,
  LayoutGrid, Layers, Link2, Lock, Megaphone, Newspaper, PenLine, Play, Plug, Search, ShieldCheck, SlidersHorizontal, Sparkles, Users, Workflow, Zap,
  type LucideIcon,
} from 'lucide-react';
import type { IconKey } from './navigation';

/** Kept apart from the content modules so those stay free of React and can be read by the build. */
export const ICONS: Record<IconKey, LucideIcon> = {
  layers: Layers,
  calendar: CalendarDays,
  sparkles: Sparkles,
  megaphone: Megaphone,
  chart: BarChart3,
  plug: Plug,
  users: Users,
  building: Building2,
  badge: BadgeCheck,
  workflow: Workflow,
  folder: FolderOpen,
  compass: Compass,
  book: BookOpen,
  help: CircleHelp,
  newspaper: Newspaper,
  sliders: SlidersHorizontal,
  download: Download,
  database: Database,
  zap: Zap,
  shield: ShieldCheck,
  lock: Lock,
  check: Check,
  play: Play,
  link: Link2,
  pen: PenLine,
  grid: LayoutGrid,
  headset: Headset,
  search: Search,
  eye: Eye,
};
