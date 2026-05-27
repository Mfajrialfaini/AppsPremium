import React from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : React.useId());

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-text-dark mb-2"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl border border-gray-200 bg-white px-4 py-3',
            'text-text-dark placeholder:text-gray-400',
            'transition-all duration-200 shadow-sm',
            'focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary hover:border-gray-300',
            'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:border-gray-200 disabled:shadow-none',
            error && 'border-danger focus:ring-danger/10 focus:border-danger hover:border-danger',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-2 text-sm font-medium text-danger">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-2 text-sm text-text-muted">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
