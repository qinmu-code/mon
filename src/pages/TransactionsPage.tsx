import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFinance } from '@/src/context/FinanceContext';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';
import { Transaksi } from '@/src/types/finance';
import { formatRupiah, formatTanggalWaktu } from '@/src/utils/format';

interface TransactionsPageProps {
  onOpenNewTransaction: () => void;
  onEditTransaction: (trx: Transaksi) => void;
}

export function TransactionsPage({
  onOpenNewTransaction,
  onEditTransaction,
}: TransactionsPageProps) {
  const { data, highlightedId, hapusTransaksi } = useFinance();
  const reducedMotion = usePrefersReducedMotion();

  // Filter states
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState<'semua' | 'pemasukan' | 'pengeluaran'>('semua');
  const [filterDompet, setFilterDompet] = useState('');
  const [tanggalDari, setTanggalDari] = useState('');
  const [tanggalSampai, setTanggalSampai] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const dompetMap = useMemo(
    () => new Map(data.dompet.map((d) => [d.id, d.nama])),
    [data.dompet]
  );

  const filteredTransaksi = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.transaksi]
      .filter((t) => {
        if (filterJenis !== 'semua' && t.jenis !== filterJenis) return false;
        if (filterDompet && t.dompetId !== filterDompet) return false;
        if (tanggalDari && t.tanggal < tanggalDari) return false;
        if (tanggalSampai && t.tanggal > tanggalSampai) return false;
        if (q) {
          const dompetNama = (dompetMap.get(t.dompetId) || '').toLowerCase();
          const match =
            t.judul.toLowerCase().includes(q) ||
            t.catatan.toLowerCase().includes(q) ||
            dompetNama.includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const keyA = `${a.tanggal} ${a.waktu || '00:00'} ${a.createdAt}`;
        const keyB = `${b.tanggal} ${b.waktu || '00:00'} ${b.createdAt}`;
        return keyB.localeCompare(keyA);
      });
  }, [
    data.transaksi,
    search,
    filterJenis,
    filterDompet,
    tanggalDari,
    tanggalSampai,
    dompetMap,
  ]);

  const totalTopUp = filteredTransaksi
    .filter((t) => t.jenis === 'pemasukan')
    .reduce((sum, t) => sum + t.nominal, 0);

  const totalTransfer = filteredTransaksi
    .filter((t) => t.jenis === 'pengeluaran')
    .reduce((sum, t) => sum + t.nominal, 0);

  const activeAdvancedFilterCount =
    (filterJenis !== 'semua' ? 1 : 0) +
    (filterDompet ? 1 : 0) +
    (tanggalDari ? 1 : 0) +
    (tanggalSampai ? 1 : 0);

  const hasActiveFilters = Boolean(search) || activeAdvancedFilterCount > 0;

  const resetFilters = () => {
    setSearch('');
    setFilterJenis('semua');
    setFilterDompet('');
    setTanggalDari('');
    setTanggalSampai('');
  };

  return (
    <div className="space-y-4 @xl:space-y-6">
      {/* Header */}
      <div className="flex flex-col @xl:flex-row @xl:items-center @xl:justify-between gap-3">
        <div>
          <h2 className="text-2xl @xl:text-3xl font-bold tracking-tight text-[#1a2540]">
            Riwayat Transaksi
          </h2>
          <p className="text-xs @xl:text-sm text-[#536480] mt-0.5">
            Catatan Top Up masuk dan Transfer keluar beserta waktu otomatis
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewTransaction}
          className="clay-btn-primary min-h-[44px] px-5 text-sm font-semibold inline-flex items-center gap-2 self-start @xl:self-auto cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Catatan</span>
        </button>
      </div>

      {/* Search & Collapsible Filter Panel on Mobile */}
      <div className="clay-card p-3.5 @xl:p-5 space-y-3 @xl:space-y-4">
        <div className="flex items-center gap-2 @3xl:grid @3xl:grid-cols-12 @3xl:gap-3">
          {/* Search */}
          <div className="flex-1 @3xl:col-span-6 relative min-w-0">
            <Search className="w-4 h-4 text-[#6d829b] absolute left-3.5 @xl:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari sumber, tujuan, dompet..."
              className="clay-input w-full min-h-[42px] @xl:min-h-[44px] pl-9 @xl:pl-10 pr-3.5 text-sm text-[#1a2540] placeholder:text-[#889cb3]"
            />
          </div>

          {/* Mobile Filter Toggle */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className={`@3xl:hidden min-h-[42px] px-3.5 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
              mobileFiltersOpen || activeAdvancedFilterCount > 0
                ? 'bg-[#e6f3fd] text-[#1c6ca8] border border-[#b9dcf9]'
                : 'clay-btn-secondary text-[#31435e]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>
              Filter{activeAdvancedFilterCount > 0 ? ` (${activeAdvancedFilterCount})` : ''}
            </span>
          </button>

          {/* Jenis (Desktop inline) */}
          <div className="hidden @3xl:block @3xl:col-span-3">
            <select
              value={filterJenis}
              onChange={(e) => setFilterJenis(e.target.value as any)}
              aria-label="Filter jenis catatan"
              className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
            >
              <option value="semua">Semua Jenis</option>
              <option value="pemasukan">Top Up (Masuk)</option>
              <option value="pengeluaran">Transfer (Keluar)</option>
            </select>
          </div>

          {/* Dompet (Desktop inline) */}
          <div className="hidden @3xl:block @3xl:col-span-3">
            <select
              value={filterDompet}
              onChange={(e) => setFilterDompet(e.target.value)}
              aria-label="Filter dompet"
              className="clay-input w-full min-h-[44px] px-3.5 text-sm text-[#1a2540]"
            >
              <option value="">Semua Dompet</option>
              {data.dompet.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Collapsible Mobile Advanced Filters */}
        <div
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden'
          } @3xl:block space-y-3 pt-1 border-t border-[#e6eef9] @3xl:border-t-0 @3xl:pt-0`}
        >
          <div className="grid grid-cols-2 gap-2.5 @3xl:hidden pt-1">
            <select
              value={filterJenis}
              onChange={(e) => setFilterJenis(e.target.value as any)}
              aria-label="Filter jenis catatan"
              className="clay-input w-full min-h-[40px] px-3 text-xs text-[#1a2540]"
            >
              <option value="semua">Semua Jenis</option>
              <option value="pemasukan">Top Up (Masuk)</option>
              <option value="pengeluaran">Transfer (Keluar)</option>
            </select>

            <select
              value={filterDompet}
              onChange={(e) => setFilterDompet(e.target.value)}
              aria-label="Filter dompet"
              className="clay-input w-full min-h-[40px] px-3 text-xs text-[#1a2540]"
            >
              <option value="">Semua Dompet</option>
              {data.dompet.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3">
            <div className="grid grid-cols-2 @xl:flex @xl:flex-wrap items-center gap-2.5">
              <div className="flex flex-col @xl:flex-row @xl:items-center gap-1 @xl:gap-2 min-w-0">
                <label className="text-[11px] @xl:text-xs font-medium text-[#536480]" htmlFor="trx-dari">
                  Dari
                </label>
                <input
                  id="trx-dari"
                  type="date"
                  value={tanggalDari}
                  onChange={(e) => setTanggalDari(e.target.value)}
                  className="clay-input w-full @xl:w-auto min-h-[40px] px-2.5 @xl:px-3 text-xs text-[#1a2540]"
                />
              </div>
              <div className="flex flex-col @xl:flex-row @xl:items-center gap-1 @xl:gap-2 min-w-0">
                <label className="text-[11px] @xl:text-xs font-medium text-[#536480]" htmlFor="trx-sampai">
                  Sampai
                </label>
                <input
                  id="trx-sampai"
                  type="date"
                  value={tanggalSampai}
                  onChange={(e) => setTanggalSampai(e.target.value)}
                  className="clay-input w-full @xl:w-auto min-h-[40px] px-2.5 @xl:px-3 text-xs text-[#1a2540]"
                />
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="col-span-2 @xl:col-span-1 min-h-[38px] px-2 text-xs font-semibold text-[#2b68d4] hover:underline inline-flex items-center gap-1 cursor-pointer justify-self-start"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Summary Strip: 2 columns on mobile, inline on desktop */}
        <div className="grid grid-cols-2 @xl:flex @xl:flex-wrap items-center gap-2.5 @xl:gap-5 pt-1 text-xs">
          <div className="clay-inset px-3 py-2 @xl:p-0 @xl:bg-transparent @xl:shadow-none @xl:border-0">
            <span className="block @xl:inline text-[11px] @xl:text-xs text-[#536480]">
              Top Up:{' '}
            </span>
            <strong className="text-[#166b43] tabular-nums">
              {formatRupiah(totalTopUp)}
            </strong>
          </div>
          <div className="clay-inset px-3 py-2 @xl:p-0 @xl:bg-transparent @xl:shadow-none @xl:border-0">
            <span className="block @xl:inline text-[11px] @xl:text-xs text-[#536480]">
              Transfer Keluar:{' '}
            </span>
            <strong className="text-[#a82e25] tabular-nums">
              {formatRupiah(totalTransfer)}
            </strong>
          </div>
        </div>
      </div>

      {/* Transaction List with Lively AnimatePresence Delete & Edit Highlight */}
      <div className="clay-card p-4 @xl:p-6">
        {filteredTransaksi.length === 0 ? (
          <div className="clay-inset px-5 py-10 text-center">
            <p className="text-sm font-semibold text-[#1a2540]">
              {data.transaksi.length === 0
                ? 'Belum ada transaksi yang dicatat'
                : 'Tidak ada catatan yang cocok dengan filter'}
            </p>
            <p className="text-xs text-[#536480] mt-1">
              {data.transaksi.length === 0
                ? 'Tekan tombol Tambah Catatan untuk mulai mencatat Top Up atau Transfer.'
                : 'Coba ubah kata kunci pencarian atau rentang tanggal Anda.'}
            </p>
            {data.transaksi.length === 0 && (
              <button
                type="button"
                onClick={onOpenNewTransaction}
                className="clay-btn-primary min-h-[44px] px-5 text-xs font-semibold inline-flex items-center gap-1.5 mt-4 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Catatan</span>
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[#e3edf8]">
            <AnimatePresence initial={false}>
              {filteredTransaksi.map((trx) => {
                const isTopUp = trx.jenis === 'pemasukan';
                const dompetNama = dompetMap.get(trx.dompetId) || 'Dompet';
                const isHighlighted = highlightedId === trx.id;

                return (
                  <motion.li
                    key={trx.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reducedMotion
                        ? undefined
                        : { opacity: 0, x: -32, scale: 0.94, height: 0 }
                    }
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className={`py-3.5 px-2 -mx-2 rounded-2xl flex flex-col @xl:flex-row @xl:items-center justify-between gap-2.5 @xl:gap-3 transition-shadow ${
                      isHighlighted ? 'bg-[#e8f4ff] ring-2 ring-[#7cc4f5]' : ''
                    }`}
                  >
                    <div className="flex items-start @xl:items-center gap-3 @xl:gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 @xl:w-11 @xl:h-11 rounded-full flex items-center justify-center shrink-0 ${
                          isTopUp
                            ? 'bg-[#e5f8ef] text-[#166b43]'
                            : 'bg-[#fdecec] text-[#a82e25]'
                        }`}
                      >
                        {isTopUp ? (
                          <ArrowDownLeft className="w-5 h-5" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1a2540] truncate">
                          {trx.judul}
                        </p>
                        <p className="text-xs text-[#536480] mt-0.5">
                          {isTopUp ? 'Top Up' : 'Transfer Keluar'} · {dompetNama} ·{' '}
                          {formatTanggalWaktu(trx.tanggal, trx.waktu)}
                        </p>
                        {trx.catatan && (
                          <p className="text-xs text-[#70859d] mt-1 line-clamp-2">
                            {trx.catatan}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between @xl:justify-end gap-3 pl-13 @xl:pl-0 shrink-0">
                      <p
                        className={`text-base font-bold tabular-nums ${
                          isTopUp ? 'text-[#166b43]' : 'text-[#a82e25]'
                        }`}
                      >
                        {isTopUp ? '+' : '-'}
                        {formatRupiah(trx.nominal)}
                      </p>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditTransaction(trx)}
                          aria-label={`Edit transaksi ${trx.judul}`}
                          className="min-w-[40px] min-h-[40px] rounded-xl text-[#4e637c] hover:text-[#1c6ca8] hover:bg-[#e6f3fd] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => hapusTransaksi(trx.id)}
                          aria-label={`Hapus transaksi ${trx.judul}`}
                          className="min-w-[40px] min-h-[40px] rounded-xl text-[#4e637c] hover:text-[#a82e25] hover:bg-[#fdecec] flex items-center justify-center transition-colors cursor-pointer"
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
    </div>
  );
}
