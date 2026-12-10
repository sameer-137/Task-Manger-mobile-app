import React, { useId } from 'react';

export interface FormInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string | null;
  helperText?: string;
  required?: boolean;
  multiline?: boolean;
  type?: 'text' | 'date';
  characterCount?: { current: number; max: number };
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  helperText,
  required = false,
  multiline = false,
  type = 'text',
  characterCount,
  onKeyDown,
}) => {
  const inputId = useId();
  const feedbackId = useId();
  const hasError = Boolean(error);

  const sharedClasses = [
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2',
    hasError
      ? 'border-rose-600 bg-rose-50/40 focus:border-rose-600 focus:ring-rose-200'
      : 'border-slate-300 focus:border-indigo-700 focus:ring-indigo-100',
  ].join(' ');

  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold text-slate-900">
          {label}
          {required && <span className="ml-0.5 text-rose-600">*</span>}
        </label>
        {characterCount && (
          <span
            className={`text-xs tabular-nums ${
              characterCount.current > characterCount.max
                ? 'font-semibold text-rose-600'
                : 'text-slate-500'
            }`}
          >
            {characterCount.current}/{characterCount.max}
          </span>
        )}
      </div>

      {multiline ? (
        <textarea
          id={inputId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          rows={3}
          aria-invalid={hasError}
          aria-describedby={hasError || helperText ? feedbackId : undefined}
          className={`${sharedClasses} min-h-[96px] resize-y`}
        />
      ) : (
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-invalid={hasError}
          aria-describedby={hasError || helperText ? feedbackId : undefined}
          className={`${sharedClasses} min-h-[44px]`}
        />
      )}

      {hasError ? (
        <p id={feedbackId} role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : helperText ? (
        <p id={feedbackId} className="mt-1.5 text-xs text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
