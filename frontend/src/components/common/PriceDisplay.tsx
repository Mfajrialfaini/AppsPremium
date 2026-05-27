import { cn } from '../../utils/cn';
import { Badge } from '../ui/Badge';

// ─── Types ──────────────────────────────────────────────────────────────────
interface PriceDisplayProps {
  price: number;
  compareAtPrice?: number | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const priceSize = {
  sm: 'text-sm',
  md: 'text-lg',
  lg: 'text-2xl',
};

const compareSize = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

// ─── Helpers ────────────────────────────────────────────────────────────────
function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getDiscountPercent(price: number, compareAt: number): number {
  if (compareAt <= 0) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

// ─── Component ──────────────────────────────────────────────────────────────
export function PriceDisplay({
  price,
  compareAtPrice,
  size = 'md',
  className,
}: PriceDisplayProps) {
  const hasDiscount =
    compareAtPrice !== null &&
    compareAtPrice !== undefined &&
    compareAtPrice > price;

  const discount = hasDiscount
    ? getDiscountPercent(price, compareAtPrice!)
    : 0;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className={cn('font-bold text-text-dark', priceSize[size])}>
        {formatRupiah(price)}
      </span>

      {hasDiscount && (
        <>
          <span
            className={cn(
              'font-medium text-text-muted line-through',
              compareSize[size],
            )}
          >
            {formatRupiah(compareAtPrice!)}
          </span>

          {discount > 0 && (
            <Badge variant="danger" size="sm">
              -{discount}%
            </Badge>
          )}
        </>
      )}
    </div>
  );
}
