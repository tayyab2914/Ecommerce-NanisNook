import type { Prisma } from '@prisma/client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatMoney, toNumber } from '@/lib/utils/money';
import { orderStatusTone, orderStatusLabel } from '@/lib/utils/order-status';

type OrderWithDetails = Prisma.OrderGetPayload<{
  include: { items: true; shippingAddress: true; payments: true };
}>;

export function OrderSummary({ order }: { order: OrderWithDetails }) {
  const addr = order.shippingAddress;
  const cur = order.currency;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-lg font-semibold text-foreground">
          {order.orderNumber}
        </span>
        <Badge tone={orderStatusTone[order.status]}>
          {orderStatusLabel(order.status)}
        </Badge>
      </div>

      <Card>
        <CardContent className="space-y-3">
          {order.items.map((i) => (
            <div key={i.id} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0 text-muted">
                {i.productName}
                {i.variantName ? ` (${i.variantName})` : ''} × {i.quantity}
              </span>
              <span className="shrink-0 text-foreground">
                {formatMoney(i.lineTotal, cur)}
              </span>
            </div>
          ))}

          <div className="space-y-1 border-t border-border pt-3 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatMoney(order.subtotal, cur)}</span>
            </div>
            {toNumber(order.discountTotal) > 0 && (
              <div className="flex justify-between text-muted">
                <span>Discount</span>
                <span>-{formatMoney(order.discountTotal, cur)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span>{formatMoney(order.shippingTotal, cur)}</span>
            </div>
            <div className="flex justify-between pt-1 font-semibold text-foreground">
              <span>Total</span>
              <span>{formatMoney(order.grandTotal, cur)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {addr && (
        <Card>
          <CardContent className="space-y-0.5 text-sm text-muted">
            <h3 className="mb-2 text-sm font-semibold text-foreground">
              Shipping to
            </h3>
            <p>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
            <p>
              {addr.city}
              {addr.state ? `, ${addr.state}` : ''} {addr.postalCode}
            </p>
            <p>{addr.country}</p>
          </CardContent>
        </Card>
      )}

      <p className="text-sm text-muted">Payment method: Cash on Delivery</p>
    </div>
  );
}
