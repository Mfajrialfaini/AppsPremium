import { Link } from 'react-router-dom';
import { Star, ChevronRight } from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { cn } from '../../utils/cn';

const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

export function ProductCard({ product }: { product: any }) {
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-soft-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full relative"
    >
      {/* Product Image Area */}
      <div className="aspect-[4/3] bg-gradient-to-br from-slate-50 to-gray-100 relative p-6 flex flex-col justify-between overflow-hidden">
        {/* Abstract shapes for premium feel */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/15 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-secondary/15 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
        
        <div className="relative z-10 flex justify-between items-start">
          {product.badge ? (
            <Badge
              variant={
                product.badge.toLowerCase().includes('best') ? 'orange' :
                product.badge.toLowerCase().includes('sale') || product.badge.toLowerCase().includes('hot') ? 'rose' :
                product.badge.toLowerCase().includes('new') ? 'cyan' :
                'primary'
              }
              className="shadow-sm backdrop-blur-md bg-white/90"
            >
              {product.badge}
            </Badge>
          ) : <div />}
          <div className="flex gap-1">
            {product.platform && (
              <span className="px-2 py-1 bg-white/70 backdrop-blur-md rounded-lg text-[10px] font-semibold text-text-muted shadow-sm uppercase tracking-wider">
                {product.platform.replace(/_/g, ' ')}
              </span>
            )}
          </div>
        </div>

        {/* Dummy/Placeholder Icon representing product */}
        <div className="relative z-10 self-center transform group-hover:scale-110 transition-transform duration-500 my-auto">
          <div className="w-20 h-20 rounded-3xl bg-white shadow-soft border border-gray-50 flex items-center justify-center">
            <span className="text-4xl font-black bg-gradient-primary bg-clip-text text-transparent">
              {product.name.charAt(0)}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-text-muted mb-3">
          <span className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-0.5 rounded-md font-medium">
            <Star className="w-3.5 h-3.5 fill-current" />
            {product.ratingAverage?.toFixed(1) || '0.0'}
          </span>
          <span>•</span>
          <span className="font-medium">{product.soldCount || 0} terjual</span>
        </div>
        
        <h3 className="font-bold text-text-dark text-lg leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
          {product.name}
        </h3>
        
        <p className="text-sm text-text-muted line-clamp-2 mb-4 flex-1">
          {product.shortDescription}
        </p>
        
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-50">
          <div>
            {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
              <p className="text-xs text-text-muted line-through mb-0.5">
                {formatRp(Number(product.compareAtPrice))}
              </p>
            )}
            <p className="font-bold text-primary text-xl tracking-tight">
              {formatRp(Number(product.price))}
            </p>
          </div>
          <Button variant="primary" size="icon" className="rounded-full w-10 h-10 group-hover:bg-primary-hover shadow-md">
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
      
      {/* Out of stock overlay */}
      {product.stock === 0 && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-20">
          <Badge variant="rose" className="text-sm px-4 py-1.5 shadow-lg">Habis Terjual</Badge>
        </div>
      )}
    </Link>
  );
}
