import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { adminService } from '../../services/admin.service';
import type { ReportFilter } from '../../services/admin.service';
import {
  DollarSign, TrendingUp, ShoppingCart, CreditCard, Clock,
  AlertTriangle, Users, Package, Key, Star,
  Download, FileText, Calendar, Filter,
  ChevronRight, BarChart3, Activity,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

// ============================================================
// HELPER: Format currency
// ============================================================
const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

// ============================================================
// HELPER: Status color map
// ============================================================
const statusColors: Record<string, string> = {
  PENDING_PAYMENT: '#F59E0B',
  PAID: '#2563EB',
  PROCESSING: '#7C3AED',
  LICENSE_SENT: '#14B8A6',
  COMPLETED: '#22C55E',
  CANCELLED: '#EF4444',
  REFUNDED: '#64748B',
};

const CHART_COLORS = ['#2563EB', '#7C3AED', '#14B8A6', '#F59E0B', '#EF4444', '#22C55E', '#64748B', '#EC4899'];

// ============================================================
// COMPONENT: StatCard
// ============================================================
function StatCard({ icon: Icon, label, value, subValue, color }: {
  icon: any; label: string; value: string | number; subValue?: string; color: string;
}) {
  return (
    <Card hover padding="md" className="flex items-start gap-4">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br ${color} shadow-sm`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-muted font-bold mb-1">{label}</p>
        <p className="text-2xl font-black text-text-dark truncate leading-none">{value}</p>
        {subValue && <p className="text-xs text-primary font-bold mt-2">{subValue}</p>}
      </div>
    </Card>
  );
}

// ============================================================
// COMPONENT: ChartCard
// ============================================================
function ChartCard({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-0 pt-4">
        {children}
      </CardContent>
    </Card>
  );
}

// ============================================================
// COMPONENT: Badge
// ============================================================
function StatusBadge({ status }: { status: string }) {
  const badgeProps = () => {
    switch(status) {
      case 'PENDING_PAYMENT': return { variant: 'warning' as const };
      case 'PAID': return { variant: 'primary' as const };
      case 'PROCESSING': return { variant: 'secondary' as const };
      case 'LICENSE_SENT': return { variant: 'accent' as const };
      case 'COMPLETED': return { variant: 'success' as const };
      case 'CANCELLED': return { variant: 'danger' as const };
      default: return { variant: 'default' as const };
    }
  };
  
  return (
    <Badge {...badgeProps()} size="sm">
      {status.replace(/_/g, ' ')}
    </Badge>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function AdminDashboardPage() {
  const [exportFilter, setExportFilter] = useState<ReportFilter>({});
  const [showExportPanel, setShowExportPanel] = useState(false);

  // Data queries
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: adminService.getDashboardStats,
  });

  const { data: dailyRevenue } = useQuery({
    queryKey: ['daily-revenue'],
    queryFn: adminService.getDailyRevenue,
  });

  const { data: monthlyRevenue } = useQuery({
    queryKey: ['monthly-revenue'],
    queryFn: adminService.getMonthlyRevenue,
  });

  const { data: ordersByStatus } = useQuery({
    queryKey: ['orders-by-status'],
    queryFn: adminService.getOrdersByStatus,
  });

  const { data: revenueByCategory } = useQuery({
    queryKey: ['revenue-by-category'],
    queryFn: adminService.getRevenueByCategory,
  });

  const { data: paymentMethods } = useQuery({
    queryKey: ['payment-methods'],
    queryFn: adminService.getPaymentMethodUsage,
  });

  const { data: bestSellers } = useQuery({
    queryKey: ['best-sellers'],
    queryFn: adminService.getBestSellers,
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['recent-orders'],
    queryFn: adminService.getRecentOrders,
  });

  const { data: pendingPayments } = useQuery({
    queryKey: ['pending-payments'],
    queryFn: adminService.getPendingPayments,
  });

  const { data: lowStock } = useQuery({
    queryKey: ['low-stock'],
    queryFn: adminService.getLowStockProducts,
  });

  const { data: auditLogs } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: adminService.getRecentAuditLogs,
  });

  const handleExport = async (format: 'csv' | 'json') => {
    await adminService.exportOrders({ ...exportFilter, format });
  };

  // Skeleton for stat cards
  const StatSkeleton = () => (
    <Card padding="md" className="animate-pulse flex items-start gap-4">
      <div className="w-14 h-14 rounded-2xl bg-gray-200" />
      <div className="flex-1 space-y-3 pt-1">
        <div className="h-4 w-24 bg-gray-200 rounded" />
        <div className="h-8 w-32 bg-gray-200 rounded" />
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-text-dark tracking-tight">Dashboard Overview</h1>
          <p className="text-text-muted text-base mt-1 font-medium">Pantau performa dan matrik bisnis FajriStoree</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowExportPanel(!showExportPanel)}
            className="gap-2 bg-white"
          >
            <Filter className="w-4 h-4" />
            Filter Laporan
          </Button>
          <Button
            variant="primary"
            onClick={() => setShowExportPanel(true)}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Export Panel */}
      {showExportPanel && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-text-dark mb-4 flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            Filter & Export Laporan
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Tanggal Mulai</label>
              <input
                type="date"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                value={exportFilter.startDate || ''}
                onChange={(e) => setExportFilter({ ...exportFilter, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Tanggal Selesai</label>
              <input
                type="date"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                value={exportFilter.endDate || ''}
                onChange={(e) => setExportFilter({ ...exportFilter, endDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Status Order</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                value={exportFilter.orderStatus || ''}
                onChange={(e) => setExportFilter({ ...exportFilter, orderStatus: e.target.value })}
              >
                <option value="">Semua Status</option>
                <option value="PENDING_PAYMENT">Pending Payment</option>
                <option value="PAID">Paid</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Metode Pembayaran</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                value={exportFilter.paymentMethod || ''}
                onChange={(e) => setExportFilter({ ...exportFilter, paymentMethod: e.target.value })}
              >
                <option value="">Semua Metode</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="E_WALLET">E-Wallet</option>
                <option value="CREDIT_CARD">Credit Card</option>
                <option value="QRIS">QRIS</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={() => handleExport('csv')}
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-success text-white text-sm font-medium hover:bg-success/90 transition-colors"
              >
                <FileText className="w-4 h-4" />
                CSV
              </button>
              <button
                onClick={() => handleExport('json')}
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                <Download className="w-4 h-4" />
                JSON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? (
          <>
            <StatSkeleton /><StatSkeleton /><StatSkeleton /><StatSkeleton />
            <StatSkeleton /><StatSkeleton /><StatSkeleton /><StatSkeleton />
          </>
        ) : stats ? (
          <>
            <StatCard icon={DollarSign} label="Total Revenue" value={formatRp(stats.totalRevenue)} color="from-emerald-400 to-emerald-600" />
            <StatCard icon={TrendingUp} label="Revenue Bulan Ini" value={formatRp(stats.monthlyRevenue)} color="from-blue-500 to-blue-700" />
            <StatCard icon={ShoppingCart} label="Total Order" value={stats.totalOrders} subValue={`${stats.paidOrders} pesanan dibayar`} color="from-violet-500 to-violet-700" />
            <StatCard icon={CreditCard} label="Order Paid" value={stats.paidOrders} color="from-indigo-400 to-indigo-600" />
            <StatCard icon={Clock} label="Pending Payment" value={stats.pendingPayments} color="from-amber-400 to-amber-600" />
            <StatCard icon={AlertTriangle} label="Refund Request" value={stats.refundRequests} color="from-rose-400 to-rose-600" />
            <StatCard icon={Users} label="Active Users" value={stats.activeUsers} color="from-cyan-400 to-cyan-600" />
            <StatCard icon={Package} label="Total Products" value={stats.totalProducts} color="from-teal-400 to-teal-600" />
          </>
        ) : null}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Revenue */}
        <ChartCard title="Revenue Harian (30 Hari)">
          <div className="h-72">
            {dailyRevenue && dailyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyRevenue}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(v: number) => formatRp(v)} labelFormatter={(l) => `Tanggal: ${l}`} />
                  <Area type="monotone" dataKey="revenue" stroke="#2563EB" fill="url(#revGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">Belum ada data revenue</div>
            )}
          </div>
        </ChartCard>

        {/* Monthly Revenue */}
        <ChartCard title="Revenue Bulanan (12 Bulan)">
          <div className="h-72">
            {monthlyRevenue && monthlyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(v: number) => formatRp(v)} />
                  <Bar dataKey="revenue" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">Belum ada data revenue</div>
            )}
          </div>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order by Status */}
        <ChartCard title="Order by Status">
          <div className="h-64">
            {ordersByStatus && ordersByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={ordersByStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {ordersByStatus.map((entry, i) => (
                      <Cell key={entry.status} fill={statusColors[entry.status] || CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">Belum ada data</div>
            )}
          </div>
        </ChartCard>

        {/* Revenue by Category */}
        <ChartCard title="Revenue per Kategori">
          <div className="h-64">
            {revenueByCategory && revenueByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByCategory} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                  <YAxis dataKey="category" type="category" tick={{ fontSize: 10 }} width={100} />
                  <Tooltip formatter={(v: number) => formatRp(v)} />
                  <Bar dataKey="revenue" fill="#14B8A6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">Belum ada data</div>
            )}
          </div>
        </ChartCard>

        {/* Payment Methods */}
        <ChartCard title="Metode Pembayaran">
          <div className="h-64">
            {paymentMethods && paymentMethods.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paymentMethods} dataKey="count" nameKey="method" cx="50%" cy="50%" outerRadius={80}>
                    {paymentMethods.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">Belum ada data</div>
            )}
          </div>
        </ChartCard>
      </div>

      {/* Tables Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card padding="none" className="overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <h3 className="text-lg font-bold text-text-dark flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" /> Recent Orders
            </h3>
            <a href="/admin/orders" className="text-sm text-primary font-bold flex items-center gap-1 hover:gap-2 transition-all">
              Semua Order <ChevronRight className="w-4 h-4" />
            </a>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white border-b border-gray-100">
                  <th className="text-left py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider">Order</th>
                  <th className="text-left py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider">Customer</th>
                  <th className="text-right py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider">Total</th>
                  <th className="text-center py-4 px-6 text-text-muted font-semibold text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders?.map((o) => (
                  <tr key={o.id} className="bg-white hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6 font-mono text-xs font-bold text-text-dark">{o.orderNumber}</td>
                    <td className="py-4 px-6 text-text-dark font-medium">{o.customerName}</td>
                    <td className="py-4 px-6 text-right font-bold">{formatRp(Number(o.grandTotal))}</td>
                    <td className="py-4 px-6 text-center"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
                {(!recentOrders || recentOrders.length === 0) && (
                  <tr><td colSpan={4} className="py-12 text-center text-text-muted font-medium">Belum ada order</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Best Sellers */}
        <Card padding="none" className="overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <h3 className="text-lg font-bold text-text-dark flex items-center gap-2">
              <Star className="w-5 h-5 text-orange-500" /> Produk Terlaris
            </h3>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white border-b border-gray-100">
                  <th className="text-center py-4 px-4 text-text-muted font-semibold text-xs uppercase tracking-wider w-10">#</th>
                  <th className="text-left py-4 px-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Produk</th>
                  <th className="text-left py-4 px-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Kategori</th>
                  <th className="text-right py-4 px-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Terjual</th>
                  <th className="text-right py-4 px-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Harga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bestSellers?.map((p, i) => (
                  <tr key={p.id} className="bg-white hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 text-center">
                      <div className={cn("w-6 h-6 mx-auto rounded-full flex items-center justify-center text-xs font-bold", i < 3 ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-500")}>
                        {i + 1}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-text-dark font-bold">{p.name}</td>
                    <td className="py-4 px-4"><Badge variant="outline">{p.category?.name || '-'}</Badge></td>
                    <td className="py-4 px-4 text-right font-black text-primary">{p.soldCount}</td>
                    <td className="py-4 px-4 text-right font-medium">{formatRp(Number(p.price))}</td>
                  </tr>
                ))}
                {(!bestSellers || bestSellers.length === 0) && (
                  <tr><td colSpan={5} className="py-12 text-center text-text-muted font-medium">Belum ada data penjualan</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Tables Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Payments */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-text-dark mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-warning" /> Pending Payments
            {pendingPayments && pendingPayments.length > 0 && (
              <span className="bg-warning/10 text-warning text-xs font-semibold px-2 py-0.5 rounded-full">
                {pendingPayments.length}
              </span>
            )}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">Order</th>
                  <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">Customer</th>
                  <th className="text-right py-2 px-2 text-text-muted font-medium text-xs">Amount</th>
                  <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">Method</th>
                </tr>
              </thead>
              <tbody>
                {pendingPayments?.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-2.5 px-2 font-mono text-xs">{p.order.orderNumber}</td>
                    <td className="py-2.5 px-2 text-text-dark">{p.order.customerName}</td>
                    <td className="py-2.5 px-2 text-right font-medium">{formatRp(Number(p.amount))}</td>
                    <td className="py-2.5 px-2">
                      <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{p.method.replace(/_/g, ' ')}</span>
                    </td>
                  </tr>
                ))}
                {(!pendingPayments || pendingPayments.length === 0) && (
                  <tr><td colSpan={4} className="py-8 text-center text-text-muted text-sm">Tidak ada payment pending</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-text-dark mb-4 flex items-center gap-2">
            <Key className="w-4 h-4 text-danger" /> Low Stock License Key
            {lowStock && lowStock.length > 0 && (
              <span className="bg-danger/10 text-danger text-xs font-semibold px-2 py-0.5 rounded-full">
                {lowStock.length}
              </span>
            )}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">Produk</th>
                  <th className="text-right py-2 px-2 text-text-muted font-medium text-xs">Available</th>
                  <th className="text-right py-2 px-2 text-text-muted font-medium text-xs">Sold</th>
                  <th className="text-center py-2 px-2 text-text-muted font-medium text-xs">Alert</th>
                </tr>
              </thead>
              <tbody>
                {lowStock?.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-2.5 px-2 text-text-dark font-medium">{p.name}</td>
                    <td className="py-2.5 px-2 text-right">
                      <span className={`font-bold ${p.availableKeys === 0 ? 'text-danger' : 'text-warning'}`}>
                        {p.availableKeys}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-right text-text-muted">{p.soldKeys}</td>
                    <td className="py-2.5 px-2 text-center">
                      {p.availableKeys === 0 ? (
                        <span className="text-danger text-xs font-bold">HABIS</span>
                      ) : (
                        <span className="text-warning text-xs font-medium">LOW</span>
                      )}
                    </td>
                  </tr>
                ))}
                {(!lowStock || lowStock.length === 0) && (
                  <tr><td colSpan={4} className="py-8 text-center text-text-muted text-sm">Semua stok aman 👍</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-text-dark flex items-center gap-2">
            <Activity className="w-4 h-4 text-secondary" /> Recent Audit Logs
          </h3>
          <a href="/admin/audit-logs" className="text-xs text-primary font-medium flex items-center gap-1 hover:underline">
            Lihat Semua <ChevronRight className="w-3 h-3" />
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">Waktu</th>
                <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">User</th>
                <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">Action</th>
                <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">Entity</th>
                <th className="text-left py-2 px-2 text-text-muted font-medium text-xs">Detail</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs?.map((log) => (
                <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="py-2.5 px-2 text-text-muted text-xs whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-2.5 px-2 text-text-dark">{log.user?.name || 'System'}</td>
                  <td className="py-2.5 px-2">
                    <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{log.action}</span>
                  </td>
                  <td className="py-2.5 px-2 text-text-muted">{log.entity}</td>
                  <td className="py-2.5 px-2 text-text-muted text-xs max-w-xs truncate">{log.details || '-'}</td>
                </tr>
              ))}
              {(!auditLogs || auditLogs.length === 0) && (
                <tr><td colSpan={5} className="py-8 text-center text-text-muted text-sm">Belum ada log aktivitas</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
