import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Camera,
  Check,
  ChevronRight,
  Clock,
  PiggyBank,
  Plus,
  ReceiptText,
  Search,
  Target,
  Wallet,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CountUpNumber } from '@/src/components/ui/CountUpNumber';
import { ProfileAvatar } from '@/src/components/ui/ProfileAvatar';
import { WalletIconGlyph, getWalletTheme } from '@/src/components/ui/WalletIcon';
import { useFinance } from '@/src/context/FinanceContext';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';
import { PageId, Transaksi } from '@/src/types/finance';
import {
  formatRupiah,
  formatRupiahSingkat,
  formatTanggal,
  formatTanggalWaktu,
  getCurrentMonthRange,
  getTodayISO,
} from '@/src/utils/format';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
  onOpenNewTransaction: () => void;
  onEditTransaction: (trx: Transaksi) => void;
  onOpenProfile: () => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export function DashboardPage({
  onNavigate,
  onOpenNewTransaction,
  onEditTransaction,
  onOpenProfile,
}: DashboardPageProps) {
  const {
    data,
    highlightedId,
    totalSaldoDompet,
    totalTabunganTerkumpul,
    toggleLunasUtangTagihan,
  } = useFinance();
  const reducedMotion = usePrefersReducedMotion();

  const { start, end } = getCurrentMonthRange();
  const today = getTodayISO();

  const transaksiBulanIni = data.transaksi.filter(
    (t) => t.tanggal >= start && t.tanggal <= end
  );

  const pemasukanBulanIni = transaksiBulanIni
    .filter((t) => t.jenis === 'pemasukan')
    .reduce((sum, t) => sum + t.nominal, 0);

  const pengeluaranBulanIni = transaksiBulanIni
    .filter((t) => t.jenis === 'pengeluaran')
    .reduce((sum, t) => sum + t.nominal, 0);

  const targetTabungan = data.tabungan.targetNominal;
  const persentaseTabungan =
    targetTabungan > 0
      ? Math.min(100, Math.round((totalTabunganTerkumpul / targetTabungan) * 100))
      : 0;
  const sisaTarget = Math.max(0, targetTabungan - totalTabunganTerkumpul);

  const transaksiTerbaru = [...data.transaksi].sort((a, b) => {
    const keyA = `${a.tanggal} ${a.waktu || '00:00'} ${a.createdAt}`;
    const keyB = `${b.tanggal} ${b.waktu || '00:00'} ${b.createdAt}`;
    return keyB.localeCompare(keyA);
  });

  const tagihanAktif = [...data.utangTagihan]
    .filter((u) => u.status === 'belum_lunas')
    .sort((a, b) => (a.jatuhTempo > b.jatuhTempo ? 1 : -1))
    .slice(0, 4);

  const adaTagihanLewat = tagihanAktif.some((u) => u.jatuhTempo < today);

  const dompetMap = new Map(data.dompet.map((d) => [d.id, d.nama]));

  return (
    <div className="space-y-4 @xl:space-y-6">
      {/* Top Action Row (Search & Bell) + Greeting + Profile Avatar */}
      <div className="space-y-2 @xl:space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 @4xl:hidden">
            <img
              src="/icon.svg"
              alt="M-Money"
              className="w-8 h-8 rounded-[10px] shadow-xs shrink-0"
            />
            <span className="text-sm font-bold text-[#1a2540]">M-Money</span>
          </div>
          <div className="hidden @4xl:block" />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('transaksi')}
              aria-label="Cari catatan"
              className="w-10 h-10 @xl:w-11 @xl:h-11 rounded-full clay-btn-secondary flex items-center justify-center text-[#31435e] cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('utang-tagihan')}
              aria-label="Lihat pengingat tagihan"
              className="relative w-10 h-10 @xl:w-11 @xl:h-11 rounded-full clay-btn-secondary flex items-center justify-center text-[#31435e] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {adaTagihanLewat && (
                <span
                  aria-label="Ada tagihan lewat jatuh tempo"
                  className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#f28b82]"
                />
              )}
            </button>
          </div>
        </div>

        {/* Greeting & Clickable Circular Profile Avatar */}
        <div className="flex items-center justify-between gap-3 @xl:gap-4 pt-0.5">
          <div className="min-w-0">
            <p className="text-xs @xl:text-sm font-medium text-[#536480]">
              {getGreeting()}
            </p>
            <h2 className="text-[22px] @xl:text-3xl font-bold tracking-tight text-[#1a2540] mt-0.5 truncate">
              Halo, {data.profil.nama}
            </h2>
            <p className="text-xs @xl:text-sm text-[#536480] mt-0.5 @xl:mt-1 leading-snug @xl:leading-relaxed max-w-md">
              Catat top up dan transfer keluar hari ini agar kondisi keuangan tetap rapi.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Ubah foto dan nama profil"
            className="relative group shrink-0 cursor-pointer focus:outline-none"
          >
            <div className="p-1.5 rounded-full bg-gradient-to-br from-[#cfe4fd] via-[#e2dcfe] to-[#d9ecff] shadow-[0_12px_28px_-6px_rgba(123,144,232,0.38)] transition-transform duration-200 group-hover:scale-105">
              <ProfileAvatar
                profil={data.profil}
                sizeClass="w-15 h-15 @xl:w-20 @xl:h-20"
                textSizeClass="text-xl @xl:text-2xl"
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-6.5 h-6.5 @xl:w-7 @xl:h-7 rounded-full bg-white text-[#2b68d4] shadow-md flex items-center justify-center border border-[#e3ecfa] group-hover:bg-[#e6f3fd] transition-colors">
              <Camera className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </div>

      {/* 3 Compact Frosted Stat Tiles — container-responsive so Rp nominal & label never clip */}
      <div className="grid grid-cols-3 gap-2 @xl:gap-4">
        <div
          onClick={() => onNavigate('tabungan-dompet')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigate('tabungan-dompet');
          }}
          className="clay-card clay-card-hover p-3 @xl:p-5 flex flex-col justify-between gap-2.5 @xl:gap-3 cursor-pointer min-w-0"
        >
          <div className="w-9 h-9 @xl:w-10 @xl:h-10 rounded-full bg-gradient-to-br from-[#89c9fb] to-[#6e9ef6] text-white flex items-center justify-center shadow-sm">
            <Wallet className="w-4 h-4 @xl:w-5 @xl:h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] @xl:text-xl font-bold text-[#1a2540] tabular-nums whitespace-nowrap">
              <span className="@xl:hidden">{formatRupiahSingkat(totalSaldoDompet)}</span>
              <span className="hidden @xl:inline">
                <CountUpNumber value={totalSaldoDompet} />
              </span>
            </p>
            <p className="text-[11px] @xl:text-xs font-medium text-[#536480] mt-0.5 whitespace-nowrap">
              Total Saldo
            </p>
          </div>
        </div>

        <div
          onClick={() => onNavigate('transaksi')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigate('transaksi');
          }}
          className="clay-card clay-card-hover p-3 @xl:p-5 flex flex-col justify-between gap-2.5 @xl:gap-3 cursor-pointer min-w-0"
        >
          <div className="w-9 h-9 @xl:w-10 @xl:h-10 rounded-full bg-gradient-to-br from-[#84dfb3] to-[#5cc290] text-white flex items-center justify-center shadow-sm">
            <ArrowDownLeft className="w-4 h-4 @xl:w-5 @xl:h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] @xl:text-xl font-bold text-[#166b43] tabular-nums whitespace-nowrap">
              <span className="@xl:hidden">{formatRupiahSingkat(pemasukanBulanIni)}</span>
              <span className="hidden @xl:inline">
                <CountUpNumber value={pemasukanBulanIni} />
              </span>
            </p>
            <p className="text-[11px] @xl:text-xs font-medium text-[#536480] mt-0.5 whitespace-nowrap">
              Top Up
            </p>
          </div>
        </div>

        <div
          onClick={() => onNavigate('transaksi')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigate('transaksi');
          }}
          className="clay-card clay-card-hover p-3 @xl:p-5 flex flex-col justify-between gap-2.5 @xl:gap-3 cursor-pointer min-w-0"
        >
          <div className="w-9 h-9 @xl:w-10 @xl:h-10 rounded-full bg-gradient-to-br from-[#f8a69e] to-[#ee8178] text-white flex items-center justify-center shadow-sm">
            <ArrowUpRight className="w-4 h-4 @xl:w-5 @xl:h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] @xl:text-xl font-bold text-[#a82e25] tabular-nums whitespace-nowrap">
              <span className="@xl:hidden">{formatRupiahSingkat(pengeluaranBulanIni)}</span>
              <span className="hidden @xl:inline">
                <CountUpNumber value={pengeluaranBulanIni} />
              </span>
            </p>
            <p className="text-[11px] @xl:text-xs font-medium text-[#536480] mt-0.5 whitespace-nowrap">
              <span className="@xl:hidden">Keluar</span>
              <span className="hidden @xl:inline">Transfer Keluar</span>
            </p>
          </div>
        </div>
      </div>

      {/* Featured Gradient Goal Banner — Tabungan */}
      <div
        onClick={() => onNavigate('tabungan-dompet')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onNavigate('tabungan-dompet');
        }}
        className="clay-goal-banner relative overflow-hidden p-5 @xl:p-6 text-white cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 400 140"
          preserveAspectRatio="none"
          className="absolute right-0 bottom-0 w-3/4 h-full opacity-20 pointer-events-none"
        >
          <path
            d="M40 140 L150 48 L220 95 L305 22 L400 110 L400 140 Z"
            fill="url(#goalMountainGrad)"
          />
          <defs>
            <linearGradient id="goalMountainGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-3 @xl:gap-4">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90">
              <Target className="w-4 h-4 shrink-0" />
              <span>{data.tabungan.namaTarget || 'Tabungan'}</span>
            </div>

            <h3 className="text-xl @xl:text-2xl font-bold mt-1.5 tracking-tight">
              {targetTabungan === 0
                ? 'Atur Target Tabunganmu!'
                : persentaseTabungan >= 100
                  ? 'Target Tercapai!'
                  : 'Terus Menabung!'}
            </h3>

            <p className="text-xs @xl:text-sm text-white/90 mt-1 tabular-nums">
              {targetTabungan > 0
                ? `Terkumpul ${formatRupiah(totalTabunganTerkumpul)} · Kurang ${formatRupiah(sisaTarget)}`
                : `Terkumpul ${formatRupiah(totalTabunganTerkumpul)} · Ketuk untuk atur target tabungan`}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="w-10 h-10 @xl:w-11 @xl:h-11 rounded-full bg-white text-[#4f72e4] shadow-md flex items-center justify-center shrink-0"
          >
            <ChevronRight className="w-5 h-5" />
          </span>
        </div>

        <div className="relative z-10 mt-4 flex items-center gap-3">
          <div className="flex-1 h-2.5 rounded-full bg-white/30 overflow-hidden">
            <motion.div
              initial={reducedMotion ? false : { width: 0 }}
              animate={{ width: `${targetTabungan > 0 ? persentaseTabungan : 0}%` }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-white"
            />
          </div>
          <span className="text-xs font-bold tabular-nums shrink-0">
            {targetTabungan > 0 ? `${persentaseTabungan}%` : '0%'}
          </span>
        </div>
      </div>

      {/* Posisi Dompet — horizontal snap carousel di HP agar hemat ruang vertikal, grid 3 kolom di desktop */}
      <section className="space-y-2.5 @xl:space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-base @xl:text-lg font-bold text-[#1a2540]">Dompet Saya</h3>
          <button
            type="button"
            onClick={() => onNavigate('tabungan-dompet')}
            className="text-xs font-semibold text-[#3e64d8] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>Lihat Semua</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-3.5 px-3.5 pb-1 @xl:mx-0 @xl:px-0 @xl:pb-0 @xl:grid @xl:grid-cols-3 @xl:gap-3">
          {data.dompet.map((d) => {
            const theme = getWalletTheme(d.warna);
            return (
              <div
                key={d.id}
                onClick={() => onNavigate('tabungan-dompet')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onNavigate('tabungan-dompet');
                }}
                className="clay-card clay-card-hover min-w-[168px] shrink-0 snap-start @xl:min-w-0 px-3.5 py-3 @xl:px-4 @xl:py-3.5 flex flex-col @xl:flex-row @xl:items-center justify-between gap-2.5 @xl:gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 @xl:gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 @xl:w-10 @xl:h-10 rounded-full ${theme.wellBg} ${theme.wellText} flex items-center justify-center shrink-0`}
                  >
                    <WalletIconGlyph ikon={d.ikon} className="w-4 h-4 @xl:w-5 @xl:h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] @xl:text-sm font-semibold text-[#1a2540] truncate">
                      {d.nama}
                    </p>
                    <p className="text-[10.5px] @xl:text-[11px] text-[#536480]">Saldo aktif</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-[#1a2540] tabular-nums shrink-0">
                  {formatRupiah(d.saldo)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2 Kolom: Catatan Terbaru (3 baris terlihat, bisa di-scroll) & Tagihan Jatuh Tempo */}
      <div className="grid grid-cols-1 @4xl:grid-cols-12 gap-5 items-start">
        <section className="@4xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <h3 className="text-base @xl:text-lg font-bold text-[#1a2540]">
              Catatan Terbaru
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('transaksi')}
              className="text-xs font-semibold text-[#3e64d8] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {transaksiTerbaru.length === 0 ? (
            <div className="clay-card p-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#e6f3fd] text-[#2b68d4] flex items-center justify-center mb-3">
                <PiggyBank className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-[#1a2540]">
                Belum ada catatan transaksi
              </p>
              <p className="text-xs text-[#536480] mt-1 max-w-sm mx-auto">
                Ketuk tombol di bawah untuk mencatat top up atau transfer pertama Anda.
              </p>
              <button
                type="button"
                onClick={onOpenNewTransaction}
                className="clay-btn-primary min-h-[44px] px-5 text-xs font-semibold inline-flex items-center gap-1.5 mt-4 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Catat Sekarang</span>
              </button>
            </div>
          ) : (
            <div className="max-h-[240px] overflow-y-auto no-scrollbar space-y-2.5">
              <AnimatePresence initial={false}>
                {transaksiTerbaru.map((trx) => {
                  const isTopUp = trx.jenis === 'pemasukan';
                  const dompetNama = dompetMap.get(trx.dompetId) || 'Dompet';
                  const isHighlighted = highlightedId === trx.id;
                  return (
                    <motion.button
                      key={trx.id}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reducedMotion ? undefined : { opacity: 0, x: -24, scale: 0.94 }}
                      transition={{ duration: 0.22 }}
                      type="button"
                      onClick={() => onEditTransaction(trx)}
                      className={`w-full clay-card clay-card-hover px-3.5 @xl:px-4 py-3.5 flex items-center justify-between gap-2.5 @xl:gap-3 text-left cursor-pointer ${
                        isHighlighted ? 'ring-2 ring-[#7cc4f5]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`w-9 h-9 @xl:w-10 @xl:h-10 rounded-full flex items-center justify-center shrink-0 ${
                            isTopUp
                              ? 'bg-[#e5f8ef] text-[#166b43]'
                              : 'bg-[#fdecec] text-[#a82e25]'
                          }`}
                        >
                          {isTopUp ? (
                            <ArrowDownLeft className="w-4 h-4 @xl:w-5 @xl:h-5" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4 @xl:w-5 @xl:h-5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] @xl:text-sm font-semibold text-[#1a2540] truncate">
                            {trx.judul}
                          </p>
                          <p className="text-[11px] @xl:text-xs text-[#536480] truncate mt-0.5">
                            {isTopUp ? 'Top Up' : 'Transfer'} · {dompetNama} ·{' '}
                            {formatTanggalWaktu(trx.tanggal, trx.waktu)}
                          </p>
                        </div>
                      </div>

                      <p
                        className={`text-[13px] @xl:text-sm font-bold tabular-nums shrink-0 ${
                          isTopUp ? 'text-[#166b43]' : 'text-[#a82e25]'
                        }`}
                      >
                        {isTopUp ? '+' : '-'}
                        {formatRupiah(trx.nominal)}
                      </p>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Tagihan & Utang Jatuh Tempo */}
        <section className="@4xl:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <h3 className="text-base @xl:text-lg font-bold text-[#1a2540]">
              Tagihan & Utang
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('utang-tagihan')}
              className="text-xs font-semibold text-[#3e64d8] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Kelola</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {tagihanAktif.length === 0 ? (
            <div className="clay-card p-6 text-center">
              <div className="w-11 h-11 mx-auto rounded-full bg-[#e5f8ef] text-[#166b43] flex items-center justify-center mb-2.5">
                <ReceiptText className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-[#1a2540]">
                Tidak ada tagihan tertunda
              </p>
              <p className="text-xs text-[#536480] mt-1">
                Semua utang dan tagihan Anda sudah lunas.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <AnimatePresence initial={false}>
                {tagihanAktif.map((item) => {
                  const isOverdue = item.jatuhTempo < today;
                  const jenisLabel =
                    item.jenis === 'utang'
                      ? 'Utang Saya'
                      : item.jenis === 'piutang'
                        ? 'Piutang'
                        : 'Tagihan';

                  return (
                    <motion.div
                      key={item.id}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, x: 24, scale: 0.94 }}
                      transition={{ duration: 0.22 }}
                      className="clay-card px-3.5 @xl:px-4 py-3.5 flex items-center justify-between gap-2.5 @xl:gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] @xl:text-sm font-semibold text-[#1a2540] truncate">
                          {item.nama}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] @xl:text-xs mt-0.5 flex-wrap">
                          <span className="text-[#536480]">{jenisLabel}</span>
                          <span aria-hidden="true" className="text-[#8ba0b8]">
                            ·
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              isOverdue ? 'text-[#a82e25]' : 'text-[#94520c]'
                            }`}
                          >
                            {isOverdue ? (
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>
                              {isOverdue ? 'Lewat tempo ' : 'Tempo '}
                              {formatTanggal(item.jatuhTempo)}
                            </span>
                          </span>
                        </div>
                        <p className="text-[13px] @xl:text-sm font-bold text-[#1a2540] tabular-nums mt-1">
                          {formatRupiah(item.nominal)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleLunasUtangTagihan(item.id)}
                        className="clay-btn-secondary min-h-[38px] @xl:min-h-[40px] px-3 text-xs font-semibold text-[#166b43] inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Lunas</span>
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
