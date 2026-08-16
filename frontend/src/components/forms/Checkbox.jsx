import React from 'react';

export default function Checkbox({
  id,
  name,
  label,
  checked,
  onChange,
  disabled = false,
  className = ''
}) {
  return (
    <label htmlFor={id} className={`inline-flex items-center gap-2 cursor-pointer select-none text-sm text-slate-700 dark:text-slate-300 ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <input
        type="checkbox"
        id={id}
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="w-4 h-4 text-teal-600 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-teal-500"
      />
      {label && <span>{label}</span>}
    </label>
  );
}
