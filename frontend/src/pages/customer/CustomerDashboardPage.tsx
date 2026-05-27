import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Key, ShoppingBag, AlertTriangle, Wallet, ArrowRight,
  Star, Clock, Shield, Package, ChevronRight, Sparkles,
} from 'lucide-react';
import { customerService } from '../../services/customer.service';
import { orderService } from '../../services/order.service';
import { licenseKeyService } from '../../services/license.service';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

const statusColors: Record<string, string> = {
  PENDING_PAYMENT: 'warning',
  PAID: 'primary',
  PROCESSING: 'secondary',
  LICENSE_SENT: 'accent',
  COMPLETED: 'success',
  CANCELLED: 'danger',
};

function StatCard({ icon: Icon, label, value, color, to }: {
  icon: any; label: string; value: string | number; color: string; to?: string;
}) {
  const content = (
    <Card hover padding="md" className="flex items-center gap-4 transition-all duration-300">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br ${color} shadow-sm`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-muted font-medium mb-1">{label}</p>
        <p className="text-2xl font-black text-text-dark">{value}</p>
      </div>
      {to && <ChevronRight className="w-5 h-5 text-gray-300" />}
    </Card>
  );
  return to ? <Link to={to} className="block">{content}</Link> : content;
}

export default function CustomerDashboardPage() {
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['customer-stats'],
    queryFn: customerService.getDashboardStats,
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['my-orders'],
    queryFn: orderService.getMyOrders,
  });

  const { data: licenses } = useQuery({
    queryKey: ['my-licenses'],
    queryFn: licenseKeyService.getMyLicenses,
  });

  const { data: recommended } = useQuery({
    queryKey: ['recommended-products'],
    queryFn: customerService.getRecommendedProducts,
  });

  // Get user name from localStorage
  const user = JSON.parse(localStorage.getItem('appvault_user') || '{}');

  const recentOrdersSlice = (recentOrders || []).slice(0, 5);
  const activeLicensesSlice = (licenses || [])
    .filter((l: any) => l.status === 'SOLD' && (!l.expiredAt || new Date(l.expiredAt) > new Date()))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-primary via-primary/80 to-accent rounded-3xl p-8 shadow-soft-lg text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Sparkles className="w-32 h-32" />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight mb-2">
              Halo, {user.name || 'User'}! 👋
            </h1>
            <p className="text-white/80 font-medium max-w-md">
              Senang melihatmu kembali! Kelola lisensi dan pantau pesanan terbarumu di sini.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary rounded-xl text-sm font-bold shadow-soft hover:shadow-soft-lg hover:-translate-y-1 transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              Mulai Belanja
            </Link>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-xl" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-20 bg-gray-200 rounded" />
                  <div className="h-7 w-12 bg-gray-200 rounded" />
                </div>
              </div>
            </div>
          ))
        ) : stats ? (
          <>
            <StatCard icon={Shield} label="Lisensi Aktif" value={stats.activeLicenses} color="from-emerald-400 to-emerald-600" to="/licenses" />
            <StatCard icon={ShoppingBag} label="Total Order" value={stats.totalOrders} color="from-blue-400 to-blue-600" to="/orders" />
            <StatCard icon={AlertTriangle} label="Segera Expired" value={stats.expiringLicenses} color="from-amber-400 to-amber-600" to="/licenses" />
            <StatCard icon={Wallet} label="Total Transaksi" value={formatRp(stats.totalSpent)} color="from-violet-400 to-violet-600" />
          </>
        ) : null}
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders — 2 col */}
        <Card padding="none" className="lg:col-span-2 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <h2 className="text-lg font-bold text-text-dark flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-primary" />
              Pesanan Terakhir
            </h2>
            <Link to="/orders" className="text-sm text-primary font-bold flex items-center gap-1 hover:gap-2 transition-all">
              Semua Pesanan <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {recentOrdersSlice.length > 0 ? (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-white border-b border-gray-100">
                    <th className="text-left py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider">Order</th>
                    <th className="text-left py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider hidden sm:table-cell">Tanggal</th>
                    <th className="text-right py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider">Total</th>
                    <th className="text-center py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider">Status</th>
                    <th className="text-center py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentOrdersSlice.map((o: any) => (
                    <tr key={o.id} className="bg-white hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6 font-mono text-sm font-bold text-text-dark">{o.orderNumber}</td>
                      <td className="py-4 px-6 text-text-muted text-sm hidden sm:table-cell">
                        {new Date(o.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-4 px-6 text-right font-bold text-text-dark">{formatRp(Number(o.grandTotal))}</td>
                      <td className="py-4 px-6 text-center">
                        <Badge variant={statusColors[o.status] as any || 'default'} size="md">
                          {o.status.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <Link to={`/orders/${o.id}`} className="inline-flex items-center justify-center p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-xl transition-all">
                          <ChevronRight className="w-5 h-5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center flex-1 flex flex-col justify-center">
              <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <p className="text-text-dark font-semibold mb-1">Belum ada pesanan</p>
              <p className="text-text-muted text-sm mb-4">Yuk, mulai jelajahi produk kami!</p>
              <Link to="/products" className="inline-flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-black transition-colors mx-auto">
                Belanja Sekarang
              </Link>
            </div>
          )}
        </Card>

        {/* Recommended Products — 1 col */}
        <Card className="flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
              <Star className="w-4 h-4 text-orange-600" />
            </div>
            <h2 className="text-lg font-bold text-text-dark">Rekomendasi</h2>
          </div>
          {recommended && recommended.length > 0 ? (
            <div className="space-y-4 flex-1">
              {recommended.slice(0, 5).map((p: any) => (
                <Link
                  key={p.id}
                  to={`/products/${p.slug}`}
                  className="flex items-center gap-4 p-3 -mx-3 rounded-2xl hover:bg-gray-50 transition-colors group"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-50 border border-gray-100 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Package className="w-6 h-6 text-gray-400 group-hover:text-primary transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-text-dark truncate group-hover:text-primary transition-colors">{p.name}</p>
                    <p className="text-sm font-semibold text-primary mt-0.5">{formatRp(Number(p.price))}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-text-muted text-sm flex-1 flex items-center justify-center">Belum ada rekomendasi</div>
          )}
        </Card>
      </div>

      {/* Active Licenses */}
      <Card padding="md">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Key className="w-5 h-5 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-text-dark">
              Lisensi Aktif
            </h2>
          </div>
          <Link to="/licenses" className="text-sm text-primary font-bold flex items-center gap-1 hover:gap-2 transition-all">
            Lihat Semua <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {activeLicensesSlice.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeLicensesSlice.map((lic: any) => {
              const expiresIn = lic.expiredAt
                ? Math.ceil((new Date(lic.expiredAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                : null;
              return (
                <div key={lic.id} className="relative group overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 hover:border-emerald-200 hover:shadow-soft-lg transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                      <Key className="w-5 h-5 text-emerald-500" />
                    </div>
                    {expiresIn !== null && expiresIn <= 30 && (
                      <Badge variant="warning" className="animate-pulse">
                        <Clock className="w-3 h-3 inline mr-1" />{expiresIn} Hari
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-bold text-text-dark truncate mb-1">{lic.product?.name}</p>
                  <p className="text-xs text-text-muted font-mono bg-gray-50 px-2 py-1 rounded-md inline-block">{lic.maskedKey}</p>
                  
                  {expiresIn !== null && expiresIn <= 30 && (
                    <div className="mt-4 pt-3 border-t border-gray-50">
                      <Link to={`/products/${lic.product?.slug}`} className="text-xs font-bold text-amber-600 flex items-center gap-1 hover:gap-2 transition-all">
                        Perbarui Lisensi <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 border-2 border-dashed border-gray-100 rounded-2xl text-center">
            <Key className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-text-dark font-medium mb-1">Belum ada lisensi aktif</p>
            <p className="text-text-muted text-sm">Beli produk untuk mendapatkan lisensi</p>
          </div>
        )}
      </Card>
    </div>
  );
}
