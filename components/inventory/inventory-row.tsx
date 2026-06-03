'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { Package } from 'lucide-react';
import { updateInventory } from '@/app/admin/(panel)/inventory/actions';
import { TR, TD } from '@/components/ui/table';
import { Input, Checkbox } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import type { InventoryItem } from '@/lib/data/inventory';

const statusMeta: Record<string, { tone: BadgeTone; label: string }> = {
  in: { tone: 'success', label: 'In stock' },
  low: { tone: 'warning', label: 'Low' },
  out: { tone: 'danger', label: 'Out' },
  untracked: { tone: 'neutral', label: 'Untracked' },
};

export function InventoryRow({ item }: { item: InventoryItem }) {
  const [qty, setQty] = useState(String(item.quantity));
  const [threshold, setThreshold] = useState(String(item.lowStockThreshold));
  const [track, setTrack] = useState(item.trackInventory);
  const [pending, start] = useTransition();
  const { toast } = useToast();

  const q = Number(qty);
  const t = Number(threshold);
  const status = !track ? 'untracked' : q <= 0 ? 'out' : q <= t ? 'low' : 'in';
  const { tone, label } = statusMeta[status];

  const dirty =
    String(item.quantity) !== qty ||
    String(item.lowStockThreshold) !== threshold ||
    item.trackInventory !== track;

  function save() {
    const fd = new FormData();
    fd.set('quantity', qty);
    fd.set('lowStockThreshold', threshold);
    if (track) fd.set('trackInventory', 'on');
    start(async () => {
      const res = await updateInventory(item.variantId, fd);
      if (res.error) toast(res.error, 'error');
      else toast('Inventory updated.', 'success');
    });
  }

  return (
    <TR>
      <TD>
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt=""
                fill
                sizes="40px"
                className="object-contain p-0.5"
              />
            ) : (
              <Package className="absolute inset-0 m-auto h-4 w-4 text-muted" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">
              {item.productName}
            </p>
            <p className="truncate text-xs text-muted">
              {item.variantName} · {item.sku}
            </p>
          </div>
        </div>
      </TD>
      <TD>
        <Badge tone={tone}>{label}</Badge>
      </TD>
      <TD>
        <Input
          type="number"
          min="0"
          step="1"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="h-9 w-24"
        />
      </TD>
      <TD>
        <Input
          type="number"
          min="0"
          step="1"
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
          className="h-9 w-24"
        />
      </TD>
      <TD>
        <Checkbox
          checked={track}
          onChange={(e) => setTrack(e.target.checked)}
        />
      </TD>
      <TD className="text-right">
        <Button size="sm" disabled={!dirty} loading={pending} onClick={save}>
          Save
        </Button>
      </TD>
    </TR>
  );
}
