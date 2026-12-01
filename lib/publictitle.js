import { KEY_RE } from '@/lib/sharelink';

const strip = (h) => String(h || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();

// Generic facts about a title, fetched on the server by key. Nothing here comes from a visitor's link except the key itself.
export async function publicTitle(key) {
  if (!KEY_RE.test(key || '')) return null;
  try {
    if (key.startsWith('al')) {
      const q = 'query($id:Int){Media(id:$id,type:ANIME){title{romaji english} seasonYear startDate{year} coverImage{large} description genres averageScore isAdult format}}';
      const r = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: { id: +key.slice(2) } }), next: { revalidate: 86400 } });
      if (!r.ok) return null;
      const m = (await r.json())?.data?.Media;
      if (!m || m.isAdult) return null;
      return { key, kind: 'anime', title: m.title.english || m.title.romaji, year: String(m.seasonYear || m.startDate?.year || ''), poster: m.coverImage?.large || '', overview: strip(m.description).slice(0, 500), genres: (m.genres || []).slice(0, 4), score: m.averageScore ? +(m.averageScore / 10).toFixed(1) : null };
    }
    const tm = key.startsWith('tmtv') ? 'tv' : 'movie', id = key.replace(/^tm(movie|tv)/, '');
    if (!process.env.TMDB_TOKEN) return null;
    const r = await fetch(`https://api.themoviedb.org/3/${tm}/${id}`, { headers: { Authorization: 'Bearer ' + process.env.TMDB_TOKEN }, next: { revalidate: 86400 } });
    if (!r.ok) return null;
    const d = await r.json();
    if (d.adult) return null;
    const anime = (d.genres || []).some((g) => g.id === 16) && d.original_language === 'ja';
    return { key, kind: anime ? 'anime' : tm === 'tv' ? 'series' : 'movie', title: d.title || d.name, year: (d.release_date || d.first_air_date || '').slice(0, 4), poster: d.poster_path ? 'https://image.tmdb.org/t/p/w500' + d.poster_path : '', overview: String(d.overview || '').slice(0, 500), genres: (d.genres || []).slice(0, 4).map((g) => g.name), score: d.vote_average ? +d.vote_average.toFixed(1) : null };
  } catch { return null; }
}
