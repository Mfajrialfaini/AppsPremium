import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  Shield, CheckCircle2, ChevronRight, Star, AlertCircle, 
  ShoppingCart, Heart, MonitorPlay, Zap, KeyRound 
} from 'lucide-react';
import { productService } from '../../services/product.service';
import { cartService } from '../../services/cart.service';
import { useAuth } from '../../stores/auth.store';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [addingToCart, setAddingToCart] = useState(false);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productService.getProductBySlug(slug!),
    enabled: !!slug,
  });

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    setAddingToCart(true);
    try {
      await cartService.addItem(product.id, 1);
      navigate('/cart');
    } catch (err) {
      alert('Gagal menambahkan ke keranjang');
    } finally {
      setAddingToCart(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 animate-pulse">
          <div className="h-8 w-64 bg-gray-200 rounded mb-8" />
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="w-full lg:w-2/3 h-[500px] bg-gray-200 rounded-3xl" />
            <div className="w-full lg:w-1/3 space-y-6">
              <div className="h-10 bg-gray-200 rounded w-3/4" />
              <div className="h-24 bg-gray-200 rounded" />
              <div className="h-16 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-danger mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-dark mb-2">Produk Tidak Ditemukan</h2>
          <p className="text-text-muted mb-6">Produk yang Anda cari mungkin telah dihapus atau tidak tersedia.</p>
          <Link to="/products">
            <Button>Kembali ke Katalog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Breadcrumbs */}
      <div className="bg-white border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center text-sm">
          <Link to="/" className="text-text-muted hover:text-primary transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-gray-300" />
          <Link to="/products" className="text-text-muted hover:text-primary transition-colors">Katalog</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-gray-300" />
          {product.category && (
            <>
              <Link to={`/products?category=${product.category.slug}`} className="text-text-muted hover:text-primary transition-colors">
                {product.category.name}
              </Link>
              <ChevronRight className="w-4 h-4 mx-2 text-gray-300" />
            </>
          )}
          <span className="text-text-dark font-medium truncate max-w-xs">{product.name}</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          
          {/* Left Column: Media & Details */}
          <div className="w-full lg:w-2/3 space-y-8">
            
            {/* Main Image Banner */}
            <div className="bg-white rounded-3xl p-8 lg:p-16 border border-gray-100 shadow-sm relative overflow-hidden flex items-center justify-center min-h-[400px]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-3xl" />
              
              <div className="relative z-10 w-32 h-32 rounded-3xl bg-white shadow-xl border border-gray-100 flex items-center justify-center transform hover:scale-105 transition-transform duration-500">
                <span className="text-6xl font-bold bg-gradient-to-br from-primary to-secondary bg-clip-text text-transparent">
                  {product.name.charAt(0)}
                </span>
              </div>
            </div>

            {/* Description Tab */}
            <div className="bg-white rounded-3xl p-6 lg:p-8 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-text-dark mb-4">Deskripsi Produk</h2>
              <div className="prose prose-sm md:prose-base prose-blue max-w-none text-text-muted">
                {product.description?.split('\n').map((para: string, i: number) => (
                  <p key={i}>{para}</p>
                )) || <p>{product.shortDescription}</p>}
              </div>
            </div>

            {/* Features/Info Specs */}
            <div className="bg-white rounded-3xl p-6 lg:p-8 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-text-dark mb-6">Informasi Lisensi</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <KeyRound className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-text-dark text-sm">Tipe Lisensi</h4>
                    <p className="text-text-muted text-sm">{product.licenseType?.replace(/_/g, ' ')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
                    <MonitorPlay className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-text-dark text-sm">Platform</h4>
                    <p className="text-text-muted text-sm">{product.platform?.replace(/_/g, ' ')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-text-dark text-sm">Garansi</h4>
                    <p className="text-text-muted text-sm">100% Original, Penggantian jika gagal</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-text-dark text-sm">Pengiriman</h4>
                    <p className="text-text-muted text-sm">Instan via Email & Dashboard</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Legal Note */}
            {product.legalNote && (
              <div className="bg-gray-100/50 rounded-2xl p-6 border border-gray-200/50">
                <h4 className="font-semibold text-text-dark text-sm mb-2">Penting Diketahui</h4>
                <p className="text-xs text-text-muted leading-relaxed">{product.legalNote}</p>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Checkout Panel */}
          <div className="w-full lg:w-1/3">
            <div className="sticky top-24 space-y-6">
              
              {/* Main Purchase Card */}
              <div className="bg-white rounded-3xl p-6 lg:p-8 border border-gray-100 shadow-xl shadow-gray-200/20">
                {product.badge && (
                  <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-lg uppercase tracking-wider mb-4">
                    {product.badge}
                  </span>
                )}
                
                <h1 className="text-2xl lg:text-3xl font-bold text-text-dark mb-2 leading-tight">
                  {product.name}
                </h1>
                
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex items-center gap-1 text-sm font-medium text-text-dark">
                    <Star className="w-4 h-4 text-warning fill-warning" />
                    {product.ratingAverage?.toFixed(1) || '0.0'}
                  </div>
                  <span className="text-gray-300">•</span>
                  <div className="text-sm text-text-muted">
                    {product.soldCount} Terjual
                  </div>
                </div>

                {/* Price */}
                <div className="mb-8">
                  {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-text-muted line-through">
                        {formatRp(Number(product.compareAtPrice))}
                      </span>
                      <span className="px-2 py-0.5 bg-danger/10 text-danger text-xs font-bold rounded">
                        Hemat {Math.round(((Number(product.compareAtPrice) - Number(product.price)) / Number(product.compareAtPrice)) * 100)}%
                      </span>
                    </div>
                  )}
                  <div className="text-4xl font-bold text-primary">
                    {formatRp(Number(product.price))}
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center justify-between py-4 border-y border-gray-100 mb-6">
                  <span className="text-sm text-text-muted">Status Stok</span>
                  <div className="flex items-center gap-2">
                    {isOutOfStock ? (
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-danger/10 text-danger text-xs font-bold rounded-lg">
                        <div className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" />
                        Habis
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-success/10 text-success text-xs font-bold rounded-lg">
                        <div className="w-1.5 h-1.5 rounded-full bg-success" />
                        Tersedia ({product.stock})
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || addingToCart}
                    className="w-full py-4 text-base rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30"
                  >
                    {addingToCart ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Memproses...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <ShoppingCart className="w-5 h-5" />
                        Tambah ke Keranjang
                      </div>
                    )}
                  </Button>
                  
                  <Button variant="outline" className="w-full py-4 rounded-xl text-text-dark border-gray-200 hover:bg-gray-50">
                    <Heart className="w-5 h-5 mr-2" />
                    Tambah ke Wishlist
                  </Button>
                </div>
              </div>

              {/* Vendor Info */}
              {product.vendor && (
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                    <span className="font-bold text-gray-500">{product.vendor.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Dijual oleh</p>
                    <p className="font-bold text-text-dark">{product.vendor.name}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
                </div>
              )}
              
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
