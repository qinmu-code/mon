import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';

export function SplashScreen() {
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => {
      setVisible(false);
    }, 520);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#eff5fc]"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <img
              src="/icon.svg"
              alt="Logo M-Money"
              className="w-20 h-20 rounded-[24px] shadow-[0_14px_30px_-8px_rgba(92,135,235,0.45)]"
            />
            <div className="text-center">
              <p className="text-2xl font-bold tracking-tight text-[#1a2b42]">M-Money</p>
              <p className="text-xs font-medium text-[#5d738d] mt-1">
                Catatan Keuangan Pribadi
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
