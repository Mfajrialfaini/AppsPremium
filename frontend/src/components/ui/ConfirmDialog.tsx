import { AlertTriangle, HelpCircle } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Modal } from './Modal';
import { Button } from './Button';

// ─── Types ──────────────────────────────────────────────────────────────────
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'danger';
  loading?: boolean;
}

// ─── Component ──────────────────────────────────────────────────────────────
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  variant = 'default',
  loading = false,
}: ConfirmDialogProps) {
  const isDanger = variant === 'danger';
  const Icon = isDanger ? AlertTriangle : HelpCircle;

  return (
    <Modal open={open} onClose={onClose} size="sm" showClose={false}>
      <div className="flex flex-col items-center text-center">
        <div
          className={cn(
            'mb-4 flex h-14 w-14 items-center justify-center rounded-full',
            isDanger ? 'bg-danger/10' : 'bg-primary/10',
          )}
        >
          <Icon
            className={cn(
              'h-7 w-7',
              isDanger ? 'text-danger' : 'text-primary',
            )}
          />
        </div>

        <h3 className="text-lg font-semibold text-text-dark">{title}</h3>
        <p className="mt-2 text-sm text-text-muted">{message}</p>

        <div className="mt-6 flex w-full gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            className="flex-1"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Memproses...' : confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
