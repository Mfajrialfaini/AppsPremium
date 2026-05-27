import { Star } from 'lucide-react';
import { cn } from '../../utils/cn';

// ─── Types ──────────────────────────────────────────────────────────────────
interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  count?: number;
  className?: string;
}

const sizeMap = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

const textSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

// ─── Component ──────────────────────────────────────────────────────────────
export function RatingStars({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = false,
  count,
  className,
}: RatingStarsProps) {
  const clampedRating = Math.min(Math.max(0, rating), maxRating);

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxRating }).map((_, i) => {
          const fillPercent = Math.min(Math.max(clampedRating - i, 0), 1);

          return (
            <span key={i} className="relative">
              {/* Empty star (background) */}
              <Star
                className={cn(sizeMap[size], 'text-gray-200')}
                fill="currentColor"
                strokeWidth={0}
              />

              {/* Filled star (overlay) – uses clip for partial fills */}
              {fillPercent > 0 && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fillPercent * 100}%` }}
                >
                  <Star
                    className={cn(sizeMap[size], 'text-amber-400')}
                    fill="currentColor"
                    strokeWidth={0}
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>

      {showValue && (
        <span
          className={cn(
            'font-semibold text-text-dark',
            textSizeMap[size],
          )}
        >
          {clampedRating.toFixed(1)}
        </span>
      )}

      {count !== undefined && (
        <span className={cn('text-text-muted', textSizeMap[size])}>
          ({count})
        </span>
      )}
    </div>
  );
}
