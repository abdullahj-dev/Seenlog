'use client';
import '@/components/styles/scrolltop.css';
import { useEffect, useState } from 'react';

// A round button that appears after you have scrolled a long way down and takes you back to the top.
export default function ScrollTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setShow(window.scrollY > Math.max(700, window.innerHeight * 1.2))); };
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); };
  }, []);
  const up = () => {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  };
  return <button type="button" className={'totop' + (show ? ' on' : '')} onClick={up} aria-label="Back to top" tabIndex={show ? 0 : -1} aria-hidden={!show}>
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 15l7-7 7 7" /></svg>
  </button>;
}
