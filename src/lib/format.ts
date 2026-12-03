import { APP } from '@/config/app.config';

export function formatCompact(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${trim((n / 1_000_000).toFixed(digits))}M`;
  if (abs >= 10_000) return `${trim((n / 1_000).toFixed(abs >= 100_000 ? 0 : 1))}K`;
  if (abs >= 1_000) return `${trim((n / 1_000).toFixed(1))}K`;
  return String(Math.round(n));
}
const trim = (s: string) => s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');

export function formatNumber(n: number): string {
  return new Intl.NumberFormat(APP.defaultLocale).format(Math.round(n));
}

export function formatPercent(ratio: number, digits = 1): string {
  if (!Number.isFinite(ratio)) return '—';
  return `${(ratio * 100).toFixed(digits)}%`;
}

/** Relative change as a percentage (e.g. +12.4%). */
export function formatChange(current: number, previous: number): { label: string; positive: boolean; value: number } | null {
  if (!previous) return null;
  const value = (current - previous) / previous;
  return { label: `${value >= 0 ? '+' : '−'}${Math.abs(value * 100).toFixed(1)}%`, positive: value >= 0, value };
}

/** Change between two rates in percentage points (e.g. +1.2 pp). */
export function formatPointChange(currentRate: number, previousRate: number): { label: string; positive: boolean } {
  const diff = (currentRate - previousRate) * 100;
  return { label: `${diff >= 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)} pp`, positive: diff >= 0 };
}

// ---------- Time-zone aware dates ----------

function parts(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const out: Record<string, string> = {};
  for (const p of fmt.formatToParts(date)) out[p.type] = p.value;
  return out;
}

/** yyyy-MM-dd of an instant in the given zone. */
export function dateKeyInZone(iso: string | Date, timeZone: string): string {
  const p = parts(typeof iso === 'string' ? new Date(iso) : iso, timeZone);
  return `${p.year}-${p.month}-${p.day}`;
}

/** HH:mm of an instant in the given zone. */
export function timeInZone(iso: string | Date, timeZone: string): string {
  const p = parts(typeof iso === 'string' ? new Date(iso) : iso, timeZone);
  return `${p.hour}:${p.minute}`;
}

function zoneOffsetMs(date: Date, timeZone: string): number {
  const p = parts(date, timeZone);
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** Convert a wall-clock date + time in a zone to an ISO UTC string. */
export function zonedToIso(dateKey: string, time: string, timeZone: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const offset = zoneOffsetMs(new Date(guess), timeZone);
  let result = guess - offset;
  const offset2 = zoneOffsetMs(new Date(result), timeZone);
  if (offset2 !== offset) result = guess - offset2;
  return new Date(result).toISOString();
}

/** A Date whose local fields equal the wall-clock time in the zone (for date-fns grid maths). */
export function dateKeyToLocalDate(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function localDateToKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateTime(iso: string, timeZone: string, opts: Intl.DateTimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', ...opts })
    .format(new Date(iso))
    .replace(/, (\d{1,2}:\d{2})/, ' · $1');
}

export function formatDate(iso: string, timeZone: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, ...opts }).format(new Date(iso));
}

/** Format a yyyy-MM-dd date without time-zone shifting. */
export function formatDateKey(key: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }): string {
  return new Intl.DateTimeFormat('en-US', { ...opts, timeZone: 'UTC' }).format(new Date(`${key}T12:00:00Z`));
}

export function formatRelative(iso: string, now = Date.now()): string {
  const diff = now - new Date(iso).getTime();
  const future = diff < 0;
  const s = Math.abs(diff) / 1000;
  const rel = (n: number, unit: string) => {
    const v = Math.round(n);
    const label = `${v} ${unit}${v === 1 ? '' : 's'}`;
    return future ? `in ${label}` : `${label} ago`;
  };
  if (s < 45) return future ? 'in a moment' : 'Just now';
  if (s < 3600) return rel(s / 60, 'minute');
  if (s < 86400) return rel(s / 3600, 'hour');
  if (s < 86400 * 2) return future ? 'Tomorrow' : 'Yesterday';
  if (s < 86400 * 30) return rel(s / 86400, 'day');
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso));
}
