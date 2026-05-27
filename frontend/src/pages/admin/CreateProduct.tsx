import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Info, Tag, Key, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useForm } from 'react-form-hooks'; // or something similar, wait let me use standard react-hook-form

export default function CreateProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Fake form submit
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigate('/admin/products');
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-24">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/admin/products" className="p-2 bg-white rounded-xl shadow-sm border border-gray-100 hover:bg-gray-50 text-text-muted hover:text-text-dark transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-text-dark">Tambah Produk Baru</h1>
          <p className="text-sm font-medium text-text-muted mt-1">Buat produk lisensi atau template baru</p>
        </div>
      </div>

      <form id="create-product-form" onSubmit={onSubmit} className="space-y-6">
        {/* Basic Info Section */}
        <Card padding="md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="w-5 h-5 text-primary" />
              Informasi Dasar
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div>
              <label className="block text-sm font-bold text-text-dark mb-2">Nama Produk *</label>
              <input type="text" required className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="Contoh: Windows 11 Pro License" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-text-dark mb-2">Kategori *</label>
                <select required className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all">
                  <option value="">Pilih Kategori</option>
                  <option value="os">Operating System</option>
                  <option value="office">Office Suite</option>
                  <option value="design">Design Tool</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-text-dark mb-2">Platform *</label>
                <select required className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all">
                  <option value="">Pilih Platform</option>
                  <option value="windows">Windows</option>
                  <option value="mac">macOS</option>
                  <option value="linux">Linux</option>
                  <option value="web">Web Based</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-text-dark mb-2">Deskripsi Lengkap *</label>
              <textarea required rows={4} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="Tuliskan deskripsi produk secara detail..." />
            </div>
          </CardContent>
        </Card>

        {/* Pricing Section */}
        <Card padding="md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Tag className="w-5 h-5 text-success" />
              Harga & Stok
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-text-dark mb-2">Harga Jual (Rp) *</label>
                <input type="number" required min="0" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-dark mb-2">Harga Coret / Asli (Rp)</label>
                <input type="number" min="0" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="0 (Opsional)" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-text-dark mb-2">Stok Awal</label>
              <input type="number" min="0" defaultValue="0" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
              <p className="text-xs text-text-muted mt-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Jika berupa license key, stok akan otomatis menyesuaikan dengan jumlah key yang dimasukkan nanti.</p>
            </div>
          </CardContent>
        </Card>

        {/* License Section */}
        <Card padding="md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Key className="w-5 h-5 text-accent" />
              Tipe Lisensi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div>
              <label className="block text-sm font-bold text-text-dark mb-2">Jenis Lisensi *</label>
              <select required className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all">
                <option value="LIFETIME">Lifetime (Sekali Bayar)</option>
                <option value="MONTHLY">Bulanan</option>
                <option value="YEARLY">Tahunan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-text-dark mb-2">Cara Aktivasi</label>
              <textarea rows={3} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="Langkah-langkah aktivasi yang akan dilihat pembeli setelah membayar..." />
            </div>
          </CardContent>
        </Card>

        {/* Media Section */}
        <Card padding="md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-secondary" />
              Media & Gambar
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer">
              <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-text-dark mb-1">Klik untuk upload gambar</p>
              <p className="text-xs text-text-muted">Maksimal 2MB, format JPG, PNG</p>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 sm:left-64 p-4 bg-white/80 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.02)] z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <p className="text-sm font-medium text-text-muted hidden sm:block">Pastikan semua data bertanda (*) sudah terisi.</p>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link to="/admin/products" className="flex-1 sm:flex-none">
              <Button variant="outline" className="w-full bg-white border-gray-200 hover:bg-gray-50 text-text-dark">Batal</Button>
            </Link>
            <Button variant="primary" type="submit" form="create-product-form" disabled={loading} className="flex-1 sm:flex-none gap-2">
              {loading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : <Save className="w-4 h-4" />}
              Simpan Produk
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
