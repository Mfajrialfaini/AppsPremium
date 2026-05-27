import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { LoadingSkeleton } from './LoadingSkeleton';
import { EmptyState } from './EmptyState';

// ─── Types ──────────────────────────────────────────────────────────────────
export interface ColumnDef<T> {
  header: string;
  accessor: keyof T | string;
  render?: (row: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
  sortable?: boolean;
  width?: string;
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  loading?: boolean;
  loadingRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyAction?: { label: string; onClick: () => void };
  onRowClick?: (row: T, index: number) => void;
  rowKey?: (row: T, index: number) => string | number;
  className?: string;
  compact?: boolean;
  striped?: boolean;
}

// ─── Helpers ────────────────────────────────────────────────────────────────
function getNestedValue<T>(obj: T, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

// ─── Component ──────────────────────────────────────────────────────────────
export function DataTable<T>({
  columns,
  data,
  loading = false,
  loadingRows = 5,
  emptyTitle = 'Tidak ada data',
  emptyDescription = 'Belum ada data yang dapat ditampilkan.',
  emptyIcon,
  emptyAction,
  onRowClick,
  rowKey,
  className,
  compact = false,
  striped = false,
}: DataTableProps<T>) {
  // ─ Loading state
  if (loading) {
    return (
      <div
        className={cn(
          'overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-soft',
          className,
        )}
      >
        {/* Header skeleton */}
        <div className="flex items-center gap-4 border-b border-gray-100 bg-gray-50/80 px-6 py-4">
          {columns.map((col, i) => (
            <div
              key={i}
              className="h-4 animate-pulse rounded-md bg-gray-200"
              style={{ width: col.width || `${100 / columns.length}%` }}
            />
          ))}
        </div>
        <LoadingSkeleton variant="table-row" count={loadingRows} />
      </div>
    );
  }

  // ─ Empty state
  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        icon={emptyIcon}
        actionLabel={emptyAction?.label}
        onAction={emptyAction?.onClick}
        className={className}
      />
    );
  }

  const cellPadding = compact ? 'px-4 py-2.5' : 'px-6 py-4';

  return (
    <div
      className={cn(
        'overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-soft',
        className,
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/80">
              {columns.map((col, i) => (
                <th
                  key={i}
                  className={cn(
                    cellPadding,
                    'whitespace-nowrap text-xs font-bold uppercase tracking-wider text-text-muted',
                    col.headerClassName,
                  )}
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-50">
            {data.map((row, rowIdx) => (
              <tr
                key={rowKey ? rowKey(row, rowIdx) : rowIdx}
                onClick={onRowClick ? () => onRowClick(row, rowIdx) : undefined}
                className={cn(
                  'transition-colors duration-200',
                  onRowClick && 'cursor-pointer hover:bg-primary/[0.04]',
                  striped && rowIdx % 2 === 1 && 'bg-gray-50/40',
                )}
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={colIdx}
                    className={cn(
                      cellPadding,
                      'whitespace-nowrap text-text-dark font-medium',
                      col.className,
                    )}
                  >
                    {col.render
                      ? col.render(row, rowIdx)
                      : (getNestedValue(row, col.accessor as string) as ReactNode) ??
                        '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
