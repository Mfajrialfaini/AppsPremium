import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Filter, Search, X, CheckCircle2 } from 'lucide-react';
import { productService } from '../../services/product.service';
import { ProductCard } from '../../components/ui/ProductCard';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';
export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const currentCategory = searchParams.get('category');
  const currentSort = searchParams.get('sortBy') || 'latest';

  const { data, isLoading } = useQuery({
    queryKey: ['products', Object.fromEntries(searchParams.entries())],
    queryFn: () => productService.getAll(Object.fromEntries(searchParams.entries())),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword) {
      searchParams.set('keyword', keyword);
    } else {
      searchParams.delete('keyword');
    }
    setSearchParams(searchParams);
  };

  const handleCategoryChange = (slug: string) => {
    if (currentCategory === slug) {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
    setKeyword('');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <section className="relative pt-24 pb-16 overflow-hidden bg-white border-b border-gray-100">
        <div className="absolute top-0 right-[-10%] w-[500px] h-[500px] bg-gradient-to-br from-blue-400/10 via-purple-400/10 to-transparent rounded-full blur-[80px] -z-10" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] bg-gradient-to-tr from-emerald-300/10 to-transparent rounded-full blur-[80px] -z-10" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-black text-text-dark mb-4">
            Jelajahi <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Premium Apps</span>
          </h1>
          <p className="text-lg text-text-muted max-w-2xl mx-auto mb-10">
            Temukan produk digital legal untuk belajar, kerja, bisnis, desain, coding, dan produktivitas.
          </p>

          <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative flex items-center shadow-soft-lg rounded-2xl bg-white border border-gray-100">
            <div className="pl-6 pr-3 text-gray-400">
              <Search className="w-6 h-6" />
            </div>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari aplikasi, bundle, atau voucher..."
              className="w-full py-4 bg-transparent focus:outline-none text-lg text-text-dark placeholder-gray-400"
            />
            <div className="pr-2">
              <Button type="submit" variant="primary" className="rounded-xl px-6 h-12">
                Cari
              </Button>
            </div>
          </form>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-10">
          
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <span className="font-semibold text-text-dark">Filter Produk</span>
            <Button variant="outline" size="sm" onClick={() => setIsFilterOpen(!isFilterOpen)}>
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>

          {/* Sidebar Filter */}
          <aside className={cn(
            "lg:w-1/4 shrink-0 transition-all duration-300",
            isFilterOpen ? "block" : "hidden lg:block"
          )}>
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-gray-100 sticky top-24">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                <h3 className="font-bold text-lg text-text-dark flex items-center gap-2">
                  <Filter className="w-5 h-5 text-primary" /> Filter
                </h3>
                {Array.from(searchParams.entries()).length > 0 && (
                  <button onClick={clearFilters} className="text-sm text-danger font-medium hover:underline">
                    Reset
                  </button>
                )}
              </div>

              {/* Categories */}
              <div className="mb-8">
                <h4 className="font-semibold text-text-dark mb-4">Kategori</h4>
                <div className="space-y-2">
                  {['productivity', 'design-creative', 'ai-tools', 'developer-tools', 'business-umkm', 'education'].map((slug) => (
                    <label key={slug} className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative flex items-center justify-center w-5 h-5">
                        <input
                          type="checkbox"
                          checked={currentCategory === slug}
                          onChange={() => handleCategoryChange(slug)}
                          className="peer appearance-none w-5 h-5 border-2 border-gray-200 rounded-md checked:bg-primary checked:border-primary transition-all cursor-pointer"
                        />
                        <CheckCircle2 className="w-3.5 h-3.5 text-white absolute opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
                      </div>
                      <span className="text-sm text-gray-600 group-hover:text-primary transition-colors capitalize">
                        {slug.replace('-', ' ')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Urutkan */}
              <div>
                <h4 className="font-semibold text-text-dark mb-4">Urutkan Berdasarkan</h4>
                <Select
                  value={currentSort}
                  onChange={(e) => {
                    searchParams.set('sortBy', e.target.value);
                    setSearchParams(searchParams);
                  }}
                  options={[
                    { value: 'latest', label: 'Terbaru' },
                    { value: 'popular', label: 'Terlaris' },
                    { value: 'price_low', label: 'Harga Terendah' },
                    { value: 'price_high', label: 'Harga Tertinggi' },
                    { value: 'rating', label: 'Rating Tertinggi' },
                  ]}
                  className="w-full bg-gray-50 border-gray-100"
                />
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:w-3/4">
            {/* Active Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {Array.from(searchParams.entries()).map(([key, value]) => {
                if (key === 'page' || key === 'limit') return null;
                return (
                  <Badge key={key} variant="info" className="flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-100">
                    <span className="capitalize">{key === 'keyword' ? `Pencarian: ${value}` : value.replace('-', ' ')}</span>
                    <X
                      className="w-3 h-3 ml-1 cursor-pointer hover:text-blue-900"
                      onClick={() => {
                        searchParams.delete(key);
                        if(key === 'keyword') setKeyword('');
                        setSearchParams(searchParams);
                      }}
                    />
                  </Badge>
                );
              })}
            </div>

            <div className="mb-6 flex justify-between items-center text-sm text-text-muted">
              <p>Menampilkan <span className="font-bold text-text-dark">{data?.meta?.total || 0}</span> produk</p>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-3xl h-[400px] animate-pulse border border-gray-100 shadow-sm" />
                ))}
              </div>
            ) : data?.data?.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-soft">
                <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-10 h-10 text-rose-300" />
                </div>
                <h3 className="text-xl font-bold text-text-dark mb-2">Produk Tidak Ditemukan</h3>
                <p className="text-text-muted mb-6">Coba ubah kata kunci pencarian atau kurangi filter yang digunakan.</p>
                <Button variant="outline" onClick={clearFilters}>Hapus Semua Filter</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {data?.data?.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Pagination Placeholder */}
            {data?.meta?.totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <div className="flex gap-2">
                  <Button variant="outline" disabled={data.meta.page === 1}>Sebelumnya</Button>
                  <Button variant="outline" disabled={data.meta.page === data.meta.totalPages}>Selanjutnya</Button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
