import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  Monitor,
  PiggyBank,
  Plus,
  ReceiptText,
  Settings,
  Smartphone,
} from 'lucide-react';
import { ProfileAvatar } from '@/src/components/ui/ProfileAvatar';
import { PWAInstallButton } from '@/src/components/ui/PWAInstallButton';
import { useFinance } from '@/src/context/FinanceContext';
import { PageId } from '@/src/types/finance';
import { formatRupiah } from '@/src/utils/format';

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenNewTransaction: () => void;
  onOpenProfile: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: PageId;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Beranda', icon: LayoutDashboard },
  { id: 'transaksi', label: 'Transaksi', mobileLabel: 'Riwayat', icon: ArrowLeftRight },
  {
    id: 'tabungan-dompet',
    label: 'Tabungan & Dompet',
    mobileLabel: 'Tabungan',
    icon: PiggyBank,
  },
  { id: 'utang-tagihan', label: 'Utang / Tagihan', mobileLabel: 'Tagihan', icon: ReceiptText },
  { id: 'laporan', label: 'Laporan', mobileLabel: 'Laporan', icon: BarChart3 },
  { id: 'pengaturan', label: 'Pengaturan', mobileLabel: 'Atur', icon: Settings },
];

export function AppShell({
  activePage,
  onNavigate,
  onOpenNewTransaction,
  onOpenProfile,
  children,
}: AppShellProps) {
  const { data, totalSaldoDompet } = useFinance();
  const [mobilePreviewMode, setMobilePreviewMode] = useState(false);

  // Floating Pill Dock Navigation tanpa icon dompet; tombol aktif biru gradasi, tidak diklik tetap putih
  const renderFloatingPillNav = (insidePreviewFrame: boolean) => (
    <nav
      aria-label="Navigasi bawah"
      className={
        insidePreviewFrame
          ? 'shrink-0 z-40 px-2.5 pb-3 pt-1'
          : 'lg:hidden fixed bottom-3 left-3 right-3 z-40 pb-safe'
      }
    >
      <div className="bg-white/95 backdrop-blur-xl rounded-full p-1.5 border border-white shadow-[0_14px_34px_-6px_rgba(78,107,168,0.32),0_4px_12px_-2px_rgba(78,107,168,0.14)]">
        <div className="grid grid-cols-6 items-center gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`min-h-[46px] py-1.5 px-0.5 rounded-full flex flex-col items-center justify-center gap-0.5 transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-br from-[#75c2f7] via-[#6c98f6] to-[#8f80f5] text-white shadow-[0_6px_14px_-3px_rgba(92,135,235,0.5)] font-semibold'
                    : 'bg-white text-[#536480] hover:bg-[#f2f6fe] hover:text-[#1a2540]'
                }`}
              >
                <Icon className="w-[17px] h-[17px] shrink-0" />
                <span className="text-[9.5px] leading-tight tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-1 h-1 rounded-full transition-opacity ${
                    isActive ? 'bg-white opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );

  // Mobile-First Interactive Phone Preview Mode (from Desktop)
  if (mobilePreviewMode) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-[#e7effb]">
        <div className="mb-3 flex items-center gap-3">
          <div className="clay-card px-4 py-2 flex items-center gap-3">
            <span className="text-xs font-semibold text-[#1a2540]">
              Pratinjau Tampilan HP (390px)
            </span>
            <button
              type="button"
              onClick={() => setMobilePreviewMode(false)}
              className="clay-btn-primary min-h-[36px] px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Kembali ke Desktop</span>
            </button>
          </div>
        </div>

        {/* Authentic 390px inner viewport (406px minus 16px bezel) */}
        <div className="relative w-[406px] max-w-[calc(100vw-2rem)] h-[790px] max-h-[86vh] rounded-[44px] bg-[#eef3fc] border-[8px] border-[#1f2c44] shadow-[0_28px_60px_-12px_rgba(26,37,64,0.35)] overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar px-3.5 pt-3.5 pb-24 @container">
            {children}
          </div>

          <button
            type="button"
            onClick={onOpenNewTransaction}
            aria-label="Tambah catatan baru"
            className="clay-fab absolute z-30 bottom-[92px] right-4 w-13 h-13 flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-6 h-6" strokeWidth={2.5} />
          </button>

          {renderFloatingPillNav(true)}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row text-[#1a2540]">
      {/* Desktop Left Sidebar — Fixed/Sticky */}
      <aside className="hidden lg:flex lg:w-[272px] lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen p-5">
        <div className="clay-card flex-1 flex flex-col p-5 justify-between">
          <div>
            {/* Brand */}
            <div className="flex items-center gap-3 px-2 pb-4 border-b border-[#e2ebf7]">
              <img
                src="/icon.svg"
                alt="Logo M-Money"
                className="w-11 h-11 rounded-[14px] shrink-0 shadow-[0_8px_18px_-4px_rgba(92,135,235,0.45)]"
              />
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight text-[#1a2540] leading-tight">
                  M-Money
                </h1>
                <p className="text-xs text-[#536480]">Catatan Keuangan</p>
              </div>
            </div>

            {/* Sidebar Nav: aktif biru gradasi, tidak aktif tetap putih */}
            <nav className="mt-4 space-y-1.5" aria-label="Navigasi utama">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-full flex items-center justify-between gap-3 text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-br from-[#75c2f7] via-[#6c98f6] to-[#8f80f5] text-white font-semibold shadow-[0_8px_18px_-4px_rgba(92,135,235,0.45)]'
                        : 'bg-white/90 text-[#536480] hover:bg-white hover:text-[#1a2540]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-white shrink-0"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Bottom: Install PWA + Mobile Preview + Profile + Quick Add */}
          <div className="space-y-2.5 pt-4 border-t border-[#e2ebf7]">
            <PWAInstallButton variant="compact" />

            <button
              type="button"
              onClick={() => setMobilePreviewMode(true)}
              className="w-full clay-btn-secondary min-h-[40px] px-3 text-xs font-semibold flex items-center justify-center gap-2 text-[#2b68d4] cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span>Lihat Tampilan HP</span>
            </button>

            <button
              type="button"
              onClick={onOpenProfile}
              className="w-full clay-inset px-3 py-2.5 flex items-center gap-3 text-left hover:bg-white/80 transition-colors cursor-pointer"
            >
              <ProfileAvatar
                profil={data.profil}
                sizeClass="w-10 h-10"
                textSizeClass="text-sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#1a2540] truncate">
                  {data.profil.nama}
                </p>
                <p className="text-[11px] text-[#536480] tabular-nums truncate">
                  {formatRupiah(totalSaldoDompet)}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenNewTransaction}
              className="clay-btn-primary w-full min-h-[46px] px-4 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              <span>Catat Transaksi</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 w-full max-w-[1180px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-3 pb-28 lg:py-8 @container">
          {children}
        </main>
      </div>

      {/* Floating Action Button (FAB) */}
      <button
        type="button"
        onClick={onOpenNewTransaction}
        aria-label="Tambah transaksi baru"
        className="clay-fab fixed z-30 bottom-[86px] right-4 lg:bottom-8 lg:right-8 h-13 sm:h-14 px-4 sm:px-5 flex items-center gap-2 font-semibold text-sm cursor-pointer"
      >
        <Plus className="w-5 h-5 shrink-0" strokeWidth={2.5} />
        <span className="hidden sm:inline whitespace-nowrap">Catat Transaksi</span>
      </button>

      {/* Mobile Floating Pill Bottom Navigation Bar */}
      {renderFloatingPillNav(false)}
    </div>
  );
}
