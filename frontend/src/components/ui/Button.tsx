import React from 'react';
import { cn } from '../../utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'gradient';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-95';
    
    const variants = {
      primary: 'bg-primary hover:bg-primary-hover text-white shadow-soft hover:shadow-glow-primary focus:ring-primary',
      secondary: 'bg-secondary hover:bg-secondary-hover text-white shadow-soft focus:ring-secondary',
      outline: 'border-2 border-gray-200 bg-transparent hover:border-gray-300 hover:bg-gray-50 text-text-dark focus:ring-gray-200',
      ghost: 'bg-transparent hover:bg-gray-100 text-text-dark focus:ring-gray-200',
      danger: 'bg-danger hover:bg-red-600 text-white shadow-soft focus:ring-danger',
      success: 'bg-success hover:bg-green-600 text-white shadow-soft focus:ring-success',
      gradient: 'bg-gradient-primary hover:opacity-90 text-white shadow-soft hover:shadow-glow-primary focus:ring-primary',
    };

    const sizes = {
      sm: 'h-9 px-4 text-sm',
      md: 'h-11 px-6 text-sm',
      lg: 'h-14 px-8 text-base',
      icon: 'h-10 w-10',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
