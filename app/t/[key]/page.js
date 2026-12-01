import Link from 'next/link';
import { notFound } from 'next/navigation';
import '@/components/styles/share.css';
import { publicTitle } from '@/lib/publictitle';
import { SITE } from '@/lib/config';

export const revalidate = 86400;
const KD = { movie: 'Movie', series: 'Series', anime: 'Anime' };

// A friend opens this from a shared link. It shows only public facts about the title, never anyone's list.
export async function generateMetadata({ params }) {
  const t = await publicTitle((await params).key);
  if (!t) return { title: 'Title not found', robots: { index: false } };
  const d = `${KD[t.kind]}${t.year ? ', ' + t.year : ''}. ${t.overview || ''}`.slice(0, 200);
  return { title: t.title, description: d, robots: { index: false, follow: true }, openGraph: { title: t.title, description: d, images: t.poster ? [t.poster] : [] }, twitter: { card: 'summary', title: t.title, description: d, images: t.poster ? [t.poster] : [] } };
}

export default async function SharedTitle({ params, searchParams }) {
  const t = await publicTitle((await params).key);
  if (!t) notFound();
  const raw = (await searchParams)?.r;
  const n = /^\d{1,3}$/.test(String(raw || '')) ? Math.min(100, +raw) : null;
  return (
    <article className="shared">
      {t.poster ? <img className="sposter" src={t.poster} alt={'Poster of ' + t.title} /> : <div className="sposter blank">{t.title}</div>}
      <div className="sbody">
        <h2 className="d">{t.title}</h2>
        <p className="tag">{[KD[t.kind], t.year, t.genres.join(', ')].filter(Boolean).join(', ')}</p>
        {n != null && <p className="srate">A friend rated this <b>{(n / 10).toFixed(1)}/10</b></p>}
        {t.score != null && <p className="tag">Public score {t.score}/10</p>}
        {t.overview && <p className="sov">{t.overview}</p>}
        <div className="act">
          <Link className="btn" href="/">Track your own list on {SITE.name}</Link>
          <Link className="btn g" href="/discover">Discover more</Link>
        </div>
        <p className="tag small">This page shows public information about the title. It does not show anyone's list.</p>
      </div>
    </article>
  );
}
