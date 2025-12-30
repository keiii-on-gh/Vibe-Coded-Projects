import React, { useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertOctagon } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, 5000); // Auto dismiss after 5s

    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const getStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'bg-emerald-50/90 border-emerald-200 text-emerald-800 shadow-emerald-500/10';
      case 'error':
        return 'bg-red-50/90 border-red-200 text-red-800 shadow-red-500/10';
      case 'warning':
        return 'bg-amber-50/90 border-amber-200 text-amber-800 shadow-amber-500/10';
      default:
        return 'bg-blue-50/90 border-blue-200 text-blue-800 shadow-blue-500/10';
    }
  };

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'error': return <AlertOctagon className="w-5 h-5 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-xl transition-all duration-500 animate-slide-in-right min-w-[320px] max-w-md ${getStyles(toast.type)}`}>
      <div className="mt-0.5 shrink-0">
        {getIcon(toast.type)}
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-sm mb-1">{toast.title}</h4>
        <p className="text-sm opacity-90 leading-relaxed">{toast.message}</p>
      </div>
      <button 
        onClick={() => onClose(toast.id)} 
        className="text-current opacity-50 hover:opacity-100 transition-opacity p-1"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, removeToast }: { toasts: ToastMessage[], removeToast: (id: string) => void }) => {
  return (
    <div className="fixed top-24 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <Toast toast={t} onClose={removeToast} />
        </div>
      ))}
    </div>
  );
};