import React, { useEffect } from 'react';

export interface ToastMessage {
  id: string;
  agent: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  msg: string;
  time: string;
}

interface AIToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  onViewSecurityFeed: () => void;
}

export const AIToastContainer: React.FC<AIToastContainerProps> = ({
  toasts,
  onDismiss,
  onViewSecurityFeed,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-5 z-50 flex flex-col space-y-2.5 max-w-md w-full pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={onDismiss}
          onViewSecurityFeed={onViewSecurityFeed}
        />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{
  toast: ToastMessage;
  onDismiss: (id: string) => void;
  onViewSecurityFeed: () => void;
}> = ({ toast, onDismiss, onViewSecurityFeed }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 6000); // Auto-dismiss after 6 seconds

    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const getSeverityStyle = (severity: ToastMessage['severity']) => {
    switch (severity) {
      case 'critical':
        return {
          border: 'border-l-4 border-l-rose-600 border-rose-200',
          badgeBg: 'bg-rose-100 text-rose-800',
          icon: 'fa-triangle-exclamation text-rose-600',
          glow: 'shadow-rose-500/10',
        };
      case 'high':
        return {
          border: 'border-l-4 border-l-amber-500 border-amber-200',
          badgeBg: 'bg-amber-100 text-amber-800',
          icon: 'fa-shield-cat text-amber-600',
          glow: 'shadow-amber-500/10',
        };
      case 'medium':
        return {
          border: 'border-l-4 border-l-indigo-500 border-indigo-200',
          badgeBg: 'bg-indigo-100 text-indigo-800',
          icon: 'fa-microchip text-indigo-600',
          glow: 'shadow-indigo-500/10',
        };
      case 'low':
      default:
        return {
          border: 'border-l-4 border-l-emerald-500 border-emerald-200',
          badgeBg: 'bg-emerald-100 text-emerald-800',
          icon: 'fa-circle-check text-emerald-600',
          glow: 'shadow-emerald-500/10',
        };
    }
  };

  const style = getSeverityStyle(toast.severity);

  return (
    <div
      className={`pointer-events-auto bg-slate-900/95 text-white p-3.5 rounded-2xl shadow-xl backdrop-blur-md border ${style.border} ${style.glow} animate-slide-in transition-all duration-300 transform hover:scale-[1.01]`}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          onClick={() => {
            onViewSecurityFeed();
            onDismiss(toast.id);
          }}
          className="flex items-start space-x-3 cursor-pointer group flex-1"
        >
          <div className="p-2 bg-slate-800 rounded-xl text-sm flex-shrink-0 mt-0.5">
            <i className={`fa-solid ${style.icon}`}></i>
          </div>

          <div className="space-y-1 overflow-hidden">
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-xs text-slate-100 truncate group-hover:text-indigo-400 transition-colors">
                {toast.agent}
              </span>
              <span
                className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${style.badgeBg}`}
              >
                {toast.severity}
              </span>
              <span className="text-[10px] text-slate-400 font-mono ml-auto">
                {toast.time}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-snug line-clamp-2">
              {toast.msg}
            </p>

            <span className="text-[10px] text-indigo-400 font-semibold group-hover:underline inline-flex items-center space-x-1">
              <span>View in AI Security Feed</span>
              <i className="fa-solid fa-arrow-right text-[8px]"></i>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer text-xs"
          title="Dismiss notification"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>
  );
};
