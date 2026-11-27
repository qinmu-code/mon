import { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { ClayModal } from '@/src/components/ui/ClayModal';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="clay-inset px-4 py-3 text-xs font-semibold text-[#166b43]">
          Aplikasi M-Money sudah terpasang di perangkat Anda.
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'card' ? (
        <button
          type="button"
          onClick={handleClick}
          className="clay-btn-primary min-h-[44px] px-5 text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Pasang di HP Android</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="w-full clay-btn-secondary min-h-[40px] px-3 text-xs font-semibold flex items-center justify-center gap-2 text-[#2b68d4] cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          <span>Pasang Aplikasi</span>
        </button>
      )}

      <ClayModal
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title={isIOS ? 'Pasang di iPhone / iPad' : 'Pasang Aplikasi di Android'}
        subtitle="Gunakan M-Money langsung dari layar utama seperti aplikasi bawaan"
      >
        <div className="space-y-4">
          {isIOS ? (
            <div className="clay-inset p-4 space-y-2 text-sm text-[#1a2540]">
              <p>1. Buka halaman ini di <strong>Safari</strong>.</p>
              <p>
                2. Ketuk tombol <strong>Bagikan (Share)</strong> di bagian bawah layar.
              </p>
              <p>
                3. Gulir ke bawah dan pilih <strong>Tambahkan ke Layar Utama</strong>.
              </p>
            </div>
          ) : (
            <div className="clay-inset p-4 space-y-2 text-sm text-[#1a2540]">
              <p>
                1. Buka aplikasi ini menggunakan <strong>Google Chrome</strong> di HP Android.
              </p>
              <p>
                2. Ketuk ikon <strong>titik tiga (⋮)</strong> di pojok kanan atas browser.
              </p>
              <p>
                3. Pilih <strong>Tambahkan ke layar utama</strong> atau{' '}
                <strong>Instal aplikasi</strong>.
              </p>
            </div>
          )}

          <p className="text-xs text-[#536480] leading-relaxed">
            Setelah terpasang, M-Money dapat dibuka layar penuh tanpa bilah browser dan tetap bisa dipakai mencatat meski sedang offline.
          </p>

          <button
            type="button"
            onClick={() => setShowGuide(false)}
            className="clay-btn-primary w-full min-h-[44px] text-sm font-semibold cursor-pointer"
          >
            Mengerti
          </button>
        </div>
      </ClayModal>
    </>
  );
}
