import { KEY_RE } from '@/lib/sharelink';

// Only these genre names are accepted from a link, so a link cannot carry free text.
export const GENRES = ['Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music', 'Mystery', 'Romance', 'Science Fiction', 'Sci-Fi', 'Sci-Fi & Fantasy', 'Action & Adventure', 'Thriller', 'War', 'War & Politics', 'Western', 'Kids', 'Reality', 'Slice of Life', 'Sports', 'Supernatural', 'Mecha', 'Psychological', 'Mahou Shoujo', 'Music', 'TV Movie', 'Talk', 'News', 'Soap'];
const num = (v, max) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0; };

// Builds the link that "Share my year" sends. It holds counts, up to 3 genres, the average rating and up to 6 top title keys. No name, notes or account.
export function yearLink({ yr, watches, titles, avg, genres, months, top }, origin) {
  const p = new URLSearchParams();
  p.set('w', String(watches)); p.set('t', String(titles));
  if (avg != null && isFinite(avg)) p.set('a', String(Math.round(avg)));
  const g = (genres || []).filter((x) => GENRES.includes(x)).slice(0, 3); if (g.length) p.set('g', g.join('|'));
  if (months?.length === 12) p.set('m', months.join('.'));
  const k = (top || []).filter((x) => KEY_RE.test(x.key || '') && x.rating != null).slice(0, 6).map((x) => x.key + '-' + Math.round(x.rating)); if (k.length) p.set('k', k.join(','));
  return `${String(origin).replace(/\/+$/, '')}/y/${yr}?${p}`;
}

export function parseYear(year, sp = {}) {
  const yr = +year, now = new Date().getFullYear();
  if (!/^\d{4}$/.test(String(year)) || yr < 1990 || yr > now + 1) return null;
  const one = (v) => (Array.isArray(v) ? v[0] : v);
  const months = String(one(sp.m) || '').split('.').map((x) => num(x, 5000)); while (months.length < 12) months.push(0);
  const top = String(one(sp.k) || '').split(',').map((s) => { const m = /^(.+)-(\d{1,3})$/.exec(s); return m && KEY_RE.test(m[1]) ? { key: m[1], rating: Math.min(100, +m[2]) } : null; }).filter(Boolean).slice(0, 6);
  const a = one(sp.a);
  return {
    yr, watches: num(one(sp.w), 5000), titles: num(one(sp.t), 5000), avg: a != null && /^\d{1,3}$/.test(String(a)) ? Math.min(100, +a) : null,
    genres: String(one(sp.g) || '').split('|').filter((x) => GENRES.includes(x)).slice(0, 3), months: months.slice(0, 12), top,
  };
}
