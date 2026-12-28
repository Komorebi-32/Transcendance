import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Toast } from './Toast';
import { ToastContext } from './use-toast';
import './toast.css';

type ShownToast = { id: number; message: string };

/**
 * Lets every component below it show a toast with `useToast()`, one at a time.
 *
 * It sits above the router, so a toast stays on screen when the page changes.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ShownToast | null>(null);
  const lastId = useRef(0);

  const showToast = useCallback((message: string) => {
    lastId.current += 1;
    setToast({ id: lastId.current, message });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);

  return (
    <ToastContext value={showToast}>
      {children}
      {/* Always in the page, even empty: screen readers announce what changes inside it */}
      <div className="toast-area" role="status">
        {/* The key makes each toast a new one, with its own countdown, even for the same message */}
        {toast && <Toast key={toast.id} message={toast.message} onClose={closeToast} />}
      </div>
    </ToastContext>
  );
}
