import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  Zap,
  Lock,
  Star,
  ChevronRight,
  CheckCircle2,
  Search,
  PenTool,
  Monitor,
  Cpu,
  Code2,
  Briefcase,
  GraduationCap,
  FileText,
  CreditCard,
  Key,
  MessageSquare,
  HelpCircle,
  PlayCircle
} from 'lucide-react';
import { productService } from '../../services/product.service';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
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
                product.badge.toLowerCase().includes('sale') ? 'rose' :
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

const CATEGORIES = [
  { name: 'Productivity', icon: <Briefcase className="w-6 h-6" />, color: 'from-blue-500 to-indigo-500', bg: 'bg-blue-50', slug: 'productivity' },
  { name: 'Design & Creative', icon: <PenTool className="w-6 h-6" />, color: 'from-fuchsia-500 to-rose-500', bg: 'bg-rose-50', slug: 'design-creative' },
  { name: 'AI Tools', icon: <Cpu className="w-6 h-6" />, color: 'from-violet-500 to-purple-500', bg: 'bg-purple-50', slug: 'ai-tools' },
  { name: 'Developer', icon: <Code2 className="w-6 h-6" />, color: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50', slug: 'developer-tools' },
  { name: 'Business', icon: <Monitor className="w-6 h-6" />, color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', slug: 'business-umkm' },
  { name: 'Education', icon: <GraduationCap className="w-6 h-6" />, color: 'from-sky-400 to-cyan-500', bg: 'bg-sky-50', slug: 'education' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { data: featuredProducts, isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: productService.getFeatured,
  });

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get('q');
    if (q) navigate(`/products?keyword=${q}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background overflow-hidden">
      
      {/* Hero Section */}
      <section className="relative pt-28 pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
        {/* Soft Colorful Background Gradients */}
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-gradient-to-br from-blue-400/20 via-purple-400/20 to-transparent rounded-full blur-[100px] -z-10 animate-pulse-slow" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-teal-300/20 via-emerald-300/20 to-transparent rounded-full blur-[100px] -z-10" />
        <div className="absolute top-[20%] left-[20%] w-[300px] h-[300px] bg-gradient-to-br from-rose-300/15 to-transparent rounded-full blur-[80px] -z-10" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMCwwLDAsMC4wNSkiLz48L3N2Zz4=')] [mask-image:linear-gradient(to_bottom,white,transparent)] -z-10" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            {/* Left Column: Text & CTA */}
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-md border border-white shadow-sm text-sm font-semibold text-primary mb-8">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                </span>
                Marketplace Produk Digital #1 di Indonesia
              </div>
              
              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight text-text-dark mb-6 leading-[1.1]">
                Premium Apps &amp; <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-600">
                  Digital Licenses
                </span><br />
                dalam Satu Tempat.
              </h1>
              
              <p className="text-lg md:text-xl text-text-muted mb-10 leading-relaxed font-medium">
                Temukan lisensi aplikasi, voucher software, template digital, plugin, dan bundle produktivitas legal dengan pengiriman instan dan invoice otomatis.
              </p>
              
              {/* Search Bar in Hero */}
              <form onSubmit={handleSearch} className="relative max-w-xl mb-10 flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-6 w-6 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="q"
                  placeholder="Cari Canva template, AI tools, hosting voucher..."
                  className="block w-full pl-12 pr-32 py-5 border-2 border-transparent bg-white shadow-soft rounded-2xl text-lg focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <div className="absolute inset-y-2 right-2">
                  <Button variant="gradient" type="submit" className="h-full px-6 rounded-xl">
                    Cari App
                  </Button>
                </div>
              </form>
              
              <div className="flex flex-wrap gap-6 items-center">
                <div className="flex items-center gap-2 text-sm font-semibold text-text-dark">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  Legal License
                </div>
                <div className="flex items-center gap-2 text-sm font-semibold text-text-dark">
                  <Zap className="w-5 h-5 text-amber-500" />
                  Instant Delivery
                </div>
                <div className="flex items-center gap-2 text-sm font-semibold text-text-dark">
                  <Shield className="w-5 h-5 text-blue-500" />
                  Secure Payment
                </div>
                <div className="flex items-center gap-2 text-sm font-semibold text-text-dark">
                  <FileText className="w-5 h-5 text-violet-500" />
                  Invoice Ready
                </div>
              </div>
            </div>

            {/* Right Column: Floating Mockup */}
            <div className="hidden lg:block relative h-[600px] w-full">
              {/* Main App Mockup */}
              <div className="absolute top-10 right-10 w-[400px] bg-white rounded-[2rem] shadow-2xl shadow-primary/10 border border-gray-100 overflow-hidden transform rotate-2 hover:rotate-0 transition-all duration-500 z-20">
                <div className="h-12 bg-gray-50 border-b border-gray-100 flex items-center px-6 gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                      N
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Notion Pro Workspace</h4>
                      <p className="text-sm text-text-muted">Lifetime Access</p>
                    </div>
                  </div>
                  <div className="space-y-3 mb-6">
                    <div className="h-4 bg-gray-100 rounded-full w-full" />
                    <div className="h-4 bg-gray-100 rounded-full w-5/6" />
                    <div className="h-4 bg-gray-100 rounded-full w-4/6" />
                  </div>
                  <Button variant="gradient" className="w-full">Lihat Detail</Button>
                </div>
              </div>

              {/* Floating Stat Card */}
              <div className="absolute bottom-32 left-0 w-64 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl shadow-fuchsia-500/10 border border-white p-5 transform -rotate-3 hover:rotate-0 transition-all duration-500 animate-float z-30">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-text-muted font-medium">License Sent</p>
                    <p className="text-2xl font-black text-text-dark">15.2K+</p>
                  </div>
                </div>
              </div>

              {/* Floating License Key Preview */}
              <div className="absolute top-32 -left-10 w-72 bg-slate-900 rounded-2xl shadow-2xl shadow-slate-900/20 border border-slate-800 p-5 transform rotate-3 hover:rotate-0 transition-all duration-500 animate-float-delayed z-10">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">License Key</p>
                  <Lock className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="bg-slate-800 rounded-lg p-3 font-mono text-emerald-400 text-center tracking-[0.2em] font-bold">
                  NOTION-****-****-8X9A
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-white relative z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-text-dark mb-4">Eksplorasi Kategori</h2>
            <p className="text-text-muted text-lg">Temukan produk digital yang tepat untuk setiap kebutuhan Anda.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {CATEGORIES.map((cat, idx) => (
              <Link
                key={idx}
                to={`/products?category=${cat.slug}`}
                className={cn(
                  "group flex flex-col items-center p-6 rounded-3xl border border-gray-100 transition-all duration-300 hover:shadow-soft-lg hover:-translate-y-2",
                  cat.bg
                )}
              >
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg bg-gradient-to-br transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
                  cat.color
                )}>
                  {cat.icon}
                </div>
                <span className="font-semibold text-text-dark text-center leading-tight group-hover:text-primary transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-text-dark mb-4">Produk Trending</h2>
              <p className="text-text-muted text-lg max-w-2xl">
                Software dan tools pilihan yang paling banyak dibeli minggu ini.
              </p>
            </div>
            <Button variant="outline" className="shrink-0 rounded-full" onClick={() => navigate('/products?sortBy=popular')}>
              Lihat Semua Trending
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-3xl h-[400px] animate-pulse border border-gray-100 shadow-sm" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts?.slice(0, 8).map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bundle Section */}
      <section className="py-24 bg-white border-y border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-fuchsia-900 rounded-[3rem] overflow-hidden relative shadow-2xl">
            {/* Decorations */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-bl from-rose-500/30 to-transparent rounded-full blur-[100px] mix-blend-overlay pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-cyan-500/30 to-transparent rounded-full blur-[100px] mix-blend-overlay pointer-events-none" />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 items-center p-8 md:p-16 lg:p-20 relative z-10 gap-12">
              <div>
                <Badge variant="amber" className="mb-6 px-4 py-1.5 text-sm font-bold shadow-lg shadow-amber-500/20">Penawaran Paket Spesial</Badge>
                <h2 className="text-3xl md:text-4xl font-black text-white mb-6 leading-tight">
                  Paket Produktivitas Pelajar
                </h2>
                <p className="text-lg text-indigo-100 mb-8 leading-relaxed">
                  Dapatkan set lengkap aplikasi esensial untuk produktivitas kuliah. Notion Pro, Office 365, dan Canva Pro dalam satu paket hemat.
                </p>
                <div className="flex flex-wrap items-center gap-6 mb-10">
                  <div className="flex -space-x-4">
                    <div className="w-14 h-14 rounded-full border-4 border-indigo-900 bg-white flex items-center justify-center text-xl font-bold text-slate-800 shadow-xl">N</div>
                    <div className="w-14 h-14 rounded-full border-4 border-indigo-900 bg-blue-500 flex items-center justify-center text-xl font-bold text-white shadow-xl">O</div>
                    <div className="w-14 h-14 rounded-full border-4 border-indigo-900 bg-cyan-400 flex items-center justify-center text-xl font-bold text-white shadow-xl">C</div>
                  </div>
                  <div>
                    <p className="text-white/60 text-sm line-through mb-1">Rp 1.250.000</p>
                    <p className="text-3xl font-black text-amber-400">Rp 450.000</p>
                  </div>
                </div>
                <Button variant="gradient" size="lg" className="rounded-full shadow-lg shadow-fuchsia-500/25 px-8">
                  Beli Paket Ini
                </Button>
              </div>
              
              <div className="relative">
                <div className="aspect-square bg-white/10 rounded-full border border-white/20 backdrop-blur-md flex items-center justify-center animate-spin-slow">
                  {/* Decorative circles */}
                  <div className="absolute inset-4 rounded-full border border-white/10 border-dashed" />
                  <div className="absolute inset-12 rounded-full border border-white/5" />
                </div>
                {/* Floating elements inside bundle visual */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white p-6 rounded-3xl shadow-2xl transform -rotate-6 w-48 text-center z-10 border border-gray-100">
                    <div className="w-16 h-16 bg-blue-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                      <FileText className="w-8 h-8 text-blue-600" />
                    </div>
                    <p className="font-bold text-slate-800">Office 365</p>
                  </div>
                  <div className="bg-slate-900 p-6 rounded-3xl shadow-2xl transform rotate-12 w-48 text-center absolute right-0 top-10 border border-slate-700">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                      <Zap className="w-8 h-8 text-white" />
                    </div>
                    <p className="font-bold text-white">Notion Pro</p>
                  </div>
                  <div className="bg-gradient-to-br from-cyan-400 to-purple-500 p-6 rounded-3xl shadow-2xl transform -rotate-12 w-48 text-center absolute left-10 bottom-10 border border-white/20">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                      <PenTool className="w-8 h-8 text-white" />
                    </div>
                    <p className="font-bold text-white">Canva Pro</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-background relative z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-text-dark mb-4">Cara Kerja FajriStoree</h2>
            <p className="text-text-muted text-lg">Proses mudah, cepat, dan aman. Tanpa menunggu lama.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Desktop Line connecting steps */}
            <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-blue-200 via-fuchsia-200 to-emerald-200 -z-10" />
            
            {[
              { title: 'Pilih Produk', desc: 'Cari aplikasi atau bundle yang Anda butuhkan.', icon: <Search className="w-6 h-6" />, color: 'text-blue-600', bg: 'bg-blue-100' },
              { title: 'Checkout', desc: 'Isi detail pesanan dengan email yang valid.', icon: <CreditCard className="w-6 h-6" />, color: 'text-fuchsia-600', bg: 'bg-fuchsia-100' },
              { title: 'Pembayaran', desc: 'Bayar via QRIS, Virtual Account, atau E-Wallet.', icon: <Shield className="w-6 h-6" />, color: 'text-amber-600', bg: 'bg-amber-100' },
              { title: 'License Dikirim', desc: 'Key langsung terkirim ke email dan dashboard.', icon: <Key className="w-6 h-6" />, color: 'text-emerald-600', bg: 'bg-emerald-100' },
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <div className={cn("w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-gray-200 relative bg-white border-4 border-white", step.color)}>
                  <div className={cn("w-16 h-16 rounded-full flex items-center justify-center", step.bg)}>
                    {step.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center font-bold text-sm">
                    {i+1}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-text-dark mb-2">{step.title}</h3>
                <p className="text-text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* App Finder Section */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-[400px] bg-gradient-to-tr from-primary/10 to-secondary/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Badge variant="primary" className="mb-6 shadow-sm">Panduan Pintar</Badge>
          <h2 className="text-3xl md:text-5xl font-black text-text-dark mb-6 tracking-tight">
            Bingung Memilih <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Aplikasi?</span>
          </h2>
          <p className="text-lg text-text-muted mb-10 max-w-2xl mx-auto leading-relaxed">
            Jawab beberapa pertanyaan singkat, dan kami akan merekomendasikan produk digital terbaik sesuai kebutuhan spesifik Anda.
          </p>
          <Button variant="primary" size="lg" className="px-8 rounded-full shadow-glow-primary group">
            Mulai Cari Aplikasi
            <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-background overflow-hidden relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-text-dark mb-4">Kata Mereka Tentang FajriStoree</h2>
            <p className="text-text-muted text-lg">Dipercaya oleh ribuan profesional dan mahasiswa di Indonesia.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Sarah Kirana', role: 'UI/UX Designer', text: 'Sangat membantu! Beli lisensi Figma Pro jadi lebih murah karena ikut plan tim. Prosesnya juga cuma hitungan menit langsung aktif.', avatar: 'bg-fuchsia-100 text-fuchsia-600' },
              { name: 'Budi Santoso', role: 'Software Engineer', text: 'Beli JetBrains All Products di sini sangat gampang dan resmi. Ga perlu ribet pakai kartu kredit, cukup QRIS langsung dapet tokennya.', avatar: 'bg-blue-100 text-blue-600' },
              { name: 'Andi Wijaya', role: 'Digital Marketer', text: 'Canva Pro lifetime benar-benar lifesaver. Adminnya ramah banget waktu saya tanya-tanya soal proses invite team-nya. Recommended!', avatar: 'bg-emerald-100 text-emerald-600' }
            ].map((t, i) => (
              <Card key={i} className="bg-white border-none shadow-soft hover:-translate-y-2 transition-all p-8 rounded-3xl">
                <div className="flex gap-1 mb-6">
                  {[1,2,3,4,5].map(s => <Star key={s} className="w-5 h-5 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-text-dark text-lg leading-relaxed mb-8 italic">"{t.text}"</p>
                <div className="flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl", t.avatar)}>
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-text-dark">{t.name}</h4>
                    <p className="text-sm text-text-muted">{t.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Snippet */}
      <section className="py-24 bg-gray-50/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="outline" className="mb-4">FAQ</Badge>
          <h2 className="text-3xl font-black text-text-dark mb-12 tracking-tight">Pertanyaan yang Sering Diajukan</h2>
          <div className="space-y-4 text-left">
            <Card className="rounded-2xl cursor-pointer hover:border-primary/50 transition-colors">
              <div className="p-6 flex justify-between items-center">
                <h3 className="font-bold text-lg">Apakah lisensi ini legal dan resmi?</h3>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </Card>
            <Card className="rounded-2xl cursor-pointer hover:border-primary/50 transition-colors">
              <div className="p-6 flex justify-between items-center">
                <h3 className="font-bold text-lg">Berapa lama proses pengiriman lisensi?</h3>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </Card>
            <Card className="rounded-2xl cursor-pointer hover:border-primary/50 transition-colors">
              <div className="p-6 flex justify-between items-center">
                <h3 className="font-bold text-lg">Bagaimana jika key tidak bisa digunakan?</h3>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </Card>
          </div>
          <Button variant="ghost" className="mt-8">Lihat Semua FAQ</Button>
        </div>
      </section>

    </div>
  );
}
