import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="placard-label">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2.5',
            'text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-faint)]',
            'transition-colors focus:border-[var(--color-accent)] focus:outline-none',
            error && 'border-[var(--color-danger)] focus:border-[var(--color-danger)]',
            className,
          )}
          {...props}
        />
        {error && <p className="font-mono text-[0.6875rem] text-[var(--color-danger)]">{error}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';