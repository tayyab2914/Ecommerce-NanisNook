import { ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { SizeGuide } from './size-guide';

export function ProductExtras() {
  return (
    <div className="space-y-4 border-t border-border pt-5">
      <SizeGuide />

      <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-surface-muted/50 p-3 text-center text-xs text-muted">
        <div className="flex flex-col items-center gap-1">
          <ShieldCheck className="h-5 w-5 text-foreground" />
          Secure checkout
        </div>
        <div className="flex flex-col items-center gap-1">
          <Truck className="h-5 w-5 text-foreground" />
          Cash on delivery
        </div>
        <div className="flex flex-col items-center gap-1">
          <RotateCcw className="h-5 w-5 text-foreground" />
          Easy returns
        </div>
      </div>

      <div className="divide-y divide-border rounded-lg border border-border">
        <details className="p-3">
          <summary className="cursor-pointer list-none text-sm font-medium text-foreground">
            Shipping
          </summary>
          <p className="mt-2 text-sm text-muted">
            Orders are processed within 1–2 business days and delivered shortly
            after, depending on your location.
          </p>
        </details>
        <details className="p-3">
          <summary className="cursor-pointer list-none text-sm font-medium text-foreground">
            Returns
          </summary>
          <p className="mt-2 text-sm text-muted">
            Return eligible items within 14 days of delivery. See our Shipping
            &amp; Returns page for details.
          </p>
        </details>
      </div>
    </div>
  );
}
