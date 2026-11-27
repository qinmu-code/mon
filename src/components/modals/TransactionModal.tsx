import React, { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Briefcase,
  Car,
  Clock,
  Gift,
  HeartPulse,
  Laptop,
  MoreHorizontal,
  Popcorn,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';
import { ClayModal } from '@/src/components/ui/ClayModal';
import { WalletIconGlyph, getWalletTheme } from '@/src/components/ui/WalletIcon';
import { useFinance } from '@/src/context/FinanceContext';
import { JenisTransaksi, Transaksi } from '@/src/types/finance';
import {
  formatInputRibuan,
  formatRupiah,
  getCurrentTimeHM,
  getTodayISO,
  parseNominalInput,
} from '@/src/utils/format';

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  editingTransaksi?: Transaksi | null;
}

const PRESET_TOPUP: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { label: 'Gaji', icon: Briefcase },
  { label: 'Freelance', icon: Laptop },
  { label: 'Bonus', icon: TrendingUp },
  { label: 'Hadiah', icon: Gift },
  { label: 'Usaha', icon: Wallet },
];

const PRESET_TRANSFER: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { label: 'Makan & Minum', icon: Utensils },
  { label: 'Bensin / Transport', icon: Car },
  { label: 'Belanja', icon: ShoppingBag },
  { label: 'Listrik / Tagihan', icon: Zap },
  { label: 'Hiburan', icon: Popcorn },
  { label: 'Kesehatan', icon: HeartPulse },
];

const QUICK_NOMINALS = [
  { label: '50 rb', value: 50000 },
  { label: '100 rb', value: 100000 },
  { label: '250 rb', value: 250000 },
  { label: '500 rb', value: 500000 },
  { label: '1 jt', value: 1000000 },
];

export function TransactionModal({
  open,
  onClose,
  editingTransaksi = null,
}: TransactionModalProps) {
  const { data, tambahTransaksi, editTransaksi } = useFinance();

  const [jenis, setJenis] = useState<JenisTransaksi>('pengeluaran');
  const [dompetId, setDompetId] = useState('');
  const [nominalText, setNominalText] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [customJudul, setCustomJudul] = useState('');
  const [catatan, setCatatan] = useState('');
  // Editable date & time ONLY when editing existing history
  const [tanggalEdit, setTanggalEdit] = useState(getTodayISO());
  const [waktuEdit, setWaktuEdit] = useState(getCurrentTimeHM());
  const [errorMsg, setErrorMsg] = useState('');

  const activePresets = jenis === 'pemasukan' ? PRESET_TOPUP : PRESET_TRANSFER;
  const isTopUp = jenis === 'pemasukan';

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');

    if (editingTransaksi) {
      setJenis(editingTransaksi.jenis);
      setDompetId(editingTransaksi.dompetId);
      setNominalText(editingTransaksi.nominal.toLocaleString('id-ID'));
      setCatatan(editingTransaksi.catatan);
      setTanggalEdit(editingTransaksi.tanggal);
      setWaktuEdit(editingTransaksi.waktu || getCurrentTimeHM());

      const presets =
        editingTransaksi.jenis === 'pemasukan' ? PRESET_TOPUP : PRESET_TRANSFER;
      const isPresetMatch = presets.some((p) => p.label === editingTransaksi.judul);
      if (isPresetMatch) {
        setSelectedPreset(editingTransaksi.judul);
        setCustomJudul('');
      } else {
        setSelectedPreset('Lainnya');
        setCustomJudul(editingTransaksi.judul === 'Lainnya' ? '' : editingTransaksi.judul);
      }
    } else {
      setJenis('pengeluaran');
      setDompetId(data.dompet[0]?.id || '');
      setNominalText('');
      setSelectedPreset(PRESET_TRANSFER[0].label);
      setCustomJudul('');
      setCatatan('');
    }
  }, [open, editingTransaksi, data.dompet]);

  const handleJenisChange = (newJenis: JenisTransaksi) => {
    setJenis(newJenis);
    const presets = newJenis === 'pemasukan' ? PRESET_TOPUP : PRESET_TRANSFER;
    setSelectedPreset(presets[0].label);
    setCustomJudul('');
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const nominal = parseNominalInput(nominalText);
    if (!Number.isFinite(nominal) || nominal <= 0) {
      setErrorMsg('Nominal tidak boleh kosong, 0, atau negatif.');
      return;
    }
    if (!dompetId) {
      setErrorMsg('Pilih dompet yang digunakan.');
      return;
    }

    const judulFinal =
      selectedPreset === 'Lainnya'
        ? customJudul.trim() || 'Lainnya'
        : selectedPreset || customJudul.trim() || 'Lainnya';

    if (editingTransaksi) {
      if (!tanggalEdit) {
        setErrorMsg('Tanggal wajib diisi.');
        return;
      }
      const ok = editTransaksi(editingTransaksi.id, {
        tanggal: tanggalEdit,
        waktu: waktuEdit || getCurrentTimeHM(),
        jenis,
        dompetId,
        nominal,
        judul: judulFinal,
        catatan: catatan.trim(),
      });
      if (ok) onClose();
    } else {
      const ok = tambahTransaksi({
        jenis,
        dompetId,
        nominal,
        judul: judulFinal,
        catatan: catatan.trim(),
      });
      if (ok) onClose();
    }
  };

  return (
    <ClayModal
      open={open}
      onClose={onClose}
      title={
        editingTransaksi
          ? 'Edit Catatan'
          : isTopUp
            ? 'Top Up Catatan'
            : 'Transfer Keluar'
      }
      subtitle={
        editingTransaksi
          ? 'Perbarui detail atau ubah tanggal transaksi'
          : isTopUp
            ? 'Catat pemasukan layaknya top up saldo dompet'
            : 'Catat pengeluaran layaknya transfer keluar dari dompet'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mode Switch: Transfer (Pengeluaran) / Top Up (Pemasukan) */}
        <div className="clay-inset p-1.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleJenisChange('pengeluaran')}
            className={`min-h-[44px] rounded-[14px] text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              jenis === 'pengeluaran'
                ? 'bg-white text-[#a82e25] shadow-sm'
                : 'text-[#536480] hover:text-[#1a2540]'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Transfer (Keluar)</span>
          </button>
          <button
            type="button"
            onClick={() => handleJenisChange('pemasukan')}
            className={`min-h-[44px] rounded-[14px] text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              jenis === 'pemasukan'
                ? 'bg-white text-[#166b43] shadow-sm'
                : 'text-[#536480] hover:text-[#1a2540]'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Top Up (Masuk)</span>
          </button>
        </div>

        {/* Nominal + Quick Top Up / Transfer Chips */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-[#536480]">
            {isTopUp ? 'Nominal Top Up' : 'Nominal Transfer'}
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#536480]">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={nominalText}
              onChange={(e) => setNominalText(formatInputRibuan(e.target.value))}
              placeholder="0"
              className="clay-input w-full min-h-[50px] pl-11 pr-4 text-xl font-bold text-[#1a2540] tabular-nums"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_NOMINALS.map((qn) => (
              <button
                key={qn.value}
                type="button"
                onClick={() => setNominalText(qn.value.toLocaleString('id-ID'))}
                className="min-h-[34px] px-3 rounded-xl bg-white/80 hover:bg-white text-xs font-semibold text-[#31435e] border border-[#dce7f7] shadow-2xs transition-colors cursor-pointer"
              >
                {qn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dompet Selector (Model Top Up Tujuan Dompet / Transfer Dari Dompet) */}
        <div>
          <label className="block text-xs font-semibold text-[#536480] mb-2">
            {isTopUp ? 'Masuk ke Dompet' : 'Transfer Dari Dompet'}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {data.dompet.map((d) => {
              const theme = getWalletTheme(d.warna);
              const selected = dompetId === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDompetId(d.id)}
                  className={`p-2.5 rounded-[16px] flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                    selected
                      ? 'bg-white ring-2 ring-[#6cb6ef] shadow-sm'
                      : 'bg-white/65 hover:bg-white border border-white/80'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl ${theme.wellBg} ${theme.wellText} flex items-center justify-center shrink-0`}
                  >
                    <WalletIconGlyph ikon={d.ikon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1a2540] truncate">{d.nama}</p>
                    <p className="text-[10px] text-[#536480] tabular-nums truncate">
                      {formatRupiah(d.saldo)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sumber / Tujuan — Card Pilihan Cepat + Card Lainnya */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-[#536480]">
              {isTopUp ? 'Sumber Top Up' : 'Tujuan Transfer'}
            </label>
            <span className="text-[11px] text-[#7c8da8]">Tinggal ketuk</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {activePresets.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedPreset === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSelectedPreset(item.label)}
                  className={`min-h-[44px] px-3 py-2 rounded-[16px] flex items-center gap-2 text-left text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? isTopUp
                        ? 'bg-[#e5f8ef] text-[#166b43] ring-2 ring-[#6fcfa0] shadow-xs'
                        : 'bg-[#fdecec] text-[#a82e25] ring-2 ring-[#f28b82] shadow-xs'
                      : 'bg-white/75 text-[#31435e] hover:bg-white border border-white/80'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedPreset('Lainnya')}
              className={`min-h-[44px] px-3 py-2 rounded-[16px] flex items-center gap-2 text-left text-xs font-semibold transition-all cursor-pointer ${
                selectedPreset === 'Lainnya'
                  ? 'bg-[#e6f3fd] text-[#1c6ca8] ring-2 ring-[#7cc4f5] shadow-xs'
                  : 'bg-white/75 text-[#31435e] hover:bg-white border border-white/80'
              }`}
            >
              <MoreHorizontal className="w-4 h-4 shrink-0" />
              <span className="truncate">Lainnya</span>
            </button>
          </div>

          {selectedPreset === 'Lainnya' && (
            <div className="mt-2.5">
              <input
                type="text"
                value={customJudul}
                onChange={(e) => setCustomJudul(e.target.value)}
                placeholder={
                  isTopUp
                    ? 'Tulis sumber lainnya (opsional)...'
                    : 'Tulis tujuan lainnya (opsional)...'
                }
                className="clay-input w-full min-h-[42px] px-4 text-sm text-[#1a2540] placeholder:text-[#889cb3]"
              />
            </div>
          )}
        </div>

        {/* Waktu Otomatis (baru) atau Edit Tanggal & Jam (saat edit riwayat) */}
        {editingTransaksi ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Ubah Tanggal
              </label>
              <input
                type="date"
                value={tanggalEdit}
                onChange={(e) => setTanggalEdit(e.target.value)}
                className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Ubah Jam
              </label>
              <input
                type="time"
                value={waktuEdit}
                onChange={(e) => setWaktuEdit(e.target.value)}
                className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
              />
            </div>
          </div>
        ) : (
          <div className="clay-inset px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#536480]">
            <Clock className="w-4 h-4 text-[#2b68d4] shrink-0" />
            <span>
              Tanggal & waktu tercatat otomatis saat disimpan (bisa diubah nanti di riwayat).
            </span>
          </div>
        )}

        {/* Catatan Opsional */}
        <div>
          <label className="block text-xs font-semibold text-[#536480] mb-1.5">
            Catatan (Opsional)
          </label>
          <input
            type="text"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Tambahkan catatan singkat jika perlu..."
            className="clay-input w-full min-h-[42px] px-4 text-sm text-[#1a2540] placeholder:text-[#889cb3]"
          />
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-[#a82e25] bg-[#fdecec] px-3.5 py-2.5 rounded-2xl">
            {errorMsg}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="clay-btn-primary min-h-[44px] px-6 text-sm font-semibold cursor-pointer"
          >
            {editingTransaksi
              ? 'Simpan Perubahan'
              : isTopUp
                ? 'Catat Top Up'
                : 'Catat Transfer'}
          </button>
        </div>
      </form>
    </ClayModal>
  );
}
