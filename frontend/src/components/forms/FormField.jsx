import React from 'react';
import Label from './Label';

export default function FormField({
  label,
  htmlFor,
  required = false,
  error = '',
  hint = '',
  children,
  className = ''
}) {
  return (
    <div className={`w-full space-y-1 ${className}`}>
      {label && <Label htmlFor={htmlFor} required={required}>{label}</Label>}
      {children}
      {hint && !error && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
