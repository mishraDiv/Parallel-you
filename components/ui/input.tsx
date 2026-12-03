import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, label, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-white/70"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          type={type}
          className={cn(
            'flex h-11 w-full rounded-xl border bg-midnight-800/80 px-4 py-2.5',
            'text-white placeholder:text-white/30 text-sm',
            'border-white/10 focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20',
            'transition-all duration-200 outline-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-rose-500/50 focus:border-rose-500/70 focus:ring-rose-500/20',
            className
          )}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="text-xs text-rose-400">{error}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };
