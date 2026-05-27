import React from 'react';
import { cn } from '../../utils/cn';

// ─── Types ──────────────────────────────────────────────────────────────────
export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

// ─── Component ──────────────────────────────────────────────────────────────
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, className, id, rows = 4, ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : React.useId());

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-2 block text-sm font-semibold text-text-dark"
          >
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={cn(
            'block w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-text-dark placeholder:text-gray-400',
            'transition-all duration-200 shadow-sm',
            'focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary hover:border-gray-300',
            'disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 disabled:border-gray-200 disabled:shadow-none',
            error
              ? 'border-danger focus:ring-danger/10 focus:border-danger hover:border-danger'
              : '',
            className,
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          {...props}
        />

        {error && (
          <p
            id={`${textareaId}-error`}
            className="mt-2 text-sm font-medium text-danger"
          >
            {error}
          </p>
        )}

        {helperText && !error && (
          <p className="mt-2 text-sm text-text-muted">{helperText}</p>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
