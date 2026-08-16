'use client';

import React from 'react';

export default function IconButton({
  icon: Icon,
  label,
  variant = 'ghost',
  size = 'md',
  isLoading = false,
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const isButtonLoading = Boolean(isLoading || loading);

  const sizeClasses = {
    sm: 'p-1.5 rounded-md',
    md: 'p-2 rounded-lg',
    lg: 'p-2.5 rounded-lg'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <button
      type="button"
      disabled={disabled || isButtonLoading}
      aria-label={label}
      aria-busy={isButtonLoading ? 'true' : undefined}
      title={label}
      className={`inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses[size] || sizeClasses.md} ${className}`}
      {...props}
    >
      {isButtonLoading ? (
        <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : (
        Icon && <Icon className={iconSizes[size] || iconSizes.md} aria-hidden="true" />
      )}
    </button>
  );
}
