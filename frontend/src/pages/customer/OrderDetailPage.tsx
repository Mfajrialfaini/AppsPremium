import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Package, Clock, CreditCard, User, Mail, Phone,
  Key, Eye, EyeOff, Copy, Check, BookOpen, Download, LifeBuoy,
  FileText, CheckCircle, XCircle, AlertCircle, Truck,
} from 'lucide-react';
import { orderService } from '../../services/order.service';
import { licenseKeyService } from '../../services/license.service';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

const formatRp = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

// =============================================
// Status Timeline
// =============================================
const ORDER_STEPS = [
  { key: 'PENDING_PAYMENT', label: 'Menunggu Pembayaran', icon: Clock },
  { key: 'PAID', label: 'Pembayaran Diterima', icon: CreditCard },
  { key: 'PROCESSING', label: 'Diproses', icon: Package },
  { key: 'LICENSE_SENT', label: 'License Key Dikirim', icon: Key },
  { key: 'COMPLETED', label: 'Selesai', icon: CheckCircle },
];

const CANCELLED_STEP = { key: 'CANCELLED', label: 'Dibatalkan', icon: XCircle };

function getStepIndex(status: string): number {
  if (status === 'CANCELLED' || status === 'REFUNDED') return -1;
  return ORDER_STEPS.findIndex((s) => s.key === status);
}

function OrderTimeline({ status }: { status: string }) {
  const currentIdx = getStepIndex(status);
  const isCancelled = status === 'CANCELLED' || status === 'REFUNDED';

  if (isCancelled) {
    return (
      <div className="flex items-center gap-3 p-4 bg-danger/5 rounded-xl border border-danger/10">
        <XCircle className="w-6 h-6 text-danger" />
        <div>
          <p className="font-medium text-danger">{status === 'CANCELLED' ? 'Pesanan Dibatalkan' : 'Pesanan Direfund'}</p>
          <p className="text-xs text-text-muted mt-0.5">Pesanan ini tidak dapat diproses lebih lanjut</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {ORDER_STEPS.map((step, idx) => {
        const isCompleted = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        const isLast = idx === ORDER_STEPS.length - 1;
        const Icon = step.icon;

        return (
          <div key={step.key} className="flex gap-3">
            {/* Line + dot */}
            <div className="flex flex-col items-center">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all',
                isCompleted
                  ? isCurrent
                    ? 'bg-primary text-white ring-4 ring-primary/20'
                    : 'bg-success text-white'
                  : 'bg-gray-100 text-gray-400'
              )}>
                <Icon className="w-4 h-4" />
              </div>
              {!isLast && (
                <div className={cn(
                  'w-0.5 h-8 transition-all',
                  idx < currentIdx ? 'bg-success' : 'bg-gray-200'
                )} />
              )}
            </div>
            {/* Label */}
            <div className="pt-1">
              <p className={cn(
                'text-sm font-medium',
                isCompleted ? 'text-text-dark' : 'text-text-muted'
              )}>
                {step.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// =============================================
// License Key Reveal Component
// =============================================
function LicenseKeyInline({ licenseKey }: { licenseKey: any }) {
  const [revealed, setRevealed] = useState(false);
  const [fullKey, setFullKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReveal = async () => {
    if (revealed) {
      setRevealed(false);
      return;
    }
    setLoading(true);
    try {
      const data = await licenseKeyService.revealKey(licenseKey.id);
      setFullKey(data.keyValue);
      setRevealed(true);
    } catch {
      alert('Gagal menampilkan key');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!fullKey) return;
    await navigator.clipboard.writeText(fullKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex-1 bg-white rounded-xl px-4 py-3 font-mono text-sm font-bold tracking-[0.1em] border border-gray-200">
        {revealed && fullKey ? fullKey : licenseKey.maskedKey}
      </div>
      <Button
        variant={revealed ? "outline" : "primary"}
        onClick={handleReveal}
        disabled={loading}
        className="px-4"
        title={revealed ? 'Sembunyikan' : 'Tampilkan'}
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </Button>
      {revealed && fullKey && (
        <Button
          variant={copied ? "default" : "secondary"}
          onClick={handleCopy}
          className={cn("px-4", copied && "bg-success text-white border-success hover:bg-success hover:text-white")}
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </Button>
      )}
    </div>
  );
}

// =============================================
// MAIN PAGE
// =============================================
export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderService.getOrderById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <Card padding="md" className="animate-pulse space-y-4">
          <div className="h-6 w-64 bg-gray-200 rounded" />
          <div className="h-40 bg-gray-100 rounded-xl" />
        </Card>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-danger/5 border border-danger/20 rounded-2xl p-8 text-center">
        <AlertCircle className="w-10 h-10 text-danger mx-auto mb-3" />
        <p className="text-danger font-semibold">Pesanan tidak ditemukan</p>
        <Link to="/orders" className="text-primary text-sm font-medium mt-3 inline-block hover:underline">
          ← Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div>
        <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-primary transition-colors mb-3">
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-text-dark flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Package className="w-4 h-4 text-primary" />
              </div>
              {order.orderNumber}
            </h1>
            <p className="text-text-muted text-sm mt-1">
              {new Date(order.createdAt).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {order.status === 'COMPLETED' && (
              <Button
                variant="secondary"
                onClick={() => orderService.downloadInvoice(order.id).catch(() => {})}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Unduh Invoice
              </Button>
            )}
            <Link to="/support">
              <Button variant="outline" className="gap-2 border-gray-200">
                <LifeBuoy className="w-4 h-4" /> Support
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Produk yang Dibeli */}
          <Card padding="md">
            <h2 className="text-lg font-bold text-text-dark mb-5 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              Produk yang Dibeli
            </h2>
            <div className="space-y-4">
              {order.items?.map((item: any) => (
                <div key={item.id} className="border border-gray-100 bg-gray-50/50 rounded-2xl p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-text-dark text-lg">{item.product?.name || 'Product'}</p>
                      <div className="flex items-center gap-2 mt-2">
                        {item.product?.platform && (
                          <Badge variant="outline" size="sm" className="bg-white">{item.product.platform.replace(/_/g, ' ')}</Badge>
                        )}
                        {item.product?.licenseType && (
                          <Badge variant="outline" size="sm" className="bg-white">{item.product.licenseType.replace(/_/g, ' ')}</Badge>
                        )}
                        <Badge variant="default" size="sm" className="bg-gray-200">Qty: {item.quantity}</Badge>
                      </div>
                    </div>
                    <p className="font-black text-text-dark text-lg">{formatRp(Number(item.subtotal))}</p>
                  </div>

                  {/* License Key */}
                  {item.licenseKey && (
                    <div className="mt-4 pt-4 border-t border-gray-200/60">
                      <div className="flex items-center gap-2 mb-2">
                        <Key className="w-4 h-4 text-success" />
                        <span className="text-sm font-bold text-success">License Key / Redeem Code</span>
                      </div>
                      <LicenseKeyInline licenseKey={item.licenseKey} />
                    </div>
                  )}

                  {/* Activation Guide */}
                  {item.product?.activationGuide && item.licenseKey && (
                    <details className="mt-4 group">
                      <summary className="text-sm text-primary font-bold cursor-pointer flex items-center gap-1.5 list-none">
                        <BookOpen className="w-4 h-4" />
                        Cara Aktivasi & Instalasi
                        <div className="ml-auto w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center group-open:rotate-180 transition-transform">
                           <ArrowLeft className="w-3 h-3 -rotate-90" />
                        </div>
                      </summary>
                      <div className="mt-3 bg-blue-50/50 rounded-xl p-4 text-sm text-blue-900 font-medium whitespace-pre-line leading-relaxed border border-blue-100/50">
                        {item.product.activationGuide}
                      </div>
                    </details>
                  )}
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="mt-6 pt-5 border-t border-gray-100 space-y-3">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-text-muted">Subtotal</span>
                <span className="text-text-dark">{formatRp(Number(order.subtotal))}</span>
              </div>
              {Number(order.discountTotal) > 0 && (
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-text-muted">Diskon</span>
                  <span className="text-danger">-{formatRp(Number(order.discountTotal))}</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-black pt-3 border-t border-gray-100">
                <span className="text-text-dark">Total Transaksi</span>
                <span className="text-primary">{formatRp(Number(order.grandTotal))}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (1 col) */}
        <div className="space-y-6">
          {/* Order Status Timeline */}
          <Card padding="md">
            <h2 className="text-lg font-bold text-text-dark mb-5 flex items-center gap-2">
              <Truck className="w-5 h-5 text-secondary" />
              Status Pesanan
            </h2>
            <OrderTimeline status={order.status} />
          </Card>

          {/* Customer Info */}
          <Card padding="md">
            <h2 className="text-lg font-bold text-text-dark mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-accent" />
              Informasi Customer
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm font-medium">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center"><User className="w-4 h-4 text-gray-500" /></div>
                <span className="text-text-dark">{order.customerName}</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-medium">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center"><Mail className="w-4 h-4 text-gray-500" /></div>
                <span className="text-text-dark">{order.customerEmail}</span>
              </div>
              {order.customerWhatsapp && (
                <div className="flex items-center gap-3 text-sm font-medium">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center"><Phone className="w-4 h-4 text-gray-500" /></div>
                  <span className="text-text-dark">{order.customerWhatsapp}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Payment Info */}
          <Card padding="md">
            <h2 className="text-lg font-bold text-text-dark mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              Informasi Pembayaran
            </h2>
            {order.payment ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-text-muted font-medium">Metode</span>
                  <Badge variant="outline" className="border-gray-200">{order.payment.method?.replace(/_/g, ' ')}</Badge>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-text-muted font-medium">Status</span>
                  <Badge variant={order.payment.status === 'PAID' ? 'success' : order.payment.status === 'FAILED' ? 'danger' : 'warning'}>
                    {order.payment.status}
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-text-muted font-medium">Jumlah</span>
                  <span className="text-text-dark font-black">{formatRp(Number(order.payment.amount))}</span>
                </div>
                {order.payment.paidAt && (
                  <div className="flex justify-between items-center text-sm pt-3 border-t border-gray-50">
                    <span className="text-text-muted font-medium">Waktu Bayar</span>
                    <span className="text-text-dark text-xs font-semibold">
                      {new Date(order.payment.paidAt).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-4 text-center border border-dashed border-gray-200 rounded-xl">
                <p className="text-sm font-medium text-text-muted">Belum ada informasi pembayaran</p>
              </div>
            )}
          </Card>

          {/* Invoice */}
          {order.status === 'COMPLETED' && (
            <Card padding="md" className="bg-gradient-to-br from-primary to-primary/80 border-transparent text-center relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                <FileText className="w-24 h-24 text-white" />
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <p className="text-base font-bold text-white mb-1">Invoice Tersedia</p>
                <p className="text-xs text-white/80 font-medium mb-4">Unduh bukti transaksi resmi kamu</p>
                <Button
                  variant="secondary"
                  onClick={() => orderService.downloadInvoice(order.id).catch(() => {})}
                  className="w-full gap-2 bg-white text-primary hover:bg-gray-50"
                >
                  <Download className="w-4 h-4" />
                  Unduh PDF
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
