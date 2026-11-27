import { useEffect } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFinance } from '@/src/context/FinanceContext';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';
import { formatRupiah } from '@/src/utils/format';

const SPARK_DOTS = [
  { x: -54, y: -34, size: 'w-2.5 h-2.5', color: 'bg-[#7cc4f5]', delay: 0.08 },
  { x: 56, y: -30, size: 'w-2 h-2', color: 'bg-[#a99bf0]', delay: 0.12 },
  { x: -62, y: 14, size: 'w-2 h-2', color: 'bg-[#6fcfa0]', delay: 0.15 },
  { x: 60, y: 18, size: 'w-2.5 h-2.5', color: 'bg-[#f5b971]', delay: 0.1 },
  { x: 0, y: -58, size: 'w-2 h-2', color: 'bg-[#6fcfa0]', delay: 0.14 },
];

export function SuccessPopupModal() {
  const { successPopup, dismissSuccessPopup } = useFinance();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!successPopup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        dismissSuccessPopup();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [successPopup, dismissSuccessPopup]);

  const toneStyles = (() => {
    switch (successPopup?.tone) {
      case 'expense':
        return {
          ringBg: 'bg-gradient-to-br from-[#f8a69f] to-[#f28b82]',
          ringGlow: 'shadow-[0_14px_28px_-6px_rgba(242,139,130,0.55)]',
          amountColor: 'text-[#a82e25]',
        };
      case 'savings':
        return {
          ringBg: 'bg-gradient-to-br from-[#bfb3f8] to-[#8f7ee8]',
          ringGlow: 'shadow-[0_14px_28px_-6px_rgba(143,126,232,0.55)]',
          amountColor: 'text-[#4c3ca0]',
        };
      case 'debt':
        return {
          ringBg: 'bg-gradient-to-br from-[#fad098] to-[#f5b971]',
          ringGlow: 'shadow-[0_14px_28px_-6px_rgba(245,185,113,0.55)]',
          amountColor: 'text-[#94520c]',
        };
      case 'sky':
        return {
          ringBg: 'bg-gradient-to-br from-[#8dd1fc] to-[#68a7f5]',
          ringGlow: 'shadow-[0_14px_28px_-6px_rgba(104,167,245,0.55)]',
          amountColor: 'text-[#1c6ca8]',
        };
      case 'income':
      default:
        return {
          ringBg: 'bg-gradient-to-br from-[#89e0b5] to-[#5ec492]',
          ringGlow: 'shadow-[0_14px_28px_-6px_rgba(94,196,146,0.55)]',
          amountColor: 'text-[#166b43]',
        };
    }
  })();

  return (
    <AnimatePresence>
      {successPopup && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-popup-title"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={dismissSuccessPopup}
            className="fixed inset-0 bg-[#1a2540]/35 backdrop-blur-xs"
          />

          <motion.div
            key={successPopup.id}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.84, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9, y: 14 }}
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 24,
            }}
            className="relative z-10 w-full max-w-sm clay-card p-6 sm:p-7 text-center overflow-hidden"
          >
            {/* Subtle top radial accent glow */}
            <div
              aria-hidden="true"
              className="absolute -top-16 left-1/2 -translate-x-1/2 w-56 h-32 rounded-full bg-[#8bc9fa]/30 blur-2xl pointer-events-none"
            />

            {/* Animated Check Badge + Lively Sparkle Burst */}
            <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
              {!reducedMotion &&
                SPARK_DOTS.map((dot, idx) => (
                  <motion.span
                    key={idx}
                    aria-hidden="true"
                    initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0.4, 1.25, 0.6],
                      x: dot.x,
                      y: dot.y,
                    }}
                    transition={{
                      duration: 0.7,
                      delay: dot.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`absolute rounded-full ${dot.size} ${dot.color}`}
                  />
                ))}

              <motion.div
                initial={reducedMotion ? false : { scale: 0.4, rotate: -18 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.05, type: 'spring', stiffness: 420, damping: 18 }}
                className={`relative w-20 h-20 rounded-full ${toneStyles.ringBg} ${toneStyles.ringGlow} flex items-center justify-center text-white ring-4 ring-white/90`}
              >
                <Check className="w-10 h-10 stroke-[3]" />
                <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-white text-[#5d7fe8] shadow-sm flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
              </motion.div>
            </div>

            <h3
              id="success-popup-title"
              className="text-2xl font-bold text-[#1a2540] mt-4 tracking-tight"
            >
              {successPopup.judul}
            </h3>
            <p className="text-xs text-[#536480] mt-1 leading-relaxed">
              {successPopup.subjudul}
            </p>

            {typeof successPopup.nominal === 'number' && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.25 }}
                className="mt-4 py-3 px-4 clay-inset"
              >
                <p className="text-[11px] font-medium text-[#536480]">Nominal Tercatat</p>
                <p
                  className={`text-2xl font-bold tabular-nums mt-0.5 ${toneStyles.amountColor}`}
                >
                  {formatRupiah(successPopup.nominal)}
                </p>
              </motion.div>
            )}

            {successPopup.details && successPopup.details.length > 0 && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.25 }}
                className="mt-4 space-y-2 text-left bg-white/65 rounded-[18px] p-3.5 border border-white/85"
              >
                {successPopup.details.map((row, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-[#697b96] shrink-0">{row.label}</span>
                    <span className="font-semibold text-[#1a2540] text-right truncate">
                      {row.value}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}

            <button
              type="button"
              onClick={dismissSuccessPopup}
              className="clay-btn-primary w-full min-h-[46px] mt-5 text-sm font-semibold cursor-pointer"
            >
              Selesai
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
