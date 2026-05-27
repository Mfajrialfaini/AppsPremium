import { cn } from '../../utils/cn';

// ─── Types ──────────────────────────────────────────────────────────────────
type SkeletonVariant = 'text' | 'circle' | 'card' | 'table-row' | 'rect';

interface LoadingSkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
  count?: number;
  width?: string;
  height?: string;
}

// ─── Shimmer base ───────────────────────────────────────────────────────────
function ShimmerBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]',
        className,
      )}
    />
  );
}

// ─── Variant Renderers ──────────────────────────────────────────────────────
function TextSkeleton({ count = 3, className }: { count: number; className?: string }) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <ShimmerBlock
          key={i}
          className={cn(
            'h-4',
            i === count - 1 ? 'w-3/4' : 'w-full',
          )}
        />
      ))}
    </div>
  );
}

function CircleSkeleton({ className }: { className?: string }) {
  return <ShimmerBlock className={cn('h-12 w-12 rounded-full', className)} />;
}

function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-gray-100 bg-white p-6 shadow-soft',
        className,
      )}
    >
      <ShimmerBlock className="mb-4 h-40 w-full rounded-2xl" />
      <ShimmerBlock className="mb-3 h-5 w-3/4" />
      <ShimmerBlock className="mb-2 h-4 w-full" />
      <ShimmerBlock className="mb-4 h-4 w-1/2" />
      <div className="flex items-center justify-between">
        <ShimmerBlock className="h-6 w-24" />
        <ShimmerBlock className="h-10 w-20 rounded-xl" />
      </div>
    </div>
  );
}

function TableRowSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-4 border-b border-gray-50 px-4 py-3',
        className,
      )}
    >
      <ShimmerBlock className="h-4 w-8" />
      <ShimmerBlock className="h-4 w-40" />
      <ShimmerBlock className="h-4 w-24" />
      <ShimmerBlock className="h-4 w-20" />
      <ShimmerBlock className="h-4 w-16 ml-auto" />
    </div>
  );
}

function RectSkeleton({
  className,
  width,
  height,
}: {
  className?: string;
  width?: string;
  height?: string;
}) {
  return (
    <ShimmerBlock
      className={className}
      // Inline styles only when explicit sizing is requested
      {...(width || height
        ? { style: { width: width || '100%', height: height || '1rem' } }
        : { style: { width: '100%', height: '1rem' } })}
    />
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────
export function LoadingSkeleton({
  variant = 'text',
  className,
  count = 3,
  width,
  height,
}: LoadingSkeletonProps) {
  switch (variant) {
    case 'text':
      return <TextSkeleton count={count} className={className} />;
    case 'circle':
      return <CircleSkeleton className={className} />;
    case 'card':
      return (
        <div className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3', className)}>
          {Array.from({ length: count }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      );
    case 'table-row':
      return (
        <div className={className}>
          {Array.from({ length: count }).map((_, i) => (
            <TableRowSkeleton key={i} />
          ))}
        </div>
      );
    case 'rect':
      return <RectSkeleton className={className} width={width} height={height} />;
    default:
      return <TextSkeleton count={count} className={className} />;
  }
}
