import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShoppingCart, Trash2, ShieldCheck, ChevronRight, AlertCircle, ShoppingBag } from 'lucide-react';
import { cartService } from '../../services/cart.service';
import { useAuth } from '../../stores/auth.store';
import { Button } from '../../components/ui/Button';

const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

export default function CartPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartService.getCart,
    enabled: isAuthenticated,
  });

  const removeItemMutation = useMutation({
    mutationFn: cartService.removeItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-text-dark mb-2">Keranjang Kosong</h2>
          <p className="text-text-muted mb-8">Silakan masuk ke akun Anda terlebih dahulu untuk melihat dan mengelola keranjang belanja.</p>
          <div className="flex flex-col gap-3">
            <Link to="/login">
              <Button className="w-full">Masuk ke Akun</Button>
            </Link>
            <Link to="/products">
              <Button variant="outline" className="w-full">Jelajahi Produk</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-8 w-48 bg-gray-200 rounded mb-8 animate-pulse" />
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="w-full lg:w-2/3 space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-2xl animate-pulse" />
              ))}
            </div>
            <div className="w-full lg:w-1/3">
              <div className="h-64 bg-gray-200 rounded-2xl animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const items = cart?.items || [];
  const subtotal = items.reduce((sum: number, item: any) => sum + (Number(item.product?.price) * item.quantity), 0);
  const total = subtotal; // Diskon bisa ditambahkan nanti

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-white shadow-sm border border-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-6 transform -rotate-6">
            <ShoppingBag className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-text-dark mb-2">Keranjang Anda Kosong</h2>
          <p className="text-text-muted mb-8 text-sm leading-relaxed">
            Sepertinya Anda belum menambahkan produk apapun ke keranjang. 
            Jelajahi koleksi lisensi dan template premium kami sekarang.
          </p>
          <Link to="/products">
            <Button className="px-8 rounded-xl shadow-lg shadow-primary/20">Mulai Belanja</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-text-dark">Keranjang Belanja</h1>
          <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-bold rounded-full">
            {items.length} Item
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Item List */}
          <div className="w-full lg:w-2/3 space-y-4">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-2 sm:p-4">
              {items.map((item: any) => (
                <div key={item.id} className="flex flex-col sm:flex-row gap-4 p-4 hover:bg-gray-50 rounded-2xl transition-colors border-b border-gray-50 last:border-0">
                  <Link to={`/products/${item.product?.slug}`} className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-gray-100 shrink-0 border border-gray-200 flex items-center justify-center">
                    <span className="text-3xl font-bold text-gray-300">{item.product?.name?.charAt(0)}</span>
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <Link to={`/products/${item.product?.slug}`} className="font-bold text-text-dark hover:text-primary transition-colors text-lg line-clamp-2 leading-tight">
                          {item.product?.name}
                        </Link>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="px-2 py-0.5 bg-gray-100 text-text-muted text-xs rounded-md">
                            {item.product?.platform?.replace(/_/g, ' ')}
                          </span>
                          <span className="px-2 py-0.5 bg-gray-100 text-text-muted text-xs rounded-md">
                            {item.product?.licenseType?.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </div>
                      <p className="font-bold text-primary whitespace-nowrap">
                        {formatRp(Number(item.product?.price))}
                      </p>
                    </div>
                    
                    <div className="mt-auto pt-4 flex items-center justify-between">
                      <div className="text-sm text-text-muted">
                        Qty: <span className="font-medium text-text-dark">{item.quantity}</span>
                      </div>
                      <button
                        onClick={() => removeItemMutation.mutate(item.id)}
                        disabled={removeItemMutation.isPending}
                        className="text-sm text-danger hover:text-red-600 font-medium flex items-center gap-1.5 p-2 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Hapus</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <Link to="/products" className="inline-flex items-center gap-2 text-primary font-medium hover:text-primary-hover text-sm px-4">
              Lanjut Belanja <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm sticky top-24">
              <h2 className="text-xl font-bold text-text-dark mb-6">Ringkasan Pesanan</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-text-muted">
                  <span>Subtotal ({items.length} item)</span>
                  <span className="font-medium text-text-dark">{formatRp(subtotal)}</span>
                </div>
                <div className="flex justify-between text-text-muted">
                  <span>Diskon</span>
                  <span className="text-success font-medium">- {formatRp(0)}</span>
                </div>
                <div className="flex justify-between text-text-muted">
                  <span>Pajak</span>
                  <span className="font-medium text-text-dark">Termasuk</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 mb-8">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-text-dark">Total Pembayaran</span>
                  <span className="text-2xl font-bold text-primary">{formatRp(total)}</span>
                </div>
              </div>

              <Link to="/checkout" className="block">
                <Button className="w-full py-4 rounded-xl text-base shadow-lg shadow-primary/20 hover:shadow-primary/30">
                  Lanjut ke Checkout
                </Button>
              </Link>

              <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-text-muted text-center">
                <ShieldCheck className="w-4 h-4 text-success" />
                <span>Transaksi dijamin 100% aman dan terenkripsi</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
