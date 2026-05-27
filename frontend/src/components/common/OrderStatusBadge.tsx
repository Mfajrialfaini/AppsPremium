import { Badge } from '../ui/Badge';
import type { BadgeProps } from './types';

// ─── Status Config ──────────────────────────────────────────────────────────
const orderStatusConfig: Record<
  string,
  { label: string; variant: BadgeProps['variant']; dot: boolean }
> = {
  PENDING_PAYMENT: {
    label: 'Menunggu Pembayaran',
    variant: 'warning',
    dot: true,
  },
  PAID: {
    label: 'Dibayar',
    variant: 'primary',
    dot: true,
  },
  PROCESSING: {
    label: 'Diproses',
    variant: 'info',
    dot: true,
  },
  COMPLETED: {
    label: 'Selesai',
    variant: 'success',
    dot: true,
  },
  CANCELLED: {
    label: 'Dibatalkan',
    variant: 'danger',
    dot: true,
  },
  REFUNDED: {
    label: 'Dikembalikan',
    variant: 'outline',
    dot: true,
  },
  EXPIRED: {
    label: 'Kedaluwarsa',
    variant: 'outline',
    dot: true,
  },
};

// ─── Types ──────────────────────────────────────────────────────────────────
interface OrderStatusBadgeProps {
  status: string;
  className?: string;
}

// ─── Component ──────────────────────────────────────────────────────────────
export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const config = orderStatusConfig[status] ?? {
    label: status,
    variant: 'outline' as const,
    dot: false,
  };

  return (
    <Badge variant={config.variant} dot={config.dot} size="sm" className={className}>
      {config.label}
    </Badge>
  );
}
