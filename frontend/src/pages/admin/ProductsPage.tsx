import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, Filter, MoreVertical, Edit, Trash2, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { productService } from '../../services/product.service';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

export default function AdminProductsPage() {
  const [keyword, setKeyword] = useState('');
  
  const { data: productsData, isLoading } = useQuery({
    queryKey: ['admin-products', keyword],
    queryFn: () => productService.getProducts({ keyword, limit: 20 }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-text-dark tracking-tight">Manajemen Produk</h1>
          <p className="text-text-muted mt-1 text-base font-medium">Kelola semua produk lisensi dan template</p>
        </div>
        <Link to="/admin/products/new">
          <Button variant="primary" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Tambah Produk
          </Button>
        </Link>
      </div>

      <Card padding="none" className="overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row gap-4 items-center justify-between bg-gray-50/50">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Cari produk..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium transition-all"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <Button variant="outline" className="w-full sm:w-auto flex items-center gap-2 bg-white border-gray-200">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-white border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Produk</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Kategori</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Harga</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Stok</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-text-muted">
                    <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-2" />
                    Memuat data...
                  </td>
                </tr>
              ) : productsData?.data?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="font-medium text-text-dark mb-1">Tidak ada produk</p>
                    <p className="text-sm">Silakan tambah produk baru</p>
                  </td>
                </tr>
              ) : (
                productsData?.data?.map((product: any) => (
                  <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                          <span className="font-bold text-gray-400">{product.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="font-medium text-text-dark line-clamp-1">{product.name}</p>
                          <p className="text-xs text-text-muted">{product.platform?.replace(/_/g, ' ')}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-muted">
                      {product.category?.name || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-text-dark">{formatRp(Number(product.price))}</p>
                      {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
                        <p className="text-xs text-text-muted line-through">{formatRp(Number(product.compareAtPrice))}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={product.stock > 10 ? "success" : product.stock > 0 ? "warning" : "danger"} size="sm">
                        {product.stock} tersisa
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={product.status === 'PUBLISHED' ? "success" : "default"} size="sm">
                        {product.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-text-muted hover:text-text-dark hover:bg-gray-100 rounded-lg transition-colors">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        
        {/* Pagination Info */}
        <div className="p-5 border-t border-gray-100 text-sm font-medium text-text-muted flex items-center justify-between bg-white">
          <p>Menampilkan {productsData?.data?.length || 0} dari {productsData?.meta?.total || 0} produk</p>
          <div className="flex gap-2">
            <Button variant="outline" className="border-gray-200 text-text-muted hover:text-text-dark bg-white" disabled>Sebelumnnya</Button>
            <Button variant="outline" className="border-gray-200 text-text-muted hover:text-text-dark bg-white" disabled>Selanjutnya</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
