import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CountUpNumber } from '@/src/components/ui/CountUpNumber';
import { useFinance } from '@/src/context/FinanceContext';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';
import {
  formatBulanTahun,
  formatRupiah,
  formatRupiahSingkat,
  formatTanggal,
  getCurrentMonthRange,
  getLastSixMonthsRange,
} from '@/src/utils/format';

export function ReportsPage() {
  const { data, totalSaldoDompet, totalTabunganTerkumpul } = useFinance();
  const reducedMotion = usePrefersReducedMotion();

  const defaultRange = getLastSixMonthsRange();
  const [tanggalMulai, setTanggalMulai] = useState(defaultRange.start);
  const [tanggalSelesai, setTanggalSelesai] = useState(defaultRange.end);

  const transaksiPeriode = useMemo(() => {
    return data.transaksi.filter((t) => {
      if (tanggalMulai && t.tanggal < tanggalMulai) return false;
      if (tanggalSelesai && t.tanggal > tanggalSelesai) return false;
      return true;
    });
  }, [data.transaksi, tanggalMulai, tanggalSelesai]);

  const ringkasan = useMemo(() => {
    const totalPemasukan = transaksiPeriode
      .filter((t) => t.jenis === 'pemasukan')
      .reduce((sum, t) => sum + t.nominal, 0);
    const totalPengeluaran = transaksiPeriode
      .filter((t) => t.jenis === 'pengeluaran')
      .reduce((sum, t) => sum + t.nominal, 0);
    const selisih = totalPemasukan - totalPengeluaran;
    const persenDitabung =
      totalPemasukan > 0
        ? Math.max(0, Math.round((selisih / totalPemasukan) * 100))
        : 0;
    return { totalPemasukan, totalPengeluaran, selisih, persenDitabung };
  }, [transaksiPeriode]);

  // Data Bar Chart: Pemasukan vs Pengeluaran per bulan
  const barChartData = useMemo(() => {
    const map = new Map<string, { bulanKey: string; pemasukan: number; pengeluaran: number }>();

    // Generate month buckets between tanggalMulai and tanggalSelesai
    if (tanggalMulai && tanggalSelesai && tanggalMulai <= tanggalSelesai) {
      const [sy, sm] = tanggalMulai.split('-').map(Number);
      const [ey, em] = tanggalSelesai.split('-').map(Number);
      const cursor = new Date(sy, sm - 1, 1);
      const endDate = new Date(ey, em - 1, 1);
      let guard = 0;
      while (cursor <= endDate && guard < 36) {
        const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`;
        map.set(key, { bulanKey: key, pemasukan: 0, pengeluaran: 0 });
        cursor.setMonth(cursor.getMonth() + 1);
        guard++;
      }
    }

    for (const trx of transaksiPeriode) {
      const key = trx.tanggal.slice(0, 7);
      const bucket = map.get(key) || { bulanKey: key, pemasukan: 0, pengeluaran: 0 };
      if (trx.jenis === 'pemasukan') {
        bucket.pemasukan += trx.nominal;
      } else {
        bucket.pengeluaran += trx.nominal;
      }
      map.set(key, bucket);
    }

    return Array.from(map.values())
      .sort((a, b) => a.bulanKey.localeCompare(b.bulanKey))
      .map((item) => ({
        bulan: formatBulanTahun(item.bulanKey),
        'Top Up': item.pemasukan,
        'Transfer Keluar': item.pengeluaran,
      }));
  }, [transaksiPeriode, tanggalMulai, tanggalSelesai]);

  // Data Line Chart: Tren Total Saldo & Tabungan dari waktu ke waktu
  const lineChartData = useMemo(() => {
    // Collect all relevant dates within range
    const dateSet = new Set<string>();
    if (tanggalMulai) dateSet.add(tanggalMulai);
    if (tanggalSelesai) dateSet.add(tanggalSelesai);

    for (const t of transaksiPeriode) dateSet.add(t.tanggal);
    for (const r of data.tabungan.riwayat) {
      if (
        (!tanggalMulai || r.tanggal >= tanggalMulai) &&
        (!tanggalSelesai || r.tanggal <= tanggalSelesai)
      ) {
        dateSet.add(r.tanggal);
      }
    }

    const sortedDates = Array.from(dateSet).sort();

    // Calculate net transaction change after any given date to reconstruct historical wallet total accurately
    const allTrxSorted = [...data.transaksi].sort((a, b) =>
      a.tanggal.localeCompare(b.tanggal)
    );
    const allTabSorted = [...data.tabungan.riwayat].sort((a, b) =>
      a.tanggal.localeCompare(b.tanggal)
    );

    return sortedDates.map((tgl) => {
      // Wallet balance at end of `tgl`: current totalSaldoDompet minus all transactions strictly AFTER `tgl`
      const netAfterDate = allTrxSorted
        .filter((t) => t.tanggal > tgl)
        .reduce(
          (sum, t) => sum + (t.jenis === 'pemasukan' ? t.nominal : -t.nominal),
          0
        );
      const saldoDompetSaatItu = totalSaldoDompet - netAfterDate;

      // Savings cumulative up to `tgl`
      const tabunganSaatItu = allTabSorted
        .filter((r) => r.tanggal <= tgl)
        .reduce((sum, r) => sum + (r.jenis === 'setor' ? r.nominal : -r.nominal), 0);

      return {
        tanggal: formatTanggal(tgl),
        'Total Saldo Dompet': saldoDompetSaatItu,
        Tabungan: Math.max(0, tabunganSaatItu),
      };
    });
  }, [
    transaksiPeriode,
    data.transaksi,
    data.tabungan.riwayat,
    totalSaldoDompet,
    tanggalMulai,
    tanggalSelesai,
  ]);

  const applyBulanIni = () => {
    const r = getCurrentMonthRange();
    setTanggalMulai(r.start);
    setTanggalSelesai(r.end);
  };

  const applyEnamBulan = () => {
    const r = getLastSixMonthsRange();
    setTanggalMulai(r.start);
    setTanggalSelesai(r.end);
  };

  const applyTahunIni = () => {
    const y = new Date().getFullYear();
    setTanggalMulai(`${y}-01-01`);
    setTanggalSelesai(`${y}-12-31`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl @xl:text-3xl font-bold tracking-tight text-[#1a2b42]">
          Laporan Keuangan
        </h2>
        <p className="text-xs @xl:text-sm text-[#5d738d] mt-0.5">
          Analisis arus kas, selisih, rasio tabungan, dan tren saldo sesuai rentang tanggal
        </p>
      </div>

      {/* Date Range Picker */}
      <div className="clay-card p-4 @xl:p-5 flex flex-col @4xl:flex-row @4xl:items-center justify-between gap-4">
        <div className="grid grid-cols-2 @xl:flex @xl:flex-wrap items-center gap-3">
          <div className="min-w-0">
            <label
              htmlFor="lap-mulai"
              className="block text-[11px] font-semibold text-[#5d738d] mb-1"
            >
              Tanggal Mulai
            </label>
            <input
              id="lap-mulai"
              type="date"
              value={tanggalMulai}
              onChange={(e) => setTanggalMulai(e.target.value)}
              className="clay-input w-full @xl:w-auto min-h-[42px] px-2.5 @xl:px-3.5 text-xs @xl:text-sm text-[#1a2b42]"
            />
          </div>
          <div className="min-w-0">
            <label
              htmlFor="lap-selesai"
              className="block text-[11px] font-semibold text-[#5d738d] mb-1"
            >
              Tanggal Selesai
            </label>
            <input
              id="lap-selesai"
              type="date"
              value={tanggalSelesai}
              onChange={(e) => setTanggalSelesai(e.target.value)}
              className="clay-input w-full @xl:w-auto min-h-[42px] px-2.5 @xl:px-3.5 text-xs @xl:text-sm text-[#1a2b42]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applyBulanIni}
            className="clay-btn-secondary min-h-[40px] px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Bulan Ini
          </button>
          <button
            type="button"
            onClick={applyEnamBulan}
            className="clay-btn-secondary min-h-[40px] px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            6 Bulan Terakhir
          </button>
          <button
            type="button"
            onClick={applyTahunIni}
            className="clay-btn-secondary min-h-[40px] px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Tahun Ini
          </button>
        </div>
      </div>

      {/* 4 Ringkasan Metrik: 2x2 rapi di HP */}
      <div className="grid grid-cols-2 @5xl:grid-cols-4 gap-2.5 @xl:gap-4">
        <div className="clay-card p-3.5 @xl:p-5">
          <p className="text-[11px] @xl:text-xs font-semibold text-[#536480]">Total Top Up</p>
          <p className="text-base @xl:text-2xl font-bold text-[#166b43] mt-1 @xl:mt-1.5">
            <CountUpNumber value={ringkasan.totalPemasukan} />
          </p>
        </div>

        <div className="clay-card p-3.5 @xl:p-5">
          <p className="text-[11px] @xl:text-xs font-semibold text-[#536480]">Transfer Keluar</p>
          <p className="text-base @xl:text-2xl font-bold text-[#a82e25] mt-1 @xl:mt-1.5">
            <CountUpNumber value={ringkasan.totalPengeluaran} />
          </p>
        </div>

        <div className="clay-card p-3.5 @xl:p-5">
          <p className="text-[11px] @xl:text-xs font-semibold text-[#5d738d]">Selisih (Bersih)</p>
          <p
            className={`text-base @xl:text-2xl font-bold mt-1 @xl:mt-1.5 ${
              ringkasan.selisih >= 0 ? 'text-[#1c6ca8]' : 'text-[#a82e25]'
            }`}
          >
            <CountUpNumber value={ringkasan.selisih} showSign />
          </p>
        </div>

        <div className="clay-card p-3.5 @xl:p-5">
          <p className="text-[11px] @xl:text-xs font-semibold text-[#5d738d]">Rasio Tabungan</p>
          <p className="text-base @xl:text-2xl font-bold text-[#4c3ca0] mt-1 @xl:mt-1.5">
            <CountUpNumber value={ringkasan.persenDitabung} type="percent" />
          </p>
          <p className="text-[10.5px] @xl:text-[11px] text-[#536480] mt-1 tabular-nums truncate">
            Saldo: {formatRupiah(totalTabunganTerkumpul)}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 @4xl:grid-cols-2 gap-4 @xl:gap-5">
        {/* Bar Chart: Pemasukan vs Pengeluaran per Bulan */}
        <section className="clay-card p-4 @xl:p-6">
          <div className="mb-3 @xl:mb-4">
            <h3 className="text-base font-semibold text-[#1a2540]">
              Top Up vs Transfer Keluar per Bulan
            </h3>
            <p className="text-xs text-[#536480]">
              Perbandingan arus kas masuk dan keluar tiap bulan
            </p>
          </div>

          <div className="h-[240px] @xl:h-[300px] w-full">
            {barChartData.length === 0 ? (
              <div className="clay-inset h-full flex items-center justify-center p-6 text-center">
                <p className="text-xs text-[#5d738d]">
                  Belum ada data transaksi pada rentang tanggal ini.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barChartData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="4 4" stroke="#dce9f6" vertical={false} />
                  <XAxis
                    dataKey="bulan"
                    tick={{ fill: '#5d738d', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatRupiahSingkat(Number(v))}
                    tick={{ fill: '#5d738d', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={72}
                  />
                  <Tooltip
                    formatter={(value: any) => formatRupiah(Number(value))}
                    contentStyle={{
                      borderRadius: '16px',
                      border: 'none',
                      backgroundColor: '#ffffff',
                      boxShadow: '0 12px 28px rgba(102, 149, 199, 0.25)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar
                    dataKey="Top Up"
                    fill="#6fcfa0"
                    radius={[10, 10, 4, 4]}
                    isAnimationActive={!reducedMotion}
                    animationDuration={500}
                  />
                  <Bar
                    dataKey="Transfer Keluar"
                    fill="#f28b82"
                    radius={[10, 10, 4, 4]}
                    isAnimationActive={!reducedMotion}
                    animationDuration={500}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Line Chart: Tren Total Saldo & Tabungan */}
        <section className="clay-card p-4 @xl:p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#1a2540]">
              Tren Total Saldo & Tabungan
            </h3>
            <p className="text-xs text-[#536480]">
              Pergerakan akumulasi saldo seluruh dompet dan tabungan
            </p>
          </div>

          <div className="h-[240px] @xl:h-[300px] w-full">
            {lineChartData.length === 0 ? (
              <div className="clay-inset h-full flex items-center justify-center p-6 text-center">
                <p className="text-xs text-[#5d738d]">
                  Pilih rentang tanggal yang valid untuk melihat tren saldo.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={lineChartData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="4 4" stroke="#dce9f6" vertical={false} />
                  <XAxis
                    dataKey="tanggal"
                    tick={{ fill: '#5d738d', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatRupiahSingkat(Number(v))}
                    tick={{ fill: '#5d738d', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={72}
                  />
                  <Tooltip
                    formatter={(value: any) => formatRupiah(Number(value))}
                    contentStyle={{
                      borderRadius: '16px',
                      border: 'none',
                      backgroundColor: '#ffffff',
                      boxShadow: '0 12px 28px rgba(102, 149, 199, 0.25)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Line
                    type="monotone"
                    dataKey="Total Saldo Dompet"
                    stroke="#59afea"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#59afea', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={!reducedMotion}
                    animationDuration={550}
                  />
                  <Line
                    type="monotone"
                    dataKey="Tabungan"
                    stroke="#9888eb"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#9888eb', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={!reducedMotion}
                    animationDuration={550}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
