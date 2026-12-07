/** Small, dependable search: every word must appear somewhere; title and keyword hits rank higher. */
export interface Searchable {
  title: string;
  keywords?: string[];
  body: string[];
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');

export const tokens = (q: string) => norm(q).split(/[^a-z0-9]+/).filter(Boolean);

export function score(item: Searchable, query: string): number {
  const words = tokens(query);
  if (!words.length) return 1;
  const title = norm(item.title);
  const kw = norm((item.keywords ?? []).join(' '));
  const body = norm(item.body.join(' '));
  let total = 0;
  for (const w of words) {
    const s = (title.includes(w) ? 6 : 0) + (kw.includes(w) ? 3 : 0) + (body.includes(w) ? 1 : 0);
    if (!s) return 0; // AND semantics
    total += s;
  }
  return total;
}

export function search<T>(items: T[], query: string, toSearchable: (t: T) => Searchable): T[] {
  if (!tokens(query).length) return items;
  return items
    .map((it, i) => ({ it, i, s: score(toSearchable(it), query) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((r) => r.it);
}
