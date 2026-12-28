import { createContext, useContext } from 'react';

/** Shows a message, already translated. It replaces the one on screen, if any. */
export type ShowToast = (message: string) => void;

export const ToastContext = createContext<ShowToast | null>(null);

/**
 * Gives the function that shows a toast: `const showToast = useToast();`, then
 * `showToast(t('…'))` once the action succeeded.
 *
 * @throws Error when no `ToastProvider` is above the component. The app has one, in `main.tsx`.
 */
export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error('useToast needs a <ToastProvider> above the component');
  return showToast;
}
