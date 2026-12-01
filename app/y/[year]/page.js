import Link from 'next/link';
import { notFound } from 'next/navigation';
import '@/components/styles/share.css';
import { publicTitle } from '@/lib/publictitle';
import { parseYear } from '@/lib/yearlink';
import { SITE } from '@/lib/config';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export async function generateMetadata({ params, searchParams }) {
  const y = parseYear((await params).year, await searchParams);
  if (!y) return { title: 'Not found', robots: { index: false } };
  const d = `${y.watches} watches and ${y.titles} titles${y.genres[0] ? ', top genre ' + y.genres[0] : ''}${y.avg != null ? ', average rating ' + (y.avg / 10).toFixed(1) : ''}.`;
  const first = y.top[0] ? await publicTitle(y.top[0].key) : null;
  const im = first?.poster ? [first.poster] : [];
  return { title: `A friend's ${y.yr}`, description: d, robots: { index: false, follow: true }, openGraph: { title: `A friend's ${y.yr} on ${SITE.name}`, description: d, images: im }, twitter: { card: im.length ? 'summary' : 'summary', title: `A friend's ${y.yr} on ${SITE.name}`, description: d, images: im } };
}

// A shared "year in review". Everything on it comes from the link, so it is different for every person and shows no account.
export default async function SharedYear({ params, searchParams }) {
  const y = parseYear((await params).year, await searchParams);
  if (!y || (!y.watches && !y.titles)) notFound();
  const found = await Promise.all(y.top.map(async (t) => ({ ...t, info: await publicTitle(t.key) })));
  const top = found.filter((t) => t.info);
  const max = Math.max(1, ...y.months);
  return (
    <article className="syear">
      <h2 className="rh d">A friend's {y.yr}<small>year in review</small></h2>
      <div className="stats">
        <div><b>{y.watches}</b><span>watches</span></div>
        <div><b>{y.titles}</b><span>titles</span></div>
        {y.avg != null && <div><b>{(y.avg / 10).toFixed(1)}</b><span>average rating</span></div>}
      </div>
      {y.genres.length > 0 && <p className="tag">Top genres: {y.genres.join(', ')}</p>}
      {y.months.some(Boolean) && (
        <div className="months" aria-label="Watches per month">
          {y.months.map((n, i) => <div key={i} title={`${MON[i]}: ${n}`}><i style={{ height: Math.max(3, (n / max) * 100) + '%' }} /><span>{MON[i][0]}</span></div>)}
        </div>
      )}
      {top.length > 0 && (<>
        <h3 className="d">Top rated</h3>
        <div className="toprow">
          {top.map((t) => (
            <Link key={t.key} href={`/t/${t.key}?r=${t.rating}`} className="tcard">
              {t.info.poster ? <img src={t.info.poster} alt={t.info.title} loading="lazy" /> : <div className="blank">{t.info.title}</div>}
              <b>{t.info.title}</b><small>{(t.rating / 10).toFixed(1)}/10</small>
            </Link>
          ))}
        </div>
      </>)}
      <div className="act"><Link className="btn" href="/">Make your own on {SITE.name}</Link></div>
      <p className="tag small">These numbers come from the shared link. This page does not show anyone's list or account.</p>
    </article>
  );
}
