import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button } from './Button';

// ─── Types ──────────────────────────────────────────────────────────────────
interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

// ─── Component ──────────────────────────────────────────────────────────────
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm',
        className,
      )}
    >
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary shadow-soft">
        {icon || <Inbox className="h-10 w-10" />}
      </div>

      <h3 className="text-xl font-bold text-text-dark">{title}</h3>

      {description && (
        <p className="mt-2.5 max-w-sm text-sm text-text-muted leading-relaxed">{description}</p>
      )}

      {actionLabel && onAction && (
        <Button onClick={onAction} size="md" className="mt-8">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
