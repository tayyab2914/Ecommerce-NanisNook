'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const KEY = 'store_announcement_dismissed_v1';
const MESSAGE =
  'Handmade with love · Nationwide delivery across Pakistan · Cash on delivery';

export function AnnouncementBar() {
  // Start hidden to avoid a flash for users who've dismissed it.
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHidden(localStorage.getItem(KEY) === '1');
  }, []);

  if (hidden) return null;

  return (
    <div className="relative bg-primary px-8 py-2 text-center text-xs font-medium text-primary-foreground">
      {MESSAGE}
      <button
        type="button"
        onClick={() => {
          try {
            localStorage.setItem(KEY, '1');
          } catch {
            /* ignore */
          }
          setHidden(true);
        }}
        aria-label="Dismiss announcement"
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:opacity-70"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
