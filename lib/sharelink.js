// The public address for a title. Only titles from TMDB or AniList have one; custom titles do not.
// Only the title key and, if you rated it, the rating go into the link. No name, notes or list.
export const KEY_RE = /^(tm(?:movie|tv)\d{1,9}|al\d{1,9})$/;
export function titleLink(it, origin = typeof location !== 'undefined' ? location.origin : '') {
  if (!it || !KEY_RE.test(it.key || '')) return '';
  const r = it.rating != null && isFinite(it.rating) ? '?r=' + Math.max(0, Math.min(100, Math.round(it.rating))) : '';
  return `${origin}/t/${it.key}${r}`;
}
