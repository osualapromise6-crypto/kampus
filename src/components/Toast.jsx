import { useEffect } from 'react';
import { useApp, useActions } from '../store/AppStore';
import Icon from './Icon';

export default function Toast() {
  const { state } = useApp();
  const a = useActions();

  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => a.clearToast(), 2600);
    return () => clearTimeout(t);
  }, [state.toast, a]);

  if (!state.toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-lg left-1/2 z-modal -translate-x-1/2 animate-pop-in px-md"
    >
      <div className="flex items-center gap-xs rounded-pill bg-ink px-lg py-sm text-body-sm text-on-ink shadow-soft-lift">
        <Icon name="check" size={16} strokeWidth={2.4} className="text-primary" />
        {state.toast.msg}
      </div>
    </div>
  );
}
