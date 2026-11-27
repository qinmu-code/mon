import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  ReceiptText,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ClayModal } from '@/src/components/ui/ClayModal';
import { CountUpNumber } from '@/src/components/ui/CountUpNumber';
import { useFinance } from '@/src/context/FinanceContext';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';
import {
  JenisUtangTagihan,
  StatusUtangTagihan,
  UtangTagihan,
} from '@/src/types/finance';
import {
  formatInputRibuan,
  formatRupiah,
  formatTanggal,
  getTodayISO,
  parseNominalInput,
} from '@/src/utils/format';

type FilterTab = 'semua' | 'belum_lunas' | 'jatuh_tempo' | 'lunas';

export function DebtsBillsPage() {
  const {
    data,
    highlightedId,
    tambahUtangTagihan,
    editUtangTagihan,
    hapusUtangTagihan,
    toggleLunasUtangTagihan,
  } = useFinance();
  const reducedMotion = usePrefersReducedMotion();

  const [tab, setTab] = useState<FilterTab>('semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<UtangTagihan | null>(null);

  // Form states
  const [nama, setNama] = useState('');
  const [jenis, setJenis] = useState<JenisUtangTagihan>('tagihan');
  const [nominalText, setNominalText] = useState('');
  const [jatuhTempo, setJatuhTempo] = useState(getTodayISO());
  const [status, setStatus] = useState<StatusUtangTagihan>('belum_lunas');
  const [catatan, setCatatan] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const today = getTodayISO();

  const summary = useMemo(() => {
    const belumLunas = data.utangTagihan.filter((u) => u.status === 'belum_lunas');
    const totalKewajiban = belumLunas
      .filter((u) => u.jenis === 'utang' || u.jenis === 'tagihan')
      .reduce((sum, u) => sum + u.nominal, 0);
    const totalPiutang = belumLunas
      .filter((u) => u.jenis === 'piutang')
      .reduce((sum, u) => sum + u.nominal, 0);
    const lewatJatuhTempoCount = belumLunas.filter((u) => u.jatuhTempo < today).length;

    return { totalKewajiban, totalPiutang, lewatJatuhTempoCount };
  }, [data.utangTagihan, today]);

  const filteredList = useMemo(() => {
    return [...data.utangTagihan]
      .filter((item) => {
        const isOverdue = item.status === 'belum_lunas' && item.jatuhTempo < today;
        if (tab === 'belum_lunas') return item.status === 'belum_lunas';
        if (tab === 'jatuh_tempo') return isOverdue;
        if (tab === 'lunas') return item.status === 'lunas';
        return true;
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'belum_lunas' ? -1 : 1;
        return a.jatuhTempo > b.jatuhTempo ? 1 : -1;
      });
  }, [data.utangTagihan, tab, today]);

  const openAdd = () => {
    setEditingItem(null);
    setNama('');
    setJenis('tagihan');
    setNominalText('');
    setJatuhTempo(getTodayISO());
    setStatus('belum_lunas');
    setCatatan('');
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEdit = (item: UtangTagihan) => {
    setEditingItem(item);
    setNama(item.nama);
    setJenis(item.jenis);
    setNominalText(item.nominal.toLocaleString('id-ID'));
    setJatuhTempo(item.jatuhTempo);
    setStatus(item.status);
    setCatatan(item.catatan);
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!nama.trim()) {
      setErrorMsg('Nama utang/piutang/tagihan wajib diisi.');
      return;
    }
    const nominal = parseNominalInput(nominalText);
    if (!Number.isFinite(nominal) || nominal <= 0) {
      setErrorMsg('Nominal harus lebih dari 0.');
      return;
    }
    if (!jatuhTempo) {
      setErrorMsg('Tanggal jatuh tempo wajib diisi.');
      return;
    }

    const payload = {
      nama,
      jenis,
      nominal,
      jatuhTempo,
      status,
      catatan,
    };

    const ok = editingItem
      ? editUtangTagihan(editingItem.id, payload)
      : tambahUtangTagihan(payload);
    if (ok) setModalOpen(false);
  };

  const labelJenis = (j: JenisUtangTagihan) => {
    if (j === 'utang') return 'Utang Saya';
    if (j === 'piutang') return 'Piutang';
    return 'Tagihan';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col @xl:flex-row @xl:items-center @xl:justify-between gap-3">
        <div>
          <h2 className="text-2xl @xl:text-3xl font-bold tracking-tight text-[#1a2540]">
            Utang & Tagihan
          </h2>
          <p className="text-xs @xl:text-sm text-[#536480] mt-0.5">
            Catat kewajiban, cicilan, tagihan rutin, dan piutang secara manual
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="clay-btn-primary min-h-[44px] px-5 text-sm font-semibold inline-flex items-center gap-2 self-start @xl:self-auto cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Catatan</span>
        </button>
      </div>

      {/* Ringkasan 3 Kartu: 2 kolom berdampingan di HP agar ringkas */}
      <div className="grid grid-cols-2 @xl:grid-cols-3 gap-2.5 @xl:gap-4">
        <div className="clay-card p-3.5 @xl:p-5">
          <p className="text-[11px] @xl:text-xs font-semibold text-[#536480]">
            Belum Lunas
          </p>
          <p className="text-base @xl:text-2xl font-bold text-[#94520c] mt-1 @xl:mt-2 tabular-nums">
            <CountUpNumber value={summary.totalKewajiban} />
          </p>
        </div>
        <div className="clay-card p-3.5 @xl:p-5">
          <p className="text-[11px] @xl:text-xs font-semibold text-[#536480]">
            Piutang
          </p>
          <p className="text-base @xl:text-2xl font-bold text-[#166b43] mt-1 @xl:mt-2 tabular-nums">
            <CountUpNumber value={summary.totalPiutang} />
          </p>
        </div>
        <div className="clay-card p-3.5 @xl:p-5 col-span-2 @xl:col-span-1 flex items-center justify-between @xl:block">
          <p className="text-xs font-semibold text-[#536480]">Lewat Jatuh Tempo</p>
          <p
            className={`text-base @xl:text-2xl font-bold tabular-nums @xl:mt-2 ${
              summary.lewatJatuhTempoCount > 0 ? 'text-[#a82e25]' : 'text-[#1a2540]'
            }`}
          >
            {summary.lewatJatuhTempoCount} Catatan
          </p>
        </div>
      </div>

      {/* Filter Tabs: 1 baris rapi dapat digulir di HP */}
      <div className="clay-inset p-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full @xl:w-fit">
        {(
          [
            { id: 'semua', label: 'Semua' },
            { id: 'belum_lunas', label: 'Belum Lunas' },
            { id: 'jatuh_tempo', label: 'Lewat Jatuh Tempo' },
            { id: 'lunas', label: 'Lunas' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[38px] px-3.5 @xl:px-4 rounded-[14px] text-xs @xl:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-white text-[#1a2540] shadow-sm'
                : 'text-[#536480] hover:text-[#1a2540]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* List with AnimatePresence Delete & Edit Highlight */}
      <div className="clay-card p-3.5 @xl:p-6">
        {filteredList.length === 0 ? (
          <div className="clay-inset px-5 py-10 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-white/80 text-[#94520c] flex items-center justify-center mb-3 shadow-xs">
              <ReceiptText className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-[#1a2540]">
              Tidak ada catatan pada kategori ini
            </p>
            <p className="text-xs text-[#536480] mt-1">
              Tambahkan catatan utang, piutang, atau tagihan baru dengan tombol di atas.
            </p>
          </div>
        ) : (
          <ul className="space-y-3.5">
            <AnimatePresence initial={false}>
              {filteredList.map((item) => {
                const isLunas = item.status === 'lunas';
                const isOverdue = !isLunas && item.jatuhTempo < today;
                const isHighlighted = highlightedId === item.id;

                return (
                  <motion.li
                    key={item.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reducedMotion
                        ? undefined
                        : { opacity: 0, x: -32, scale: 0.94 }
                    }
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className={`clay-inset p-4 @xl:p-5 flex flex-col @3xl:flex-row @3xl:items-center justify-between gap-3 @xl:gap-4 transition-shadow ${
                      isLunas ? 'opacity-80' : ''
                    } ${isHighlighted ? 'ring-2 ring-[#7cc4f5]' : ''}`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                          isLunas
                            ? 'bg-[#e5f8ef] text-[#166b43]'
                            : isOverdue
                              ? 'bg-[#fdecec] text-[#a82e25]'
                              : 'bg-[#fef3e4] text-[#94520c]'
                        }`}
                      >
                        {isLunas ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : isOverdue ? (
                          <AlertTriangle className="w-5 h-5" />
                        ) : (
                          <Clock className="w-5 h-5" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`text-base font-bold text-[#1a2540] ${
                            isLunas ? 'line-through text-[#536480]' : ''
                          }`}
                        >
                          {item.nama}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-0.5">
                          <span className="font-medium text-[#536480]">
                            {labelJenis(item.jenis)}
                          </span>
                          <span aria-hidden="true" className="text-[#8ba0b8]">
                            ·
                          </span>
                          <span
                            className={`font-semibold ${
                              isLunas
                                ? 'text-[#166b43]'
                                : isOverdue
                                  ? 'text-[#a82e25]'
                                  : 'text-[#94520c]'
                            }`}
                          >
                            {isLunas
                              ? 'Lunas'
                              : isOverdue
                                ? `Lewat jatuh tempo (${formatTanggal(item.jatuhTempo)})`
                                : `Jatuh tempo ${formatTanggal(item.jatuhTempo)}`}
                          </span>
                        </div>
                        {item.catatan && (
                          <p className="text-xs text-[#647a93] mt-1">{item.catatan}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between @3xl:justify-end gap-3 pt-1 @3xl:pt-0 border-t border-[#e1ebf7]/70 @3xl:border-t-0 shrink-0">
                      <p className="text-base @xl:text-lg font-bold text-[#1a2540] tabular-nums">
                        {formatRupiah(item.nominal)}
                      </p>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleLunasUtangTagihan(item.id)}
                          className={`clay-btn-secondary min-h-[40px] px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                            isLunas ? 'text-[#536480]' : 'text-[#166b43]'
                          }`}
                        >
                          {isLunas ? (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Buka Lagi</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Tandai Lunas</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.nama}`}
                          className="min-w-[40px] min-h-[40px] rounded-xl text-[#4e637c] hover:text-[#1c6ca8] hover:bg-white/80 flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => hapusUtangTagihan(item.id)}
                          aria-label={`Hapus ${item.nama}`}
                          className="min-w-[40px] min-h-[40px] rounded-xl text-[#4e637c] hover:text-[#a82e25] hover:bg-[#fdecec] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Modal Tambah / Edit */}
      <ClayModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Catatan Utang / Tagihan' : 'Tambah Utang / Tagihan'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Nama (Siapa / Apa)
            </label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Tagihan Listrik, Utang ke Andi"
              className="clay-input w-full min-h-[44px] px-4 text-sm text-[#1a2540]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Jenis
              </label>
              <select
                value={jenis}
                onChange={(e) => setJenis(e.target.value as JenisUtangTagihan)}
                className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
              >
                <option value="tagihan">Tagihan</option>
                <option value="utang">Utang Saya</option>
                <option value="piutang">Piutang</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusUtangTagihan)}
                className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
              >
                <option value="belum_lunas">Belum Lunas</option>
                <option value="lunas">Lunas</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Nominal (Rp)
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
                  className="clay-input w-full min-h-[46px] pl-11 pr-4 text-base font-bold text-[#1a2540] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Tanggal Jatuh Tempo
              </label>
              <input
                type="date"
                value={jatuhTempo}
                onChange={(e) => setJatuhTempo(e.target.value)}
                className="clay-input w-full min-h-[46px] px-4 text-sm text-[#1a2540]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Catatan (Opsional)
            </label>
            <textarea
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Keterangan tambahan..."
              className="clay-input w-full p-3.5 text-sm text-[#1a2540] resize-none"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-[#a82e25] bg-[#fdecec] px-3.5 py-2.5 rounded-2xl">
              {errorMsg}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="clay-btn-primary min-h-[44px] px-6 text-sm font-semibold cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>
      </ClayModal>
    </div>
  );
}
