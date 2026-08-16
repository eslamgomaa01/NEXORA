'use client';

import React from 'react';
import { useNotification } from '../../context/NotificationContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const icons = {
  success: CheckCircle2,
  danger: AlertCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info
};

const styles = {
  success: 'bg-emerald-900/90 border-emerald-700 text-emerald-100',
  danger: 'bg-rose-900/90 border-rose-700 text-rose-100',
  error: 'bg-rose-900/90 border-rose-700 text-rose-100',
  warning: 'bg-amber-900/90 border-amber-700 text-amber-100',
  info: 'bg-slate-900/90 border-slate-700 text-slate-100'
};

export default function Toast() {
  const { notifications, removeNotification } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {notifications.map((notif) => {
        const Icon = icons[notif.type] || icons.info;
        const style = styles[notif.type] || styles.info;

        return (
          <div
            key={notif.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-xl transition-all duration-300 transform translate-y-0 opacity-100 ${style}`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              {notif.title && <p className="text-xs font-bold leading-tight mb-0.5">{notif.title}</p>}
              <p className="text-xs leading-relaxed opacity-90">{notif.message}</p>
            </div>
            <button
              onClick={() => removeNotification(notif.id)}
              type="button"
              className="p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
