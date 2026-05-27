import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ChevronLeft, Send, AlertCircle, LifeBuoy } from 'lucide-react';
import { ticketService } from '../../services/ticket.service';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';

const CATEGORIES = [
  { id: 'ACTIVATION', label: 'Masalah Aktivasi' },
  { id: 'INVALID_KEY', label: 'License Key Tidak Valid' },
  { id: 'PRODUCT_NOT_RECEIVED', label: 'Belum Menerima Produk' },
  { id: 'PAYMENT_ISSUE', label: 'Masalah Pembayaran' },
  { id: 'REFUND_REQUEST', label: 'Minta Refund' },
  { id: 'GENERAL_INQUIRY', label: 'Pertanyaan Umum' },
];

export default function CreateTicketPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    subject: '',
    category: 'ACTIVATION',
    orderId: '',
    message: '',
  });
  const [error, setError] = useState('');

  // Fetch orders for order selection
  const { data: myOrders } = useQuery({
    queryKey: ['my-orders-list'],
    queryFn: async () => {
      const res = await api.get('/orders/my-orders');
      return res.data?.data || res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: ticketService.createTicket,
    onSuccess: (data) => {
      navigate(`/tickets/${data.id}`);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Gagal membuat tiket');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    createMutation.mutate({
      subject: formData.subject,
      category: formData.category,
      orderId: formData.orderId || undefined,
      message: formData.message,
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Link to="/tickets" className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-primary transition-colors">
        <ChevronLeft className="w-4 h-4" />
        Kembali ke Daftar Ticket
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-text-dark">Buat Ticket Baru</h1>
        <p className="text-text-muted mt-1 text-sm">Ceritakan masalah atau pertanyaan Anda secara detail agar tim kami dapat membantu dengan cepat.</p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm relative overflow-hidden">
        {/* Decor */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-danger/10 border border-danger/20 flex items-start gap-3 relative z-10">
            <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
            <p className="text-sm text-danger font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">
              Kategori Bantuan <span className="text-danger">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CATEGORIES.map((cat) => (
                <label 
                  key={cat.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    formData.category === cat.id 
                      ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={cat.id}
                    checked={formData.category === cat.id}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="text-primary focus:ring-primary/20 rounded-full"
                  />
                  <span className={`text-sm font-medium ${formData.category === cat.id ? 'text-primary' : 'text-text-dark'}`}>
                    {cat.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-dark mb-2">
                Subjek <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                placeholder="Singkat dan jelas, misal: Gagal aktivasi Lisensi Windows"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-dark mb-2">
                Terkait Pesanan Mana? (Opsional)
              </label>
              <select
                value={formData.orderId}
                onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
              >
                <option value="">-- Pilih Pesanan (Jika ada hubungannya) --</option>
                {myOrders?.map((order: any) => (
                  <option key={order.id} value={order.id}>
                    {order.orderNumber} - {new Date(order.createdAt).toLocaleDateString()}
                  </option>
                ))}
              </select>
              <p className="text-xs text-text-muted mt-1.5">Pilih pesanan jika pertanyaan terkait pembelian yang sudah Anda lakukan.</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">
              Pesan Detail <span className="text-danger">*</span>
            </label>
            <textarea
              required
              rows={6}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none"
              placeholder="Ceritakan sedetail mungkin mengenai masalah yang Anda alami..."
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-text-muted hidden sm:flex">
              <LifeBuoy className="w-4 h-4" />
              Tim support kami membalas rata-rata dalam 30 menit.
            </div>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="px-8 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-primary/20"
            >
              {createMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Mengirim...
                </>
              ) : (
                <>
                  Kirim Ticket
                  <Send className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
