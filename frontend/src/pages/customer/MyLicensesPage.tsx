import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { licenseKeyService } from '../../services/license.service';
import { cn } from '../../utils/cn';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  Key,
  Eye,
  EyeOff,
  Copy,
  Check,
  BookOpen,
  Download,
  AlertCircle,
  Shield,
  Clock,
  Package,
} from 'lucide-react';
import type { LicenseKey } from '../../types';

function LicenseCard({ license }: { license: LicenseKey }) {
  const [revealed, setRevealed] = useState(false);
  const [fullKey, setFullKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const handleReveal = async () => {
    if (revealed) {
      setRevealed(false);
      return;
    }

    setLoading(true);
    try {
      const data = await licenseKeyService.revealKey(license.id);
      setFullKey(data.keyValue);
      setRevealed(true);
    } catch {
      alert('Gagal menampilkan license key');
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

  const isExpired = license.expiredAt && new Date(license.expiredAt) < new Date();
  const expiresIn = license.expiredAt
    ? Math.ceil((new Date(license.expiredAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <Card padding="none" className="overflow-hidden mb-4 group relative">
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <Key className="w-32 h-32" />
      </div>
      
      {/* Header */}
      <div className="bg-gray-50/50 px-6 py-5 border-b border-gray-100 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
              isExpired ? "bg-red-100 text-red-600" : "bg-gradient-to-br from-primary/20 to-primary/10 text-primary"
            )}>
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-text-dark mb-1">{license.product?.name || 'Product'}</h3>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" size="sm" className="capitalize border-gray-200">{license.product?.platform?.toLowerCase().replace('_', ' ')}</Badge>
                <Badge variant="outline" size="sm" className="capitalize border-gray-200">{license.product?.licenseType?.toLowerCase().replace('_', ' ')}</Badge>
              </div>
            </div>
          </div>

          {/* Status badges */}
          <div className="flex flex-col sm:items-end gap-2">
            <Badge variant={isExpired ? 'danger' : license.status === 'SOLD' ? 'success' : license.status === 'REFUNDED' ? 'warning' : 'default'} size="md">
              <Shield className="w-3.5 h-3.5 mr-1" />
              {isExpired ? 'Expired' : license.status === 'SOLD' ? 'Aktif' : license.status}
            </Badge>
            {expiresIn !== null && expiresIn > 0 && expiresIn <= 30 && (
              <Badge variant="warning" className="animate-pulse">
                <Clock className="w-3 h-3 mr-1" />
                {expiresIn} hari lagi
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* License Key Display */}
      <div className="px-6 py-5 relative z-10">
        <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">License Key / Redeem Code</label>
        <div className="mt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 relative group/key">
            <div className={cn(
              "absolute -inset-0.5 rounded-xl blur opacity-30 transition-opacity",
              revealed ? "bg-primary opacity-100" : "bg-gray-200"
            )}></div>
            <div className="relative bg-white border border-gray-100 rounded-xl px-5 py-4 font-mono text-base tracking-[0.2em] font-semibold text-center sm:text-left flex items-center min-h-[60px]">
              {revealed && fullKey ? (
                <span className="text-text-dark">{fullKey}</span>
              ) : (
                <span className="text-gray-400 select-none">••••-••••-••••-{license.maskedKey.split('-').pop()}</span>
              )}
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            <Button
              variant={revealed ? "outline" : "primary"}
              onClick={handleReveal}
              disabled={loading}
              className="h-[60px] px-6 gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : revealed ? (
                <><EyeOff className="w-5 h-5" /> Sembunyikan</>
              ) : (
                <><Eye className="w-5 h-5" /> Tampilkan</>
              )}
            </Button>

            {revealed && fullKey && (
              <Button
                variant={copied ? "default" : "secondary"}
                onClick={handleCopy}
                className={cn("h-[60px] w-[60px] p-0 flex items-center justify-center transition-all", copied && "bg-success text-white border-success hover:bg-success hover:text-white")}
                title="Copy Key"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </Button>
            )}
          </div>
        </div>

        {/* Purchased info */}
        <div className="mt-5 pt-4 border-t border-gray-50 flex flex-wrap items-center gap-6 text-sm font-medium text-text-muted">
          {license.soldAt && (
            <span className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center"><Package className="w-3.5 h-3.5" /></div>
              Dibeli: {new Date(license.soldAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          )}
          {license.expiredAt && (
            <span className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center"><Clock className="w-3.5 h-3.5" /></div>
              Expired: {new Date(license.expiredAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 pb-5 flex flex-wrap gap-3 relative z-10">
        {license.product?.activationGuide && (
          <Button
            variant={showGuide ? "outline" : "secondary"}
            size="sm"
            onClick={() => setShowGuide(!showGuide)}
            className="gap-2"
          >
            <BookOpen className="w-4 h-4" />
            {showGuide ? 'Tutup Panduan' : 'Cara Aktivasi'}
          </Button>
        )}
        {license.orderItem && (
          <a
            href={`/orders/${license.orderItem.orderId}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-gray-100 text-text-dark hover:bg-gray-200 transition-colors"
          >
            <Download className="w-4 h-4" />
            Invoice
          </a>
        )}
        {isExpired && (
          <Button variant="primary" size="sm" className="gap-2 ml-auto">
            <Clock className="w-4 h-4" /> Perpanjang Lisensi
          </Button>
        )}
      </div>

      {/* Activation Guide Expandable */}
      {showGuide && license.product?.activationGuide && (
        <div className="px-6 pb-6 pt-2">
          <div className="bg-blue-50/50 rounded-2xl p-5 border border-blue-100">
            <h4 className="text-sm font-bold text-blue-900 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" />
              Panduan Aktivasi & Instalasi
            </h4>
            <div className="text-sm text-blue-900/80 whitespace-pre-line leading-relaxed font-medium">
              {license.product.activationGuide}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

// Skeleton loader
function LicenseSkeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-200 rounded-xl" />
          <div className="space-y-2">
            <div className="h-4 w-40 bg-gray-200 rounded" />
            <div className="h-3 w-24 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
      <div className="px-6 py-4">
        <div className="h-3 w-20 bg-gray-200 rounded mb-2" />
        <div className="h-12 bg-gray-100 rounded-xl" />
      </div>
    </div>
  );
}

export default function MyLicensesPage() {
  const { data: licenses, isLoading, error } = useQuery({
    queryKey: ['my-licenses'],
    queryFn: licenseKeyService.getMyLicenses,
  });

  const activeLicenses = licenses?.filter((l) => l.status === 'SOLD' && (!l.expiredAt || new Date(l.expiredAt) > new Date())) || [];
  const expiredLicenses = licenses?.filter((l) => l.status === 'EXPIRED' || (l.expiredAt && new Date(l.expiredAt) <= new Date())) || [];
  const otherLicenses = licenses?.filter((l) => l.status !== 'SOLD' && l.status !== 'EXPIRED') || [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-dark">My Licenses</h1>
        <p className="text-text-muted mt-1">Kelola semua lisensi digital yang kamu miliki</p>
      </div>

      {/* Stats */}
      {licenses && licenses.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-success/10 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-dark">{activeLicenses.length}</p>
              <p className="text-xs text-text-muted">Lisensi Aktif</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-warning/10 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-dark">
                {activeLicenses.filter((l) => {
                  if (!l.expiredAt) return false;
                  const d = Math.ceil((new Date(l.expiredAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return d > 0 && d <= 30;
                }).length}
              </p>
              <p className="text-xs text-text-muted">Segera Expired</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-danger/10 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-danger" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-dark">{expiredLicenses.length}</p>
              <p className="text-xs text-text-muted">Expired</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="space-y-4">
          <LicenseSkeleton />
          <LicenseSkeleton />
          <LicenseSkeleton />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-danger/5 border border-danger/20 rounded-2xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-danger mx-auto mb-2" />
          <p className="text-danger font-medium">Gagal memuat lisensi</p>
          <p className="text-sm text-text-muted mt-1">Silakan coba lagi nanti</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && licenses?.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Key className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-text-dark">Kamu belum memiliki lisensi aktif</h3>
          <p className="text-text-muted mt-2 max-w-md mx-auto">
            Beli produk digital pertamamu di FajriStoree dan license key akan langsung dikirim setelah pembayaran dikonfirmasi.
          </p>
          <a
            href="/products"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-medium transition-colors"
          >
            Jelajahi Produk
          </a>
        </div>
      )}

      {/* Active Licenses */}
      {activeLicenses.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-text-dark mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-success" />
            Lisensi Aktif ({activeLicenses.length})
          </h2>
          <div className="space-y-4">
            {activeLicenses.map((license) => (
              <LicenseCard key={license.id} license={license} />
            ))}
          </div>
        </div>
      )}

      {/* Expired Licenses */}
      {expiredLicenses.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-text-dark mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-danger" />
            Lisensi Expired ({expiredLicenses.length})
          </h2>
          <div className="space-y-4 opacity-75">
            {expiredLicenses.map((license) => (
              <LicenseCard key={license.id} license={license} />
            ))}
          </div>
        </div>
      )}

      {/* Other (Revoked/Refunded) */}
      {otherLicenses.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-text-dark mb-4">Lainnya ({otherLicenses.length})</h2>
          <div className="space-y-4 opacity-60">
            {otherLicenses.map((license) => (
              <LicenseCard key={license.id} license={license} />
            ))}
          </div>
        </div>
      )}

      {/* Legal Note */}
      <div className="mt-8 bg-gray-50 rounded-2xl p-4 border border-gray-200">
        <p className="text-xs text-text-muted leading-relaxed">
          <strong>Catatan Legal:</strong> Produk ini berupa lisensi resmi/kode redeem. Tidak termasuk akun sharing, crack, mod, atau software bajakan. License key bersifat personal dan tidak dapat dipindahtangankan kecuali dinyatakan lain oleh vendor.
        </p>
      </div>
    </div>
  );
}
