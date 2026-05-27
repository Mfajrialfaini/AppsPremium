import { Package } from 'lucide-react';
import { cn } from '../../utils/cn';
import { ProductCard } from './ProductCard';
import type { Product } from '../../types';

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  emptyMessage?: string;
  emptyDescription?: string;
  columns?: 3 | 4;
  className?: string;
  onAddToCart?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  wishlistedIds?: Set<string>;
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm animate-pulse">
      <div className="h-48 bg-gray-100" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-gray-100 rounded-lg w-3/4" />
        <div className="space-y-2">
          <div className="h-3 bg-gray-100 rounded w-full" />
          <div className="h-3 bg-gray-100 rounded w-2/3" />
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="w-3.5 h-3.5 bg-gray-100 rounded" />
          ))}
        </div>
        <div className="flex items-center justify-between">
          <div className="h-5 bg-gray-100 rounded w-24" />
          <div className="h-5 bg-gray-100 rounded-full w-16" />
        </div>
        <div className="h-10 bg-gray-100 rounded-xl w-full" />
      </div>
    </div>
  );
}

function EmptyState({
  message,
  description,
}: {
  message: string;
  description: string;
}) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 px-4">
      <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mb-6">
        <Package className="w-10 h-10 text-gray-300" />
      </div>
      <h3 className="text-lg font-semibold text-text-dark mb-2">{message}</h3>
      <p className="text-sm text-text-muted text-center max-w-sm">{description}</p>
    </div>
  );
}

export function ProductGrid({
  products,
  isLoading = false,
  emptyMessage = 'Tidak ada produk',
  emptyDescription = 'Belum ada produk yang tersedia saat ini. Coba lagi nanti.',
  columns = 4,
  className,
  onAddToCart,
  onToggleWishlist,
  wishlistedIds = new Set(),
}: ProductGridProps) {
  const gridCols = columns === 3
    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  if (isLoading) {
    return (
      <div className={cn('grid gap-6', gridCols, className)}>
        {Array.from({ length: columns * 2 }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className={cn('grid', className)}>
        <EmptyState message={emptyMessage} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div className={cn('grid gap-6', gridCols, className)}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onToggleWishlist={onToggleWishlist}
          isWishlisted={wishlistedIds.has(product.id)}
        />
      ))}
    </div>
  );
}
