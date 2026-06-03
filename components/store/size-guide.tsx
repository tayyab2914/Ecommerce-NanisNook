'use client';

import { useState } from 'react';
import { Ruler } from 'lucide-react';
import { Modal } from '@/components/ui/modal';

const ROWS = [
  { size: 'S', chest: '34–36"', waist: '28–30"' },
  { size: 'M', chest: '38–40"', waist: '32–34"' },
  { size: 'L', chest: '42–44"', waist: '36–38"' },
  { size: 'XL', chest: '46–48"', waist: '40–42"' },
];

export function SizeGuide() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
      >
        <Ruler className="h-4 w-4" />
        Size guide
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Size guide">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted">
              <th className="py-2 font-medium">Size</th>
              <th className="py-2 font-medium">Chest</th>
              <th className="py-2 font-medium">Waist</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.size} className="border-b border-border last:border-0">
                <td className="py-2 font-medium text-foreground">{r.size}</td>
                <td className="py-2 text-muted">{r.chest}</td>
                <td className="py-2 text-muted">{r.waist}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted">
          Measurements are approximate — this is a sample chart you can tailor per
          product.
        </p>
      </Modal>
    </>
  );
}
