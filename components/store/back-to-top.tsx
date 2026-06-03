'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed bottom-36 right-4 z-40 animate-fade-in rounded-full border border-border bg-card p-3 text-foreground shadow-lg transition hover:bg-surface-muted sm:bottom-22"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
