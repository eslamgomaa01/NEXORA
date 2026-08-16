import React from 'react';

export default function Textarea({
  id,
  name,
  placeholder = '',
  value,
  onChange,
  rows = 4,
  disabled = false,
  error = '',
  className = '',
  ...props
}) {
  return (
    <div className="w-full">
      <textarea
        id={id}
        name={name}
        rows={rows}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full text-sm rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3.5 py-2 transition-colors focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:opacity-50 ${
          error ? 'border-rose-400 dark:border-rose-600' : 'border-slate-300 dark:border-slate-700'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
