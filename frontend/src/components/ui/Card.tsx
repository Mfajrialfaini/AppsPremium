import type { ReactNode, HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

// ─── Card ───────────────────────────────────────────────────────────────────
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({
  children,
  hover = false,
  padding = 'md',
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-gray-100 bg-white shadow-soft',
        paddingMap[padding],
        hover &&
          'transition-all duration-300 hover:shadow-soft-lg hover:-translate-y-1',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ─── Card Header ────────────────────────────────────────────────────────────
interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function CardHeader({ children, className, ...props }: CardSectionProps) {
  return (
    <div
      className={cn('mb-4 flex flex-col space-y-1.5', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className, ...props }: CardSectionProps) {
  return (
    <h3
      className={cn('text-xl font-bold leading-none tracking-tight', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ children, className, ...props }: CardSectionProps) {
  return (
    <p
      className={cn('text-sm text-text-muted', className)}
      {...props}
    >
      {children}
    </p>
  );
}

// ─── Card Content ───────────────────────────────────────────────────────────
export function CardContent({
  children,
  className,
  ...props
}: CardSectionProps) {
  return (
    <div className={cn('pt-0', className)} {...props}>
      {children}
    </div>
  );
}

// ─── Card Footer ────────────────────────────────────────────────────────────
export function CardFooter({
  children,
  className,
  ...props
}: CardSectionProps) {
  return (
    <div
      className={cn(
        'mt-4 flex items-center p-0 pt-4',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
