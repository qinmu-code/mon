import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronRight,
  Clock,
  Pencil,
  PiggyBank,
  Plus,
  Target,
  Trash2,
  Wallet,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ClayModal } from '@/src/components/ui/ClayModal';
import { CountUpNumber } from '@/src/components/ui/CountUpNumber';
import { WalletIconGlyph, getWalletTheme } from '@/src/components/ui/WalletIcon';
import { useFinance } from '@/src/context/FinanceContext';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';
import { Dompet, JenisRiwayatTabungan, RiwayatTabungan } from '@/src/types/finance';
import {
  formatInputRibuan,
  formatRupiah,
  formatTanggalWaktu,
  getCurrentTimeHM,
  getTodayISO,
  parseNominalInput,
} from '@/src/utils/format';

export function SavingsWalletsPage() {
  const {
    data,
    highlightedId,
    totalSaldoDompet,
    totalTabunganTerkumpul,
    ubahTargetTabungan,
    tambahRiwayatTabungan,
    editRiwayatTabungan,
    hapusRiwayatTabungan,
    tambahDompet,
    editDompet,
    hapusDompet,
    transferAntarDompet,
  } = useFinance();
  const reducedMotion = usePrefersReducedMotion();

  // Target Modal
  const [targetModalOpen, setTargetModalOpen] = useState(false);
  const [targetNamaInput, setTargetNamaInput] = useState('');
  const [targetNominalText, setTargetNominalText] = useState('');

  // Savings History Detail Modal (klik item riwayat untuk lihat detail)
  const [detailRiwayat, setDetailRiwayat] = useState<RiwayatTabungan | null>(null);

  // Savings History Add/Edit Modal
  const [riwayatModalOpen, setRiwayatModalOpen] = useState(false);
  const [editingRiwayat, setEditingRiwayat] = useState<RiwayatTabungan | null>(null);
  const [riwayatJenis, setRiwayatJenis] = useState<JenisRiwayatTabungan>('setor');
  const [riwayatTanggal, setRiwayatTanggal] = useState(getTodayISO());
  const [riwayatWaktu, setRiwayatWaktu] = useState(getCurrentTimeHM());
  const [riwayatNominalText, setRiwayatNominalText] = useState('');
  const [riwayatCatatan, setRiwayatCatatan] = useState('');
  const [riwayatError, setRiwayatError] = useState('');

  // Wallet Modal
  const [dompetModalOpen, setDompetModalOpen] = useState(false);
  const [editingDompet, setEditingDompet] = useState<Dompet | null>(null);
  const [dompetNama, setDompetNama] = useState('');
  const [dompetSaldoText, setDompetSaldoText] = useState('');
  const [dompetWarna, setDompetWarna] = useState<Dompet['warna']>('sky');
  const [dompetIkon, setDompetIkon] = useState<Dompet['ikon']>('wallet');
  const [dompetError, setDompetError] = useState('');

  // Transfer Modal
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [tfDari, setTfDari] = useState('');
  const [tfKe, setTfKe] = useState('');
  const [tfNominalText, setTfNominalText] = useState('');
  const [tfCatatan, setTfCatatan] = useState('');
  const [tfError, setTfError] = useState('');

  const targetNominal = data.tabungan.targetNominal;
  const persentase =
    targetNominal > 0
      ? Math.min(100, Math.round((totalTabunganTerkumpul / targetNominal) * 100))
      : 0;
  const sisaDibutuhkan = Math.max(0, targetNominal - totalTabunganTerkumpul);

  const sortedRiwayatTabungan = [...data.tabungan.riwayat].sort((a, b) => {
    const keyA = `${a.tanggal} ${a.waktu || '00:00'} ${a.createdAt}`;
    const keyB = `${b.tanggal} ${b.waktu || '00:00'} ${b.createdAt}`;
    return keyB.localeCompare(keyA);
  });

  // Open Target Modal
  const openTargetModal = () => {
    setTargetNamaInput(data.tabungan.namaTarget || 'Tabungan');
    setTargetNominalText(
      targetNominal > 0 ? targetNominal.toLocaleString('id-ID') : ''
    );
    setTargetModalOpen(true);
  };

  const handleSimpanTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = targetNominalText.trim() ? parseNominalInput(targetNominalText) : 0;
    if (!Number.isFinite(val) || val < 0) return;
    ubahTargetTabungan(targetNamaInput, val);
    setTargetModalOpen(false);
  };

  // Open Savings History Modal
  const openAddRiwayat = (jenisDefault: JenisRiwayatTabungan) => {
    setEditingRiwayat(null);
    setRiwayatJenis(jenisDefault);
    setRiwayatNominalText('');
    setRiwayatCatatan('');
    setRiwayatError('');
    setRiwayatModalOpen(true);
  };

  const openEditRiwayat = (r: RiwayatTabungan) => {
    setDetailRiwayat(null);
    setEditingRiwayat(r);
    setRiwayatJenis(r.jenis);
    setRiwayatTanggal(r.tanggal);
    setRiwayatWaktu(r.waktu || getCurrentTimeHM());
    setRiwayatNominalText(r.nominal.toLocaleString('id-ID'));
    setRiwayatCatatan(r.catatan);
    setRiwayatError('');
    setRiwayatModalOpen(true);
  };

  const handleSimpanRiwayat = (e: React.FormEvent) => {
    e.preventDefault();
    setRiwayatError('');
    const nominal = parseNominalInput(riwayatNominalText);
    if (!Number.isFinite(nominal) || nominal <= 0) {
      setRiwayatError('Nominal harus lebih dari 0.');
      return;
    }

    if (editingRiwayat) {
      if (!riwayatTanggal) {
        setRiwayatError('Tanggal wajib diisi.');
        return;
      }
      const ok = editRiwayatTabungan(editingRiwayat.id, {
        tanggal: riwayatTanggal,
        waktu: riwayatWaktu || getCurrentTimeHM(),
        jenis: riwayatJenis,
        nominal,
        catatan: riwayatCatatan,
      });
      if (ok) setRiwayatModalOpen(false);
    } else {
      const ok = tambahRiwayatTabungan({
        jenis: riwayatJenis,
        nominal,
        catatan: riwayatCatatan,
      });
      if (ok) setRiwayatModalOpen(false);
    }
  };

  // Open Wallet Modal
  const openAddDompet = () => {
    setEditingDompet(null);
    setDompetNama('');
    setDompetSaldoText('');
    setDompetWarna('sky');
    setDompetIkon('wallet');
    setDompetError('');
    setDompetModalOpen(true);
  };

  const openEditDompet = (d: Dompet) => {
    setEditingDompet(d);
    setDompetNama(d.nama);
    setDompetSaldoText(d.saldo.toLocaleString('id-ID'));
    setDompetWarna(d.warna);
    setDompetIkon(d.ikon);
    setDompetError('');
    setDompetModalOpen(true);
  };

  const handleSimpanDompet = (e: React.FormEvent) => {
    e.preventDefault();
    setDompetError('');
    if (!dompetNama.trim()) {
      setDompetError('Nama dompet wajib diisi.');
      return;
    }
    const saldo = dompetSaldoText.trim() ? parseNominalInput(dompetSaldoText) : 0;
    if (!Number.isFinite(saldo) || saldo < 0) {
      setDompetError('Saldo tidak boleh negatif.');
      return;
    }
    const payload = {
      nama: dompetNama,
      saldo,
      warna: dompetWarna,
      ikon: dompetIkon,
    };
    const ok = editingDompet
      ? editDompet(editingDompet.id, payload)
      : tambahDompet(payload);
    if (ok) setDompetModalOpen(false);
  };

  // Open Transfer Modal
  const openTransfer = () => {
    setTfDari(data.dompet[0]?.id || '');
    setTfKe(data.dompet[1]?.id || data.dompet[0]?.id || '');
    setTfNominalText('');
    setTfCatatan('');
    setTfError('');
    setTransferModalOpen(true);
  };

  const handleSimpanTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setTfError('');
    if (tfDari === tfKe) {
      setTfError('Dompet asal dan tujuan harus berbeda.');
      return;
    }
    const nominal = parseNominalInput(tfNominalText);
    if (!Number.isFinite(nominal) || nominal <= 0) {
      setTfError('Nominal transfer harus lebih dari 0.');
      return;
    }
    const ok = transferAntarDompet({
      dariDompetId: tfDari,
      keDompetId: tfKe,
      nominal,
      catatan: tfCatatan,
    });
    if (ok) setTransferModalOpen(false);
  };

  const dompetMap = new Map(data.dompet.map((d) => [d.id, d.nama]));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl @xl:text-3xl font-bold tracking-tight text-[#1a2540]">
          Tabungan & Dompet
        </h2>
        <p className="text-xs @xl:text-sm text-[#536480] mt-0.5">
          Pantau target tabungan dan posisi saldo di semua dompet Anda
        </p>
      </div>

      {/* SECTION 1: TABUNGAN */}
      <section className="clay-card p-4 @xl:p-6 space-y-5">
        <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 clay-icon-well bg-[#f0edfd] text-[#4c3ca0] flex items-center justify-center shrink-0">
              <PiggyBank className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1a2540]">
                {data.tabungan.namaTarget || 'Tabungan'}
              </h3>
              <p className="text-xs text-[#536480]">
                Target tabungan tunggal · Dapat diubah kapan saja
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 @xl:flex @xl:flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openTargetModal}
              className="clay-btn-secondary min-h-[42px] px-2 @xl:px-3.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Target className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 text-[#4c3ca0] shrink-0" />
              <span className="@xl:hidden">{targetNominal > 0 ? 'Target' : 'Atur'}</span>
              <span className="hidden @xl:inline">
                {targetNominal > 0 ? 'Ubah Target' : 'Atur Target'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => openAddRiwayat('setor')}
              className="clay-btn-primary min-h-[42px] px-2 @xl:px-3.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 shrink-0" />
              <span className="@xl:hidden">Setor</span>
              <span className="hidden @xl:inline">Setor Tabungan</span>
            </button>
            <button
              type="button"
              onClick={() => openAddRiwayat('tarik')}
              className="clay-btn-secondary min-h-[42px] px-2 @xl:px-3.5 text-xs font-semibold text-[#a82e25] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowUpRight className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 shrink-0" />
              <span>Tarik</span>
            </button>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="clay-inset p-4 @xl:p-5 space-y-4">
          <div className="grid grid-cols-2 @xl:grid-cols-3 gap-3 @xl:gap-4">
            <div className="col-span-2 @xl:col-span-1">
              <p className="text-xs font-medium text-[#536480]">Terkumpul Saat Ini</p>
              <p className="text-2xl font-bold text-[#4c3ca0] mt-0.5">
                <CountUpNumber value={totalTabunganTerkumpul} />
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#536480]">Target Tabungan</p>
              <p className="text-base @xl:text-xl font-bold text-[#1a2540] tabular-nums mt-0.5">
                {targetNominal > 0 ? formatRupiah(targetNominal) : 'Belum diisi'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#536480]">Sisa Dibutuhkan</p>
              <p className="text-base @xl:text-xl font-bold text-[#1a2540] tabular-nums mt-0.5">
                {targetNominal > 0 ? formatRupiah(sisaDibutuhkan) : '-'}
              </p>
            </div>
          </div>

          {targetNominal > 0 ? (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-[#4c3ca0]">Pencapaian Target</span>
                <span className="text-[#1a2540] tabular-nums">{persentase}%</span>
              </div>
              <div className="h-4 w-full rounded-full bg-white/80 shadow-inner overflow-hidden p-0.5">
                <motion.div
                  initial={reducedMotion ? false : { width: 0 }}
                  animate={{ width: `${persentase}%` }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[#bdb2f7] to-[#8775e6]"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#536480]">
                Tetapkan nominal target tabungan Anda untuk melihat progress bar pencapaian.
              </p>
              <button
                type="button"
                onClick={openTargetModal}
                className="clay-btn-primary min-h-[40px] px-4 text-xs font-semibold shrink-0 cursor-pointer"
              >
                Atur Target Tabunganmu
              </button>
            </div>
          )}
        </div>

        {/* Riwayat Setoran & Penarikan — Cukup ikon masuk/keluar, klik untuk detail, 3 baris terlihat + scroll */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h4 className="text-sm font-semibold text-[#1a2540]">
              Riwayat Setoran & Penarikan
            </h4>
            {sortedRiwayatTabungan.length > 0 && (
              <span className="text-[11px] text-[#7c8da8]">
                Ketuk baris untuk detail
              </span>
            )}
          </div>

          {sortedRiwayatTabungan.length === 0 ? (
            <div className="clay-inset px-4 py-6 text-center">
              <p className="text-xs font-medium text-[#536480]">
                Belum ada riwayat setoran atau penarikan tabungan.
              </p>
            </div>
          ) : (
            <div className="max-h-[198px] overflow-y-auto pr-1 space-y-2">
              <AnimatePresence initial={false}>
                {sortedRiwayatTabungan.map((r) => {
                  const isSetor = r.jenis === 'setor';
                  const isHighlighted = highlightedId === r.id;
                  return (
                    <motion.button
                      key={r.id}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        reducedMotion
                          ? undefined
                          : { opacity: 0, x: -24, scale: 0.94 }
                      }
                      transition={{ duration: 0.22 }}
                      type="button"
                      onClick={() => setDetailRiwayat(r)}
                      className={`w-full clay-inset px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/85 transition-colors cursor-pointer ${
                        isHighlighted ? 'ring-2 ring-[#7cc4f5]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                            isSetor
                              ? 'bg-[#e5f8ef] text-[#166b43]'
                              : 'bg-[#fdecec] text-[#a82e25]'
                          }`}
                          aria-label={isSetor ? 'Masuk' : 'Keluar'}
                        >
                          {isSetor ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-bold tabular-nums ${
                              isSetor ? 'text-[#166b43]' : 'text-[#a82e25]'
                            }`}
                          >
                            {isSetor ? '+' : '-'}
                            {formatRupiah(r.nominal)}
                          </p>
                          {r.catatan && (
                            <p className="text-[11px] text-[#536480] truncate">
                              {r.catatan}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-[#7c8da8] shrink-0">
                        <span className="tabular-nums">{r.waktu || formatTanggalWaktu(r.tanggal)}</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: DOMPET / POSISI UANG */}
      <section className="clay-card p-4 @xl:p-6 space-y-5">
        <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 clay-icon-well bg-[#e6f3fd] text-[#1c6ca8] flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#536480]">Total Seluruh Uang</p>
              <p className="text-xl @xl:text-2xl font-bold text-[#1a2540]">
                <CountUpNumber value={totalSaldoDompet} />
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {data.dompet.length >= 2 && (
              <button
                type="button"
                onClick={openTransfer}
                className="clay-btn-secondary min-h-[42px] px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeftRight className="w-4 h-4 text-[#1c6ca8]" />
                <span>Transfer Antar Dompet</span>
              </button>
            )}
            <button
              type="button"
              onClick={openAddDompet}
              className="clay-btn-primary min-h-[42px] px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Dompet</span>
            </button>
          </div>
        </div>

        {/* Grid Dompet */}
        <div className="grid grid-cols-1 @xl:grid-cols-2 @4xl:grid-cols-3 gap-4">
          <AnimatePresence initial={false}>
            {data.dompet.map((d) => {
              const theme = getWalletTheme(d.warna);
              const isHighlighted = highlightedId === d.id;
              return (
                <motion.div
                  key={d.id}
                  layout={!reducedMotion}
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.22 }}
                  className={`clay-inset p-4 flex flex-col justify-between gap-4 ${
                    isHighlighted ? 'ring-2 ring-[#7cc4f5]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl ${theme.wellBg} ${theme.wellText} flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        <WalletIconGlyph ikon={d.ikon} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1a2540] truncate">{d.nama}</p>
                        <p className="text-xs text-[#536480]">Dompet aktif</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditDompet(d)}
                        aria-label={`Edit dompet ${d.nama}`}
                        className="min-w-[36px] min-h-[36px] rounded-xl text-[#4e637c] hover:text-[#1c6ca8] hover:bg-white/70 flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {data.dompet.length > 1 && (
                        <button
                          type="button"
                          onClick={() => hapusDompet(d.id)}
                          aria-label={`Hapus dompet ${d.nama}`}
                          className="min-w-[36px] min-h-[36px] rounded-xl text-[#4e637c] hover:text-[#a82e25] hover:bg-[#fdecec] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-[#536480]">Saldo saat ini</p>
                    <p className="text-xl font-bold text-[#1a2540] tabular-nums mt-0.5">
                      {formatRupiah(d.saldo)}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Riwayat Transfer Antar Dompet (3 baris terlihat + scroll) */}
        {data.transfer.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-[#1a2540] mb-2.5">
              Riwayat Transfer Antar Dompet
            </h4>
            <div className="max-h-[192px] overflow-y-auto pr-1">
              <ul className="divide-y divide-[#e3edf8]">
                {data.transfer.map((tr) => (
                  <li
                    key={tr.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#1a2540] truncate">
                        {dompetMap.get(tr.dariDompetId) || 'Dompet'} →{' '}
                        {dompetMap.get(tr.keDompetId) || 'Dompet'}
                      </p>
                      <p className="text-xs text-[#536480]">
                        {formatTanggalWaktu(tr.tanggal, tr.waktu)}
                        {tr.catatan ? ` · ${tr.catatan}` : ''}
                      </p>
                    </div>
                    <span className="font-bold text-[#1c6ca8] tabular-nums shrink-0">
                      {formatRupiah(tr.nominal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Modal: Detail Riwayat Setoran & Penarikan */}
      <ClayModal
        open={Boolean(detailRiwayat)}
        onClose={() => setDetailRiwayat(null)}
        title="Detail Riwayat Tabungan"
      >
        {detailRiwayat && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
                  detailRiwayat.jenis === 'setor'
                    ? 'bg-[#e5f8ef] text-[#166b43]'
                    : 'bg-[#fdecec] text-[#a82e25]'
                }`}
              >
                {detailRiwayat.jenis === 'setor' ? (
                  <ArrowDownLeft className="w-7 h-7" />
                ) : (
                  <ArrowUpRight className="w-7 h-7" />
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-[#536480]">
                  {detailRiwayat.jenis === 'setor' ? 'Setoran Masuk' : 'Penarikan Keluar'}
                </p>
                <p
                  className={`text-2xl font-bold tabular-nums ${
                    detailRiwayat.jenis === 'setor'
                      ? 'text-[#166b43]'
                      : 'text-[#a82e25]'
                  }`}
                >
                  {detailRiwayat.jenis === 'setor' ? '+' : '-'}
                  {formatRupiah(detailRiwayat.nominal)}
                </p>
              </div>
            </div>

            <div className="clay-inset p-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#536480]">Tanggal & Jam</span>
                <span className="font-semibold text-[#1a2540]">
                  {formatTanggalWaktu(detailRiwayat.tanggal, detailRiwayat.waktu)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#536480]">Catatan</span>
                <span className="font-semibold text-[#1a2540] text-right">
                  {detailRiwayat.catatan || 'Tidak ada catatan'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  hapusRiwayatTabungan(detailRiwayat.id);
                  setDetailRiwayat(null);
                }}
                className="clay-btn-secondary min-h-[44px] px-4 text-sm font-semibold text-[#a82e25] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus</span>
              </button>
              <button
                type="button"
                onClick={() => openEditRiwayat(detailRiwayat)}
                className="clay-btn-primary min-h-[44px] px-5 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit</span>
              </button>
            </div>
          </div>
        )}
      </ClayModal>

      {/* Modal: Ubah Target Tabungan */}
      <ClayModal
        open={targetModalOpen}
        onClose={() => setTargetModalOpen(false)}
        title="Target Tabungan"
        subtitle="Atur nama dan nominal target yang ingin dicapai"
      >
        <form onSubmit={handleSimpanTarget} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Nama Target
            </label>
            <input
              type="text"
              value={targetNamaInput}
              onChange={(e) => setTargetNamaInput(e.target.value)}
              placeholder="Contoh: Tabungan"
              className="clay-input w-full min-h-[44px] px-4 text-sm text-[#1a2540]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Nominal Target (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#536480]">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={targetNominalText}
                onChange={(e) => setTargetNominalText(formatInputRibuan(e.target.value))}
                placeholder="Contoh: 10.000.000"
                className="clay-input w-full min-h-[48px] pl-11 pr-4 text-lg font-bold text-[#1a2540] tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setTargetModalOpen(false)}
              className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="clay-btn-primary min-h-[44px] px-6 text-sm font-semibold cursor-pointer"
            >
              Simpan Target
            </button>
          </div>
        </form>
      </ClayModal>

      {/* Modal: Tambah/Edit Riwayat Tabungan */}
      <ClayModal
        open={riwayatModalOpen}
        onClose={() => setRiwayatModalOpen(false)}
        title={editingRiwayat ? 'Edit Catatan Tabungan' : 'Catat Setoran / Penarikan'}
      >
        <form onSubmit={handleSimpanRiwayat} className="space-y-4">
          <div className="clay-inset p-1.5 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setRiwayatJenis('setor')}
              className={`min-h-[42px] rounded-[14px] text-sm font-semibold transition-all cursor-pointer ${
                riwayatJenis === 'setor'
                  ? 'bg-white text-[#166b43] shadow-sm'
                  : 'text-[#536480]'
              }`}
            >
              Setor
            </button>
            <button
              type="button"
              onClick={() => setRiwayatJenis('tarik')}
              className={`min-h-[42px] rounded-[14px] text-sm font-semibold transition-all cursor-pointer ${
                riwayatJenis === 'tarik'
                  ? 'bg-white text-[#a82e25] shadow-sm'
                  : 'text-[#536480]'
              }`}
            >
              Tarik
            </button>
          </div>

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
                value={riwayatNominalText}
                onChange={(e) => setRiwayatNominalText(formatInputRibuan(e.target.value))}
                placeholder="0"
                className="clay-input w-full min-h-[48px] pl-11 pr-4 text-lg font-bold text-[#1a2540] tabular-nums"
              />
            </div>
          </div>

          {editingRiwayat ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={riwayatTanggal}
                  onChange={(e) => setRiwayatTanggal(e.target.value)}
                  className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                  Jam
                </label>
                <input
                  type="time"
                  value={riwayatWaktu}
                  onChange={(e) => setRiwayatWaktu(e.target.value)}
                  className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
                />
              </div>
            </div>
          ) : (
            <div className="clay-inset px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#536480]">
              <Clock className="w-4 h-4 text-[#4c3ca0] shrink-0" />
              <span>Tanggal & waktu tercatat otomatis saat disimpan.</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={riwayatCatatan}
              onChange={(e) => setRiwayatCatatan(e.target.value)}
              placeholder="Misal: Sisihan gaji bulan ini"
              className="clay-input w-full min-h-[44px] px-4 text-sm text-[#1a2540]"
            />
          </div>

          {riwayatError && (
            <p className="text-xs font-semibold text-[#a82e25] bg-[#fdecec] px-3.5 py-2.5 rounded-2xl">
              {riwayatError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setRiwayatModalOpen(false)}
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

      {/* Modal: Tambah/Edit Dompet */}
      <ClayModal
        open={dompetModalOpen}
        onClose={() => setDompetModalOpen(false)}
        title={editingDompet ? 'Edit Dompet' : 'Tambah Dompet Baru'}
      >
        <form onSubmit={handleSimpanDompet} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Nama Dompet / Akun
            </label>
            <input
              type="text"
              value={dompetNama}
              onChange={(e) => setDompetNama(e.target.value)}
              placeholder="Contoh: BCA, OVO, Emas, Cash"
              className="clay-input w-full min-h-[44px] px-4 text-sm text-[#1a2540]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Saldo (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#536480]">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={dompetSaldoText}
                onChange={(e) => setDompetSaldoText(formatInputRibuan(e.target.value))}
                placeholder="0"
                className="clay-input w-full min-h-[48px] pl-11 pr-4 text-lg font-bold text-[#1a2540] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Warna Kartu
              </label>
              <select
                value={dompetWarna}
                onChange={(e) => setDompetWarna(e.target.value as Dompet['warna'])}
                className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
              >
                <option value="sky">Biru Langit</option>
                <option value="mint">Hijau Mint</option>
                <option value="lavender">Lavender</option>
                <option value="peach">Peach Hangat</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Ikon
              </label>
              <select
                value={dompetIkon}
                onChange={(e) => setDompetIkon(e.target.value as Dompet['ikon'])}
                className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
              >
                <option value="bank">Bank / m-Banking</option>
                <option value="ewallet">E-Wallet</option>
                <option value="cash">Uang Tunai</option>
                <option value="gold">Emas / Aset</option>
                <option value="wallet">Dompet Umum</option>
              </select>
            </div>
          </div>

          {dompetError && (
            <p className="text-xs font-semibold text-[#a82e25] bg-[#fdecec] px-3.5 py-2.5 rounded-2xl">
              {dompetError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setDompetModalOpen(false)}
              className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="clay-btn-primary min-h-[44px] px-6 text-sm font-semibold cursor-pointer"
            >
              Simpan Dompet
            </button>
          </div>
        </form>
      </ClayModal>

      {/* Modal: Transfer Antar Dompet */}
      <ClayModal
        open={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        title="Transfer Antar Dompet"
        subtitle="Memindahkan saldo dari satu dompet ke dompet lainnya"
      >
        <form onSubmit={handleSimpanTransfer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Dari Dompet
              </label>
              <select
                value={tfDari}
                onChange={(e) => setTfDari(e.target.value)}
                className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
              >
                {data.dompet.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nama} ({formatRupiah(d.saldo)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#536480] mb-1.5">
                Ke Dompet
              </label>
              <select
                value={tfKe}
                onChange={(e) => setTfKe(e.target.value)}
                className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
              >
                {data.dompet.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nama} ({formatRupiah(d.saldo)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Nominal Transfer (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#536480]">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={tfNominalText}
                onChange={(e) => setTfNominalText(formatInputRibuan(e.target.value))}
                placeholder="0"
                className="clay-input w-full min-h-[48px] pl-11 pr-4 text-lg font-bold text-[#1a2540] tabular-nums"
              />
            </div>
          </div>

          <div className="clay-inset px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#536480]">
            <Clock className="w-4 h-4 text-[#1c6ca8] shrink-0" />
            <span>Tanggal & waktu transfer tercatat otomatis saat disimpan.</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#536480] mb-1.5">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={tfCatatan}
              onChange={(e) => setTfCatatan(e.target.value)}
              placeholder="Misal: Top up saldo GoPay"
              className="clay-input w-full min-h-[44px] px-4 text-sm text-[#1a2540]"
            />
          </div>

          {tfError && (
            <p className="text-xs font-semibold text-[#a82e25] bg-[#fdecec] px-3.5 py-2.5 rounded-2xl">
              {tfError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setTransferModalOpen(false)}
              className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="clay-btn-primary min-h-[44px] px-6 text-sm font-semibold cursor-pointer"
            >
              Proses Transfer
            </button>
          </div>
        </form>
      </ClayModal>
    </div>
  );
}
