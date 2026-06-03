'use client';

import { useState, useTransition } from 'react';
import type { OrderStatus } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { useToast } from '@/components/ui/toast';
import { orderStatusLabel } from '@/lib/utils/order-status';
import {
  updateOrderStatus,
  setOrderTracking,
} from '@/app/admin/(panel)/orders/actions';

const ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'SHIPPED',
  'DELIVERED',
  'COMPLETED',
  'CANCELLED',
  'REFUNDED',
];

export function OrderStatusForm({
  orderId,
  status,
  carrier,
  trackingNumber,
}: {
  orderId: string;
  status: OrderStatus;
  carrier: string;
  trackingNumber: string;
}) {
  const { toast } = useToast();
  const [statusPending, startStatus] = useTransition();
  const [trackingPending, startTracking] = useTransition();
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(status);

  function saveStatus() {
    startStatus(async () => {
      try {
        await updateOrderStatus(orderId, selectedStatus);
        toast('Order status updated.', 'success');
      } catch {
        toast('Failed to update order status.', 'error');
      }
    });
  }

  function saveTracking(formData: FormData) {
    startTracking(async () => {
      try {
        await setOrderTracking(orderId, formData);
        toast('Tracking details saved.', 'success');
      } catch {
        toast('Failed to save tracking details.', 'error');
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <FormField label="Order status" htmlFor="order-status">
          <Select
            id="order-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {orderStatusLabel(s)}
              </option>
            ))}
          </Select>
        </FormField>
        <Button
          type="button"
          onClick={saveStatus}
          loading={statusPending}
          disabled={trackingPending}
        >
          Save status
        </Button>
      </div>

      <form action={saveTracking} className="space-y-3">
        <FormField label="Carrier" htmlFor="order-carrier">
          <Input
            id="order-carrier"
            name="carrier"
            defaultValue={carrier}
            placeholder="e.g. UPS"
          />
        </FormField>
        <FormField label="Tracking number" htmlFor="order-tracking">
          <Input
            id="order-tracking"
            name="trackingNumber"
            defaultValue={trackingNumber}
            placeholder="e.g. 1Z999AA10123456784"
          />
        </FormField>
        <Button type="submit" loading={trackingPending} disabled={statusPending}>
          Save tracking
        </Button>
      </form>
    </div>
  );
}
