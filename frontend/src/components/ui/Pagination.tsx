import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '../../utils/cn';

// ─── Types ──────────────────────────────────────────────────────────────────
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  siblingCount?: number;
}

// ─── Helpers ────────────────────────────────────────────────────────────────
function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function getPageNumbers(
  current: number,
  total: number,
  siblings: number,
): (number | 'dots')[] {
  const totalNumbers = siblings * 2 + 5; // siblings + boundaries + current + 2 dots

  if (totalNumbers >= total) {
    return range(1, total);
  }

  const leftSibling = Math.max(current - siblings, 1);
  const rightSibling = Math.min(current + siblings, total);

  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < total - 1;

  if (!showLeftDots && showRightDots) {
    const leftRange = range(1, 3 + 2 * siblings);
    return [...leftRange, 'dots', total];
  }

  if (showLeftDots && !showRightDots) {
    const rightRange = range(total - (2 + 2 * siblings), total);
    return [1, 'dots', ...rightRange];
  }

  return [1, 'dots', ...range(leftSibling, rightSibling), 'dots', total];
}

// ─── Component ──────────────────────────────────────────────────────────────
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
  siblingCount = 1,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages, siblingCount);

  const btnBase =
    'inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg text-sm font-medium transition-all duration-200 select-none';

  return (
    <nav
      className={cn('flex items-center justify-center gap-1', className)}
      aria-label="Paginasi"
    >
      {/* Previous */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={cn(
          btnBase,
          'px-2 text-text-muted hover:bg-gray-100 hover:text-text-dark disabled:pointer-events-none disabled:opacity-40',
        )}
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Page Numbers */}
      {pages.map((page, idx) => {
        if (page === 'dots') {
          return (
            <span
              key={`dots-${idx}`}
              className={cn(
                btnBase,
                'pointer-events-none text-text-muted',
              )}
            >
              <MoreHorizontal className="h-4 w-4" />
            </span>
          );
        }

        const isActive = page === currentPage;
        return (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={cn(
              btnBase,
              isActive
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-muted hover:bg-gray-100 hover:text-text-dark',
            )}
            aria-current={isActive ? 'page' : undefined}
          >
            {page}
          </button>
        );
      })}

      {/* Next */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={cn(
          btnBase,
          'px-2 text-text-muted hover:bg-gray-100 hover:text-text-dark disabled:pointer-events-none disabled:opacity-40',
        )}
        aria-label="Halaman berikutnya"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
