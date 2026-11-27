import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Download,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { ClayModal } from '@/src/components/ui/ClayModal';
import { ProfileAvatar } from '@/src/components/ui/ProfileAvatar';
import { PWAInstallButton } from '@/src/components/ui/PWAInstallButton';
import { useFinance } from '@/src/context/FinanceContext';

interface SettingsPageProps {
  onOpenProfile: () => void;
}

export function SettingsPage({ onOpenProfile }: SettingsPageProps) {
  const { data, eksporBackupData, imporRestoreData, resetSemuaData, showToast } =
    useFinance();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [restoreError, setRestoreError] = useState('');
  const [pendingRestoreText, setPendingRestoreText] = useState<string | null>(null);
  const [pendingFileName, setPendingFileName] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRestoreError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content) {
        setRestoreError('File kosong atau gagal dibaca.');
        return;
      }
      setPendingFileName(file.name);
      setPendingRestoreText(content);
    };
    reader.onerror = () => {
      setRestoreError('Terjadi kesalahan saat membaca file cadangan.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmRestore = () => {
    if (!pendingRestoreText) return;
    const res = imporRestoreData(pendingRestoreText);
    if (!res.ok) {
      setRestoreError(res.error || 'Gagal memulihkan data.');
      showToast(res.error || 'Gagal memulihkan data.', 'error');
    }
    setPendingRestoreText(null);
    setPendingFileName('');
  };

  const handleConfirmReset = () => {
    resetSemuaData();
    setConfirmResetOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl @xl:text-3xl font-bold tracking-tight text-[#1a2540]">
          Pengaturan
        </h2>
        <p className="text-xs @xl:text-sm text-[#536480] mt-0.5">
          Ubah foto profil, pasang sebagai aplikasi Android, serta kelola cadangan data Anda
        </p>
      </div>

      {/* Profil & Foto */}
      <section className="clay-card p-4 @xl:p-6 flex flex-col @xl:flex-row @xl:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProfileAvatar
            profil={data.profil}
            sizeClass="w-14 h-14"
            textSizeClass="text-xl"
          />
          <div>
            <h3 className="text-base font-semibold text-[#1a2540]">
              Profil & Foto ({data.profil.nama})
            </h3>
            <p className="text-xs text-[#536480] mt-0.5">
              Unggah foto profil pribadi atau sesuaikan nama panggilan di beranda.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenProfile}
          className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Camera className="w-4 h-4 text-[#1c6ca8]" />
          <span>Ubah Profil</span>
        </button>
      </section>

      {/* Pasang Sebagai Aplikasi Android */}
      <section className="clay-card p-4 @xl:p-6 flex flex-col @xl:flex-row @xl:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <img
            src="/icon.svg"
            alt="Logo Aplikasi M-Money"
            className="w-14 h-14 rounded-2xl shadow-[0_10px_22px_-6px_rgba(92,135,235,0.45)] shrink-0"
          />
          <div>
            <h3 className="text-base font-semibold text-[#1a2540]">
              Aplikasi Android & Layar Utama
            </h3>
            <p className="text-xs text-[#536480] mt-0.5 max-w-xl">
              Ikon di samping akan muncul di layar utama HP Anda. Pasang M-Money agar berjalan layar penuh layaknya aplikasi mandiri dan tetap bisa dipakai secara offline.
            </p>
          </div>
        </div>
        <PWAInstallButton variant="card" />
      </section>

      {/* Backup & Restore */}
      <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-4 @xl:gap-5">
        {/* Backup */}
        <section className="clay-card p-4 @xl:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="w-11 h-11 clay-icon-well bg-[#e5f8ef] text-[#166b43] flex items-center justify-center">
              <Download className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#1a2540] pt-1">
              Backup
            </h3>
            <p className="text-xs text-[#536480] leading-relaxed">
              Unduh seluruh catatan transaksi, dompet, profil, target tabungan, dan utang/tagihan ke dalam file cadangan bernama backup data catatan m-money.
            </p>
          </div>

          <button
            type="button"
            onClick={eksporBackupData}
            className="clay-btn-primary min-h-[44px] px-5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Backup</span>
          </button>
        </section>

        {/* Restore */}
        <section className="clay-card p-4 @xl:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="w-11 h-11 clay-icon-well bg-[#f0edfd] text-[#4c3ca0] flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#1a2540] pt-1">
              Restore
            </h3>
            <p className="text-xs text-[#536480] leading-relaxed">
              Pulihkan seluruh catatan dari file backup data catatan m-money yang sudah pernah Anda simpan sebelumnya.
            </p>
            {restoreError && (
              <p className="text-xs font-semibold text-[#a82e25] bg-[#fdecec] px-3.5 py-2.5 rounded-2xl">
                {restoreError}
              </p>
            )}
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="clay-btn-secondary w-full min-h-[44px] px-5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#4c3ca0]" />
              <span>Restore</span>
            </button>
          </div>
        </section>
      </div>

      {/* Penyimpanan Lokal Browser -> Reset dan mulai dari awal */}
      <section className="clay-card p-4 @xl:p-6 flex flex-col @xl:flex-row @xl:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 clay-icon-well bg-[#fef3e4] text-[#94520c] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1a2540]">
              Penyimpanan Lokal Browser
            </h3>
            <p className="text-xs text-[#536480] mt-0.5 max-w-xl">
              Reset dan mulai dari awal.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="clay-btn-secondary min-h-[44px] px-4 text-xs font-semibold text-[#a82e25] inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </section>

      {/* Konfirmasi Restore */}
      <ClayModal
        open={Boolean(pendingRestoreText)}
        onClose={() => setPendingRestoreText(null)}
        title="Konfirmasi Pulihkan Data"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#536480] leading-relaxed">
            Anda akan memulihkan data dari file{' '}
            <strong className="text-[#1a2540]">{pendingFileName}</strong>. Seluruh data
            saat ini akan digantikan oleh isi file cadangan tersebut.
          </p>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setPendingRestoreText(null)}
              className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={confirmRestore}
              className="clay-btn-primary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
            >
              Ya, Pulihkan Data
            </button>
          </div>
        </div>
      </ClayModal>

      {/* Konfirmasi Reset */}
      <ClayModal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Yakin akan dihapus semua? Mulai dari awal?"
      >
        <div className="space-y-4">
          <div className="clay-inset p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#a82e25] shrink-0 mt-0.5" />
            <p className="text-xs text-[#536480] leading-relaxed">
              Semua catatan transaksi, tabungan, profil, dan utang/tagihan akan dihapus dan dimulai dari awal dengan dompet bawaan. Pastikan Anda sudah melakukan Backup terlebih dahulu.
            </p>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(false)}
              className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="min-h-[44px] px-5 rounded-[18px] bg-[#f28b82] text-[#5f140f] font-semibold text-sm shadow-sm cursor-pointer"
            >
              Ya, Hapus & Mulai Awal
            </button>
          </div>
        </div>
      </ClayModal>
    </div>
  );
}
