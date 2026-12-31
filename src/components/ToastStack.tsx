import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useGame } from '../lib/GameContext';

export function ToastStack() {
  const { toasts, dismissToast } = useGame();

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2.5 lg:bottom-6"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const borderColor =
            toast.tone === 'danger'
              ? 'border-[#C94C4C]/55'
              : toast.tone === 'success'
                ? 'border-[#4CAF83]/55'
                : toast.tone === 'gold'
                  ? 'border-[#C9A45C]/55'
                  : 'border-white/15';
          const titleColor =
            toast.tone === 'danger'
              ? 'text-[#E37A7A]'
              : toast.tone === 'success'
                ? 'text-[#4CAF83]'
                : toast.tone === 'gold'
                  ? 'text-[#C9A45C]'
                  : 'text-[#F5F5F5]';
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto flex items-start justify-between gap-3 rounded-lg border bg-[#151922]/95 p-4 shadow-xl backdrop-blur-md ${borderColor}`}
            >
              <div>
                <p className={`text-sm font-semibold ${titleColor}`}>{toast.title}</p>
                {toast.detail && (
                  <p className="mt-0.5 text-xs leading-relaxed text-[#A1A8B3]">{toast.detail}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#A1A8B3] hover:text-[#F5F5F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
