import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Package } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Badge } from '../ui/Badge';
import { RatingStars } from '../common/RatingStars';
import { PriceDisplay } from '../common/PriceDisplay';
import type { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  className?: string;
  onAddToCart?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  isWishlisted?: boolean;
}

const licenseColors: Record<string, 'primary' | 'secondary' | 'accent' | 'success'> = {
  lifetime: 'success',
  annual: 'primary',
  monthly: 'secondary',
  'one-time': 'accent',
};

const licenseLabels: Record<string, string> = {
  lifetime: 'Lifetime',
  annual: 'Annual',
  monthly: 'Monthly',
  'one-time': 'One-time',
};

export function ProductCard({
  product,
  className,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}: ProductCardProps) {
  return (
    <div
      className={cn(
        'group relative bg-white rounded-2xl border border-gray-100 overflow-hidden',
        'shadow-sm hover:shadow-xl',
        'transform hover:-translate-y-1',
        'transition-all duration-300 ease-out',
        className
      )}
    >
      {/* Image Area */}
      <Link to={`/products/${product.slug}`} className="block relative">
        <div className="relative h-48 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
          {product.logo || product.images?.[0] ? (
            <img
              src={product.logo || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-16 h-16 text-gray-200" />
            </div>
          )}

          {/* Gradient Overlay on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Badge */}
        {product.badge && (
          <div className="absolute top-3 right-3">
            <Badge variant="warning" size="sm" className="shadow-sm backdrop-blur-sm">
              {product.badge}
            </Badge>
          </div>
        )}
      </Link>

      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          onToggleWishlist?.(product);
        }}
        className={cn(
          'absolute top-3 left-3 w-8 h-8 rounded-full flex items-center justify-center',
          'transition-all duration-200 z-10',
          isWishlisted
            ? 'bg-danger/10 text-danger'
            : 'bg-white/80 backdrop-blur-sm text-text-muted hover:text-danger hover:bg-white shadow-sm'
        )}
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart
          className="w-4 h-4"
          fill={isWishlisted ? 'currentColor' : 'none'}
        />
      </button>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <Link to={`/products/${product.slug}`}>
          <h3 className="font-semibold text-text-dark leading-snug truncate group-hover:text-primary transition-colors duration-200">
            {product.name}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-sm text-text-muted line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        {/* Rating */}
        <RatingStars
          rating={product.rating}
          showCount
          count={product.ratingCount}
          size="sm"
        />

        {/* Price + License Type */}
        <div className="flex items-end justify-between gap-2">
          <PriceDisplay
            price={product.price}
            salePrice={product.salePrice}
            size="sm"
          />
          <Badge
            variant={licenseColors[product.licenseType] || 'default'}
            size="sm"
          >
            {licenseLabels[product.licenseType] || product.licenseType}
          </Badge>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={() => onAddToCart?.(product)}
          className={cn(
            'w-full flex items-center justify-center gap-2',
            'bg-primary/5 hover:bg-primary text-primary hover:text-white',
            'rounded-xl py-2.5 text-sm font-semibold',
            'transition-all duration-200',
            'border border-primary/20 hover:border-primary'
          )}
        >
          <ShoppingCart className="w-4 h-4" />
          Tambah ke Keranjang
        </button>
      </div>
    </div>
  );
}
