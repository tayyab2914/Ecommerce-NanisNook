'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { buttonClasses } from '@/components/ui/button';

/** Search icon that reveals a full-width search row beneath the header. */
export function HeaderSearch() {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Focus the field when the row opens; close on Escape.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = inputRef.current?.value.trim() ?? '';
    setOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close search' : 'Search'}
        aria-expanded={open}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface-muted"
      >
        {open ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
      </button>

      {open && (
        <div className="animate-slide-in-up absolute inset-x-0 top-full border-b border-border bg-surface shadow-sm">
          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3"
          >
            <Search className="h-5 w-5 shrink-0 text-muted" />
            <input
              ref={inputRef}
              name="q"
              type="search"
              placeholder="Search products..."
              className="h-9 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
            />
            <button type="submit" className={buttonClasses('primary', 'sm')}>
              Search
            </button>
          </form>
        </div>
      )}
    </>
  );
}
