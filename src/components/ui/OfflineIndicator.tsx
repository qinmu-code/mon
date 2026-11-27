import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/src/hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[75] clay-card px-4 py-2 flex items-center gap-2 text-xs font-semibold text-[#94520c]"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Mode Offline · Catatan tetap tersimpan lokal</span>
    </div>
  );
}
