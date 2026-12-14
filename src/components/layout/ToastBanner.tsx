import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastNotice } from '../../hooks/useSkillSwapStore';

interface ToastBannerProps {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const toneStyles =
          toast.tone === 'error'
            ? 'border-rose-500 bg-white/95 dark:bg-[#140A0E]/95 text-rose-950 dark:text-rose-100 shadow-comic-crimson'
            : toast.tone === 'success'
            ? 'border-emerald-500 bg-white/95 dark:bg-[#09140E]/95 text-emerald-950 dark:text-emerald-100 shadow-comic-dark'
            : 'border-cyan-500 bg-white/95 dark:bg-[#0B1119]/95 text-slate-900 dark:text-cyan-100 shadow-comic-light';

        const Icon =
          toast.tone === 'error'
            ? AlertTriangle
            : toast.tone === 'success'
            ? CheckCircle2
            : Info;

        const iconColor =
          toast.tone === 'error'
            ? 'text-rose-500'
            : toast.tone === 'success'
            ? 'text-emerald-500'
            : 'text-cyan-500';

        return (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto comic-panel flex items-start gap-3 p-3.5 backdrop-blur-md transition-all ${toneStyles}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-mono font-bold tracking-wider uppercase">
                {toast.title}
              </p>
              <p className="text-xs mt-0.5 opacity-90 leading-relaxed">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="p-1 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
