import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ShoppingBag, Package, ChevronRight, Eye,
  Download, Clock, CreditCard, FileText,
} from 'lucide-react';
import { orderService } from '../../services/order.service';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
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
  REFUNDED: 'default',
};

const paymentStatusColors: Record<string, string> = {
  PENDING: 'warning',
  PAID: 'success',
  FAILED: 'danger',
};

function StatusBadge({ status, type = 'order' }: { status: string; type?: 'order' | 'payment' }) {
  const c = type === 'payment' ? paymentStatusColors[status] : statusColors[status];
  return (
    <Badge variant={c as any || 'default'} size="sm">
      {status.replace(/_/g, ' ')}
    </Badge>
  );
}

function OrderSkeleton() {
  return (
    <Card padding="md" className="animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gray-200 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-32 bg-gray-200 rounded" />
          <div className="h-3 w-48 bg-gray-200 rounded" />
        </div>
        <div className="h-6 w-24 bg-gray-200 rounded-full" />
      </div>
    </Card>
  );
}

export default function MyOrdersPage() {
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['my-orders'],
    queryFn: orderService.getMyOrders,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-dark">My Orders</h1>
        <p className="text-text-muted mt-1 text-sm">Riwayat pesanan dan status pengirimanmu</p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <OrderSkeleton key={i} />)}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-danger/5 border border-danger/20 rounded-2xl p-6 text-center">
          <p className="text-danger font-medium">Gagal memuat pesanan</p>
          <p className="text-sm text-text-muted mt-1">Silakan coba lagi nanti</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && orders?.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-text-dark">Belum ada pesanan</h3>
          <p className="text-text-muted mt-2 max-w-sm mx-auto text-sm">
            Jelajahi produk di FajriStoree dan beli lisensi software resmi dengan harga terjangkau.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-medium transition-colors text-sm"
          >
            Jelajahi Produk
          </Link>
        </div>
      )}

      {/* Orders List */}
      {orders && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((order: any) => (
            <Card
              key={order.id}
              padding="none"
              hover
              className="overflow-hidden mb-4 group"
            >
              {/* Order Header */}
              <div className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Left: Order info */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded-2xl flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-bold text-text-dark text-base">{order.orderNumber}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5">
                        <span className="text-xs font-medium text-text-muted flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(order.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'long', year: 'numeric',
                          })}
                        </span>
                        <span className="text-xs font-medium text-text-muted flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5" />
                          {order.payment?.method?.replace(/_/g, ' ') || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Total & status */}
                  <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                    <p className="text-xl font-black text-text-dark">{formatRp(Number(order.grandTotal))}</p>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={order.status} />
                      {order.payment && (
                        <StatusBadge status={order.payment.status} type="payment" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Products */}
                {order.items && order.items.length > 0 && (
                  <div className="mt-4 pl-[64px]">
                    <div className="flex flex-wrap gap-2">
                      {order.items.map((item: any) => (
                        <span
                          key={item.id || item.productId}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-xl text-xs font-semibold text-text-dark border border-gray-200"
                        >
                          <Package className="w-3.5 h-3.5 text-gray-400" />
                          {item.product?.name || 'Product'}
                          {item.quantity > 1 && <span className="text-primary ml-1">×{item.quantity}</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex flex-wrap gap-3 pl-[64px]">
                <Link
                  to={`/orders/${order.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-primary bg-primary/10 hover:bg-primary/20 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  Detail Pesanan
                </Link>
                {order.status === 'COMPLETED' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => orderService.downloadInvoice(order.id).catch(() => {})}
                    className="gap-2 bg-white"
                  >
                    <Download className="w-4 h-4" />
                    Unduh Invoice
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
