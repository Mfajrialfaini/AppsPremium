import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';

// ─── Types ──────────────────────────────────────────────────────────────────
export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
  duration?: number;
}

export interface ToastContextValue {
  toast: (params: Omit<Toast, 'id'>) => void;
  dismiss: (id: string) => void;
}

// ─── Global Event for Non-React usage ───────────────────────────────────────
export const globalToast = (params: Omit<Toast, 'id'>) => {
  const event = new CustomEvent('appvault:toast', { detail: params });
  window.dispatchEvent(event);
};

// ─── Context ────────────────────────────────────────────────────────────────
const ToastContext = createContext<ToastContextValue | undefined>(undefined);

// ─── Variant Config ─────────────────────────────────────────────────────────
const variantConfig: Record<
  ToastVariant,
  { icon: typeof CheckCircle; bg: string; border: string; iconColor: string }
> = {
  success: {
    icon: CheckCircle,
    bg: 'bg-white',
    border: 'border-success/30',
    iconColor: 'text-success',
  },
  error: {
    icon: XCircle,
    bg: 'bg-white',
    border: 'border-danger/30',
    iconColor: 'text-danger',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-white',
    border: 'border-warning/30',
    iconColor: 'text-warning',
  },
  info: {
    icon: Info,
    bg: 'bg-white',
    border: 'border-primary/30',
    iconColor: 'text-primary',
  },
};

// ─── Single Toast Item ──────────────────────────────────────────────────────
function ToastItem({
  toast: t,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: string) => void;
}) {
  const config = variantConfig[t.variant];
  const Icon = config.icon;
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [exiting, setExiting] = useState(false);

  const handleDismiss = useCallback(() => {
    setExiting(true);
    setTimeout(() => onDismiss(t.id), 300);
  }, [onDismiss, t.id]);

  useEffect(() => {
    const duration = t.duration ?? 5000;
    timerRef.current = setTimeout(handleDismiss, duration);
    return () => clearTimeout(timerRef.current);
  }, [t.duration, handleDismiss]);

  return (
    <div
      className={cn(
        'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-white p-4 shadow-soft-lg',
        config.border,
        'transition-all duration-300 ease-in-out',
        exiting
          ? 'translate-x-full opacity-0'
          : 'translate-x-0 opacity-100 animate-in slide-in-from-right-8',
      )}
      role="alert"
    >
      <Icon className={cn('mt-0.5 h-6 w-6 flex-shrink-0', config.iconColor)} />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-text-dark">{t.title}</p>
        {t.description && (
          <p className="mt-1 text-sm text-text-muted leading-relaxed">{t.description}</p>
        )}
      </div>

      <button
        onClick={handleDismiss}
        className="flex-shrink-0 rounded-lg p-1.5 text-text-muted transition-colors hover:bg-gray-100 hover:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary/20"
        aria-label="Close notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

// ─── Provider ───────────────────────────────────────────────────────────────
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((params: Omit<Toast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev, { ...params, id }]);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const handleGlobalToast = (e: Event) => {
      const customEvent = e as CustomEvent<Omit<Toast, 'id'>>;
      toast(customEvent.detail);
    };

    window.addEventListener('appvault:toast', handleGlobalToast);
    return () => window.removeEventListener('appvault:toast', handleGlobalToast);
  }, [toast]);

  return (
    <ToastContext value={{ toast, dismiss }}>
      {children}

      {/* Toast container – top-right */}
      <div
        className="pointer-events-none fixed right-0 top-0 z-[100] flex max-h-screen flex-col gap-3 p-4 sm:p-6"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext>
  );
}

// ─── Hook ───────────────────────────────────────────────────────────────────
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside <ToastProvider>');
  }
  return ctx;
}
