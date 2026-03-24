import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, className = '', id, ...props }, ref) => {
        const generatedId = id || Math.random().toString(36).substring(7);

        return (
            <div className={`flex flex-col gap-1 text-left w-full ${className}`}>
                {label && (
                    <label htmlFor={generatedId} className="text-sm font-medium text-surface-300 ml-1">
                        {label}
                    </label>
                )}
                <input
                    id={generatedId}
                    ref={ref}
                    className={`input-field ${error ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20' : ''}`}
                    {...props}
                />
                {error && <span className="text-xs text-danger-500 ml-1 mt-0.5">{error}</span>}
            </div>
        );
    }
);

Input.displayName = 'Input';

export default Input;
