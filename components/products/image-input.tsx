'use client';

import { useState } from 'react';
import { Upload } from 'lucide-react';

interface Preview {
  name: string;
  url: string;
}

export function ImageInput() {
  const [previews, setPreviews] = useState<Preview[]>([]);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setPreviews(files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })));
  }

  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-surface px-4 py-8 text-center hover:bg-surface-muted">
        <Upload className="h-6 w-6 text-muted" />
        <span className="text-sm text-muted">
          Click to select images — JPG, PNG, or WEBP (max 5MB each)
        </span>
        <input
          type="file"
          name="images"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          onChange={onChange}
        />
      </label>

      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {previews.map((p, i) => (
            <div
              key={i}
              className="relative aspect-square overflow-hidden rounded-md border border-border bg-surface-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.url}
                alt={p.name}
                className="h-full w-full object-contain p-1"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
