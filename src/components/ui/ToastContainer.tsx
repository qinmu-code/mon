import { AlertCircle, CheckCircle2, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFinance } from '@/src/context/FinanceContext';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';

export function ToastContainer() {
  const { toasts, dismissToast } = useFinance();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-[68] flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.tipe === 'error';
          const isInfo = toast.tipe === 'info';

          const iconWrapClass = isError
            ? 'bg-[#fdecec] text-[#b3322a]'
            : isInfo
              ? 'bg-[#fdecec] text-[#a82e25]'
              : 'bg-[#e7f8f0] text-[#18794e]';

          return (
            <motion.div
              key={toast.id}
              initial={reducedMotion ? false : { opacity: 0, y: -18, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, x: 40, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 400, damping: 24 }}
              className="pointer-events-auto clay-card px-4 py-3 flex items-center gap-3"
            >
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${iconWrapClass}`}
              >
                {isError ? (
                  <AlertCircle className="w-5 h-5" />
                ) : isInfo ? (
                  <Trash2 className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <p className="text-sm font-medium text-[#1a2540] flex-1 leading-snug">
                {toast.pesan}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Tutup notifikasi"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[#6c829b] hover:text-[#1a2540] hover:bg-[#eaf2fb] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
