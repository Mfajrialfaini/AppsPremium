import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, AlertCircle, ShieldCheck, ChevronLeft, CreditCard, Wallet, Landmark } from 'lucide-react';
import { cartService, checkoutService } from '../../services/cart.service';
import { useAuth } from '../../stores/auth.store';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

const PAYMENT_METHODS = [
  { id: 'BANK_TRANSFER', label: 'Transfer Bank', icon: Landmark, desc: 'BCA, Mandiri, BNI, BRI' },
  { id: 'E_WALLET', label: 'E-Wallet', icon: Wallet, desc: 'GoPay, OVO, Dana, ShopeePay' },
  { id: 'CREDIT_CARD', label: 'Kartu Kredit', icon: CreditCard, desc: 'Visa, Mastercard, JCB' },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerWhatsapp: '',
    paymentMethod: 'BANK_TRANSFER',
  });
  const [error, setError] = useState('');

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartService.getCart,
    enabled: isAuthenticated,
  });

  // Pre-fill user data
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        customerName: user.name || '',
        customerEmail: user.email || '',
        customerWhatsapp: user.phone || '',
      }));
    }
  }, [user]);

  const checkoutMutation = useMutation({
    mutationFn: checkoutService.checkout,
    onSuccess: async (data) => {
      // Clear cart
      await queryClient.invalidateQueries({ queryKey: ['cart'] });
      // Go to order detail
      navigate(`/orders/${data.order.id}`);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Terjadi kesalahan saat memproses pesanan.');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    checkoutMutation.mutate(formData);
  };

  if (!isAuthenticated || (cart && cart.items.length === 0)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-warning mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-dark mb-2">Keranjang Kosong</h2>
          <p className="text-text-muted mb-6">Anda belum memiliki produk di keranjang untuk dicheckout.</p>
          <Link to="/products">
            <Button>Mulai Belanja</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const items = cart?.items || [];
  const subtotal = items.reduce((sum: number, item: any) => sum + (Number(item.product?.price) * item.quantity), 0);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <Link to="/cart" className="inline-flex items-center gap-2 text-text-muted hover:text-primary transition-colors mb-6 text-sm font-medium">
          <ChevronLeft className="w-4 h-4" />
          Kembali ke Keranjang
        </Link>
        
        <h1 className="text-2xl sm:text-3xl font-bold text-text-dark mb-8">Checkout</h1>

        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
          {/* Form Content */}
          <div className="w-full lg:w-2/3 space-y-8">
            
            {error && (
              <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
                <p className="text-sm text-danger font-medium">{error}</p>
              </div>
            )}

            {/* User Info */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-text-dark mb-6 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">1</span>
                Informasi Pemesan
              </h2>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-text-dark mb-2">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={e => setFormData({...formData, customerName: e.target.value})}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-text-dark mb-2">Email</label>
                    <input
                      type="email"
                      required
                      value={formData.customerEmail}
                      onChange={e => setFormData({...formData, customerEmail: e.target.value})}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-dark mb-2">WhatsApp (Opsional)</label>
                    <input
                      type="text"
                      value={formData.customerWhatsapp}
                      onChange={e => setFormData({...formData, customerWhatsapp: e.target.value})}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                      placeholder="0812..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-text-dark mb-6 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">2</span>
                Metode Pembayaran
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {PAYMENT_METHODS.map(method => {
                  const Icon = method.icon;
                  const isSelected = formData.paymentMethod === method.id;
                  
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: method.id})}
                      className={cn(
                        'p-4 rounded-2xl border text-left transition-all',
                        isSelected 
                          ? 'border-primary bg-primary/5 shadow-md shadow-primary/10 ring-1 ring-primary' 
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      )}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center',
                          isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'
                        )}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className={cn(
                          'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                          isSelected ? 'border-primary' : 'border-gray-300'
                        )}>
                          {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                        </div>
                      </div>
                      <h3 className={cn('font-bold mb-1', isSelected ? 'text-primary' : 'text-text-dark')}>{method.label}</h3>
                      <p className="text-xs text-text-muted">{method.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl shadow-gray-200/20 sticky top-24">
              <h2 className="text-xl font-bold text-text-dark mb-6">Ringkasan Pesanan</h2>
              
              <div className="space-y-4 mb-6">
                {items.map((item: any) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                      <span className="font-bold text-gray-300">{item.product?.name?.charAt(0)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-text-dark text-sm line-clamp-2 leading-tight mb-1">{item.product?.name}</p>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-text-muted">Qty: {item.quantity}</span>
                        <span className="text-sm font-semibold text-primary">{formatRp(Number(item.product?.price))}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-6 border-t border-gray-100 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Subtotal</span>
                  <span className="font-medium text-text-dark">{formatRp(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Biaya Layanan</span>
                  <span className="font-medium text-text-dark">Gratis</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 mb-8">
                <div className="flex justify-between items-end mb-1">
                  <span className="font-bold text-text-dark">Total</span>
                  <span className="text-3xl font-bold text-primary">{formatRp(subtotal)}</span>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full py-4 rounded-xl text-base shadow-lg shadow-primary/20 hover:shadow-primary/30"
                disabled={checkoutMutation.isPending}
              >
                {checkoutMutation.isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Memproses...
                  </div>
                ) : (
                  'Bayar Sekarang'
                )}
              </Button>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-6 h-6 text-success shrink-0" />
                  <p className="text-xs text-text-muted leading-relaxed">
                    Pembayaran Anda dijamin aman. License key akan langsung dikirim setelah pembayaran berhasil dikonfirmasi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
}
