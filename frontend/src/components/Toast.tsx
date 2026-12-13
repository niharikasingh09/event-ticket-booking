import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

type ToastTone = 'success' | 'error';
interface ToastState {
  message: string;
  tone: ToastTone;
}

const ToastContext = createContext<(message: string, tone?: ToastTone) => void>(() => undefined);

export const useToast = () => useContext(ToastContext);

/** Shows one short confirmation message at a time, announced to screen readers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number>(undefined);

  const show = useCallback((message: string, tone: ToastTone = 'success') => {
    window.clearTimeout(timer.current);
    setToast({ message, tone });
    timer.current = window.setTimeout(() => setToast(null), 4500);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
        {toast && (
          <p className={`pop-in pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.tone === 'success' ? 'bg-ink' : 'bg-rose'}`}>
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}
