'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils/cn';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: 'left' | 'right';
  label?: string;
  /** Extra classes for the panel (e.g. width or background overrides). */
  className?: string;
  children: React.ReactNode;
}

/**
 * Slide-in panel using a mount-then-transition: the panel is mounted in its
 * off-screen position first, then transitioned in on the next frame — so it
 * reliably animates on both enter AND exit (a one-shot keyframe on mount does
 * neither dependably). Portaled to <body> to escape the header's backdrop-blur
 * containing block, which would otherwise clip a `fixed` overlay.
 */
export function Drawer({
  open,
  onClose,
  side = 'right',
  label,
  className,
  children,
}: DrawerProps) {
  const [rendered, setRendered] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRendered(true);
      // Double rAF: guarantees the off-screen frame paints before we flip
      // `shown`, so the transform transition actually runs.
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setShown(true));
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    setShown(false);
    const t = setTimeout(() => setRendered(false), 300);
    return () => clearTimeout(t);
  }, [open]);

  // While mounted: lock body scroll and close on Escape.
  useEffect(() => {
    if (!rendered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [rendered, onClose]);

  if (!rendered) return null;

  const hiddenTransform =
    side === 'right' ? 'translate-x-full' : '-translate-x-full';

  return createPortal(
    <div className="fixed inset-0 z-[90]">
      <div
        className={cn(
          'absolute inset-0 bg-black/50 transition-opacity duration-300 motion-reduce:transition-none',
          shown ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn(
          'absolute top-0 flex h-full w-full max-w-md flex-col bg-card shadow-xl transition-transform duration-300 ease-out motion-reduce:transition-none',
          side === 'right' ? 'right-0' : 'left-0',
          shown ? 'translate-x-0' : hiddenTransform,
          className,
        )}
      >
        {children}
      </aside>
    </div>,
    document.body,
  );
}
