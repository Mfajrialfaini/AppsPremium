import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, MoreVertical, Eye, FileText, CheckCircle, Package } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';
import { cn } from '../../utils/cn';

const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

export default function AdminOrdersPage() {
  const [keyword, setKeyword] = useState('');
  
  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['admin-orders', keyword],
    queryFn: async () => {
      const res = await api.get('/admin/orders', { params: { keyword, limit: 20 } });
      return res.data?.data || res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Manajemen Pesanan</h1>
          <p className="text-text-muted mt-1 text-sm">Kelola semua pesanan pelanggan</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Cari Order ID atau Email..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <Button variant="outline" className="w-full sm:w-auto flex items-center gap-2 bg-white">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-gray-100">Order ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-gray-100">Pelanggan</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-gray-100">Total</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-gray-100">Status Pesanan</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-gray-100">Pembayaran</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-gray-100 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-text-muted">
                    <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-2" />
                    Memuat data...
                  </td>
                </tr>
              ) : ordersData?.data?.length === 0 || !ordersData?.data ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="font-medium text-text-dark mb-1">Tidak ada pesanan</p>
                  </td>
                </tr>
              ) : (
                ordersData?.data?.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-text-dark">{order.orderNumber}</p>
                      <p className="text-xs text-text-muted">
                        {new Date(order.createdAt).toLocaleDateString('id-ID')}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-text-dark text-sm">{order.customerName}</p>
                      <p className="text-xs text-text-muted">{order.customerEmail}</p>
                    </td>
                    <td className="px-6 py-4 font-medium text-text-dark">
                      {formatRp(Number(order.grandTotal))}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border",
                        order.status === 'COMPLETED' ? "bg-success/5 text-success border-success/20" : 
                        order.status === 'CANCELLED' ? "bg-danger/5 text-danger border-danger/20" :
                        "bg-warning/5 text-warning border-warning/20"
                      )}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border",
                        order.payment?.status === 'PAID' ? "bg-success/5 text-success border-success/20" : 
                        order.payment?.status === 'FAILED' ? "bg-danger/5 text-danger border-danger/20" :
                        "bg-warning/5 text-warning border-warning/20"
                      )}>
                        {order.payment?.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {order.payment?.status === 'PENDING' && (
                          <button 
                            className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors"
                            title="Approve Payment"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        {order.status === 'COMPLETED' && (
                          <button className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                            <FileText className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
