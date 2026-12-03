import { APP } from '@/config/app.config';
import { dateKeyInZone, zonedToIso } from '@/lib/format';
import { seededRandom } from '@/lib/utils';

export interface SeedContext {
  now: Date;
  tz: string;
  todayKey: string;
  rand: () => number;
  /** yyyy-MM-dd for today + offset days (workspace zone). */
  day: (offset: number) => string;
  /** ISO instant for today + offset days at HH:mm (workspace zone). */
  at: (offset: number, time?: string) => string;
  /** ISO instant `hours` before now. */
  ago: (hours: number) => string;
}

export function createSeedContext(now = new Date(), tz: string = APP.defaultTimeZone): SeedContext {
  const todayKey = dateKeyInZone(now, tz);
  const base = new Date(`${todayKey}T12:00:00Z`);
  const day = (offset: number) => {
    const d = new Date(base.getTime() + offset * 86400000);
    return d.toISOString().slice(0, 10);
  };
  return {
    now,
    tz,
    todayKey,
    rand: seededRandom(20261203),
    day,
    at: (offset, time = '09:00') => zonedToIso(day(offset), time, tz),
    ago: (hours) => new Date(now.getTime() - hours * 3600000).toISOString(),
  };
}
