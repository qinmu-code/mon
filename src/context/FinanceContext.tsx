import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Dompet,
  MMoneyData,
  ProfilPengguna,
  RiwayatTabungan,
  SuccessPopupData,
  Transaksi,
  TransferDompet,
  UtangTagihan,
} from '@/src/types/finance';
import {
  addDaysISO,
  formatRupiah,
  formatTanggalWaktu,
  generateId,
  getCurrentTimeHM,
  getTodayISO,
} from '@/src/utils/format';

const STORAGE_KEY = 'mmoney_data_v1';

export interface ToastItem {
  id: string;
  pesan: string;
  tipe: 'sukses' | 'error' | 'info';
}

function createInitialData(): MMoneyData {
  const today = getTodayISO();
  return {
    version: 3,
    profil: {
      nama: 'Kamu',
      fotoDataUrl: '',
      avatarPreset: 'sky',
    },
    dompet: [
      {
        id: 'dompet_mbanking',
        nama: 'm-Banking',
        saldo: 1000000,
        warna: 'sky',
        ikon: 'bank',
      },
      {
        id: 'dompet_gopay',
        nama: 'GoPay',
        saldo: 500000,
        warna: 'mint',
        ikon: 'ewallet',
      },
      {
        id: 'dompet_cash',
        nama: 'Cash',
        saldo: 70000,
        warna: 'peach',
        ikon: 'cash',
      },
    ],
    transaksi: [],
    transfer: [],
    tabungan: {
      namaTarget: 'Tabungan',
      targetNominal: 0,
      riwayat: [],
    },
    utangTagihan: [
      {
        id: 'utang_sample_1',
        nama: 'Tagihan Listrik PLN',
        jenis: 'tagihan',
        nominal: 320000,
        jatuhTempo: addDaysISO(today, -2),
        status: 'belum_lunas',
        catatan: 'Tagihan listrik bulanan rumah (contoh awal)',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'utang_sample_2',
        nama: 'Utang ke Budi',
        jenis: 'utang',
        nominal: 150000,
        jatuhTempo: addDaysISO(today, 3),
        status: 'belum_lunas',
        catatan: 'Patungan makan malam bersama (contoh awal)',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'utang_sample_3',
        nama: 'Tagihan Internet WiFi',
        jenis: 'tagihan',
        nominal: 285000,
        jatuhTempo: addDaysISO(today, 8),
        status: 'belum_lunas',
        catatan: 'Langganan internet bulanan (contoh awal)',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'utang_sample_4',
        nama: 'Piutang dari Sari',
        jenis: 'piutang',
        nominal: 200000,
        jatuhTempo: addDaysISO(today, 12),
        status: 'belum_lunas',
        catatan: 'Titip beli tiket konser (contoh awal)',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

function validateAndSanitizeData(raw: unknown): MMoneyData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (
    !Array.isArray(obj.dompet) ||
    !Array.isArray(obj.transaksi) ||
    !obj.tabungan ||
    typeof obj.tabungan !== 'object' ||
    !Array.isArray(obj.utangTagihan)
  ) {
    return null;
  }

  const tabunganObj = obj.tabungan as Record<string, unknown>;
  if (!Array.isArray(tabunganObj.riwayat)) return null;

  const rawProfil =
    obj.profil && typeof obj.profil === 'object'
      ? (obj.profil as Record<string, unknown>)
      : {};

  const rawNamaTarget = String(tabunganObj.namaTarget || 'Tabungan');
  const cleanNamaTarget = rawNamaTarget === 'Dana Darurat' ? 'Tabungan' : rawNamaTarget;

  return {
    version: typeof obj.version === 'number' ? obj.version : 3,
    profil: {
      nama:
        typeof rawProfil.nama === 'string' && rawProfil.nama.trim()
          ? rawProfil.nama.trim()
          : 'Kamu',
      fotoDataUrl: typeof rawProfil.fotoDataUrl === 'string' ? rawProfil.fotoDataUrl : '',
      fotoAsliDataUrl:
        typeof rawProfil.fotoAsliDataUrl === 'string' ? rawProfil.fotoAsliDataUrl : undefined,
      fotoCrop:
        rawProfil.fotoCrop && typeof rawProfil.fotoCrop === 'object'
          ? {
              x: Number.isFinite(Number((rawProfil.fotoCrop as any).x))
                ? Number((rawProfil.fotoCrop as any).x)
                : 0,
              y: Number.isFinite(Number((rawProfil.fotoCrop as any).y))
                ? Number((rawProfil.fotoCrop as any).y)
                : 0,
              zoom: Number.isFinite(Number((rawProfil.fotoCrop as any).zoom))
                ? Math.min(3, Math.max(1, Number((rawProfil.fotoCrop as any).zoom)))
                : 1,
            }
          : undefined,
      avatarPreset: ['sky', 'lavender', 'mint', 'peach'].includes(
        String(rawProfil.avatarPreset)
      )
        ? (rawProfil.avatarPreset as ProfilPengguna['avatarPreset'])
        : 'sky',
    },
    dompet: obj.dompet.map((d: any) => ({
      id: String(d.id || generateId('dmp')),
      nama: String(d.nama || 'Dompet'),
      saldo: Number.isFinite(Number(d.saldo)) ? Number(d.saldo) : 0,
      warna: ['sky', 'mint', 'lavender', 'peach'].includes(d.warna) ? d.warna : 'sky',
      ikon: ['bank', 'ewallet', 'cash', 'gold', 'wallet'].includes(d.ikon)
        ? d.ikon
        : 'wallet',
    })),
    transaksi: obj.transaksi.map((t: any) => ({
      id: String(t.id || generateId('trx')),
      tanggal: String(t.tanggal || getTodayISO()),
      waktu: String(t.waktu || '00:00'),
      jenis: t.jenis === 'pemasukan' ? 'pemasukan' : 'pengeluaran',
      nominal: Math.max(0, Number(t.nominal) || 0),
      dompetId: String(t.dompetId || ''),
      judul: String(t.judul || 'Lainnya'),
      catatan: String(t.catatan || ''),
      createdAt: String(t.createdAt || new Date().toISOString()),
    })),
    transfer: Array.isArray(obj.transfer)
      ? obj.transfer.map((tr: any) => ({
          id: String(tr.id || generateId('trf')),
          tanggal: String(tr.tanggal || getTodayISO()),
          waktu: String(tr.waktu || '00:00'),
          dariDompetId: String(tr.dariDompetId || ''),
          keDompetId: String(tr.keDompetId || ''),
          nominal: Math.max(0, Number(tr.nominal) || 0),
          catatan: String(tr.catatan || ''),
          createdAt: String(tr.createdAt || new Date().toISOString()),
        }))
      : [],
    tabungan: {
      namaTarget: cleanNamaTarget,
      targetNominal: Math.max(0, Number(tabunganObj.targetNominal) || 0),
      riwayat: tabunganObj.riwayat.map((r: any) => ({
        id: String(r.id || generateId('tab')),
        tanggal: String(r.tanggal || getTodayISO()),
        waktu: String(r.waktu || '00:00'),
        jenis: r.jenis === 'tarik' ? 'tarik' : 'setor',
        nominal: Math.max(0, Number(r.nominal) || 0),
        catatan: String(r.catatan || ''),
        createdAt: String(r.createdAt || new Date().toISOString()),
      })),
    },
    utangTagihan: obj.utangTagihan.map((u: any) => ({
      id: String(u.id || generateId('utg')),
      nama: String(u.nama || ''),
      jenis: ['utang', 'piutang', 'tagihan'].includes(u.jenis) ? u.jenis : 'tagihan',
      nominal: Math.max(0, Number(u.nominal) || 0),
      jatuhTempo: String(u.jatuhTempo || getTodayISO()),
      status: u.status === 'lunas' ? 'lunas' : 'belum_lunas',
      catatan: String(u.catatan || ''),
      createdAt: String(u.createdAt || new Date().toISOString()),
    })),
  };
}

function loadFromStorage(): MMoneyData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    const parsed = JSON.parse(raw);
    const validated = validateAndSanitizeData(parsed);
    return validated ?? createInitialData();
  } catch {
    return createInitialData();
  }
}

interface FinanceContextValue {
  data: MMoneyData;
  toasts: ToastItem[];
  successPopup: SuccessPopupData | null;
  highlightedId: string | null;
  dismissSuccessPopup: () => void;
  showToast: (pesan: string, tipe?: ToastItem['tipe']) => void;
  dismissToast: (id: string) => void;

  // Derived Totals
  totalSaldoDompet: number;
  totalTabunganTerkumpul: number;

  // Profil
  updateProfil: (profil: ProfilPengguna) => void;

  // Transaksi CRUD
  tambahTransaksi: (input: {
    jenis: Transaksi['jenis'];
    nominal: number;
    dompetId: string;
    judul: string;
    catatan: string;
  }) => boolean;
  editTransaksi: (
    id: string,
    input: Omit<Transaksi, 'id' | 'createdAt'>
  ) => boolean;
  hapusTransaksi: (id: string) => void;

  // Dompet & Transfer CRUD
  tambahDompet: (input: Omit<Dompet, 'id'>) => boolean;
  editDompet: (id: string, input: Omit<Dompet, 'id'>) => boolean;
  hapusDompet: (id: string) => boolean;
  transferAntarDompet: (input: {
    dariDompetId: string;
    keDompetId: string;
    nominal: number;
    catatan: string;
  }) => boolean;

  // Tabungan
  ubahTargetTabungan: (namaTarget: string, targetNominal: number) => void;
  tambahRiwayatTabungan: (input: {
    jenis: RiwayatTabungan['jenis'];
    nominal: number;
    catatan: string;
  }) => boolean;
  editRiwayatTabungan: (
    id: string,
    input: Omit<RiwayatTabungan, 'id' | 'createdAt'>
  ) => boolean;
  hapusRiwayatTabungan: (id: string) => void;

  // Utang & Tagihan
  tambahUtangTagihan: (input: Omit<UtangTagihan, 'id' | 'createdAt'>) => boolean;
  editUtangTagihan: (
    id: string,
    input: Omit<UtangTagihan, 'id' | 'createdAt'>
  ) => boolean;
  hapusUtangTagihan: (id: string) => void;
  toggleLunasUtangTagihan: (id: string) => void;

  // Backup & Restore & Reset
  eksporBackupData: () => void;
  imporRestoreData: (rawText: string) => { ok: boolean; error?: string };
  resetSemuaData: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<MMoneyData>(() => loadFromStorage());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [successPopup, setSuccessPopup] = useState<SuccessPopupData | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage quota fallback
    }
  }, [data]);

  const pulseHighlight = useCallback((id: string) => {
    setHighlightedId(id);
    setTimeout(() => {
      setHighlightedId((curr) => (curr === id ? null : curr));
    }, 1500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (pesan: string, tipe: ToastItem['tipe'] = 'sukses') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, pesan, tipe }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast]
  );

  const dismissSuccessPopup = useCallback(() => {
    setSuccessPopup(null);
  }, []);

  const triggerSuccessPopup = useCallback((payload: Omit<SuccessPopupData, 'id'>) => {
    setSuccessPopup({
      ...payload,
      id: generateId('ok'),
    });
  }, []);

  const totalSaldoDompet = useMemo(
    () => data.dompet.reduce((sum, d) => sum + d.saldo, 0),
    [data.dompet]
  );

  const totalTabunganTerkumpul = useMemo(() => {
    return data.tabungan.riwayat.reduce((sum, r) => {
      return r.jenis === 'setor' ? sum + r.nominal : sum - r.nominal;
    }, 0);
  }, [data.tabungan.riwayat]);

  // --- Profil ---
  const updateProfil = useCallback(
    (profil: ProfilPengguna) => {
      setData((prev) => ({
        ...prev,
        profil: {
          nama: profil.nama.trim() || 'Kamu',
          fotoDataUrl: profil.fotoDataUrl,
          fotoAsliDataUrl: profil.fotoAsliDataUrl,
          fotoCrop: profil.fotoCrop,
          avatarPreset: profil.avatarPreset,
        },
      }));
      triggerSuccessPopup({
        judul: 'Profil Diperbarui!',
        subjudul: 'Foto dan nama tampilan Anda berhasil disimpan.',
        tone: 'sky',
        details: [{ label: 'Nama Panggilan', value: profil.nama.trim() || 'Kamu' }],
      });
    },
    [triggerSuccessPopup]
  );

  // --- Transaksi (Top Up & Transfer Keluar) ---
  const tambahTransaksi = useCallback(
    (input: {
      jenis: Transaksi['jenis'];
      nominal: number;
      dompetId: string;
      judul: string;
      catatan: string;
    }): boolean => {
      if (!Number.isFinite(input.nominal) || input.nominal <= 0) {
        showToast('Nominal harus lebih dari 0.', 'error');
        return false;
      }
      if (!input.dompetId) {
        showToast('Pilih dompet terlebih dahulu.', 'error');
        return false;
      }

      const tanggal = getTodayISO();
      const waktu = getCurrentTimeHM();
      const judulFinal = input.judul.trim() || 'Lainnya';

      const baru: Transaksi = {
        id: generateId('trx'),
        tanggal,
        waktu,
        jenis: input.jenis,
        nominal: input.nominal,
        dompetId: input.dompetId,
        judul: judulFinal,
        catatan: input.catatan.trim(),
        createdAt: new Date().toISOString(),
      };

      const delta = baru.jenis === 'pemasukan' ? baru.nominal : -baru.nominal;
      const dompetNama = data.dompet.find((d) => d.id === baru.dompetId)?.nama || 'Dompet';
      const isTopUp = baru.jenis === 'pemasukan';

      setData((prev) => ({
        ...prev,
        transaksi: [baru, ...prev.transaksi],
        dompet: prev.dompet.map((d) =>
          d.id === baru.dompetId ? { ...d, saldo: d.saldo + delta } : d
        ),
      }));

      pulseHighlight(baru.id);

      triggerSuccessPopup({
        judul: isTopUp ? 'Top Up Berhasil!' : 'Transfer Berhasil!',
        subjudul: isTopUp
          ? 'Catatan top up pemasukan berhasil ditambahkan ke dompet.'
          : 'Catatan transfer pengeluaran berhasil dicatat.',
        nominal: baru.nominal,
        tone: isTopUp ? 'income' : 'expense',
        details: [
          { label: isTopUp ? 'Sumber' : 'Tujuan', value: judulFinal },
          { label: 'Dompet', value: dompetNama },
          { label: 'Waktu', value: formatTanggalWaktu(tanggal, waktu) },
        ],
      });
      return true;
    },
    [data.dompet, pulseHighlight, showToast, triggerSuccessPopup]
  );

  const editTransaksi = useCallback(
    (id: string, input: Omit<Transaksi, 'id' | 'createdAt'>): boolean => {
      if (!input.tanggal) {
        showToast('Tanggal wajib diisi.', 'error');
        return false;
      }
      if (!Number.isFinite(input.nominal) || input.nominal <= 0) {
        showToast('Nominal harus lebih dari 0.', 'error');
        return false;
      }

      const judulFinal = input.judul.trim() || 'Lainnya';
      const dompetNama = data.dompet.find((d) => d.id === input.dompetId)?.nama || 'Dompet';
      const isTopUp = input.jenis === 'pemasukan';

      setData((prev) => {
        const lama = prev.transaksi.find((t) => t.id === id);
        if (!lama) return prev;

        const oldDelta = lama.jenis === 'pemasukan' ? lama.nominal : -lama.nominal;
        const newDelta = input.jenis === 'pemasukan' ? input.nominal : -input.nominal;

        const updatedDompet = prev.dompet.map((d) => {
          let saldo = d.saldo;
          if (d.id === lama.dompetId) saldo -= oldDelta;
          if (d.id === input.dompetId) saldo += newDelta;
          return { ...d, saldo };
        });

        const updatedTransaksi = prev.transaksi.map((t) =>
          t.id === id
            ? {
                ...t,
                ...input,
                waktu: input.waktu || t.waktu || getCurrentTimeHM(),
                judul: judulFinal,
                catatan: input.catatan.trim(),
              }
            : t
        );

        return {
          ...prev,
          dompet: updatedDompet,
          transaksi: updatedTransaksi,
        };
      });

      pulseHighlight(id);

      triggerSuccessPopup({
        judul: 'Catatan Diperbarui!',
        subjudul: 'Perubahan riwayat catatan berhasil disimpan.',
        nominal: input.nominal,
        tone: isTopUp ? 'income' : 'expense',
        details: [
          { label: isTopUp ? 'Sumber' : 'Tujuan', value: judulFinal },
          { label: 'Dompet', value: dompetNama },
          { label: 'Waktu', value: formatTanggalWaktu(input.tanggal, input.waktu) },
        ],
      });
      return true;
    },
    [data.dompet, pulseHighlight, showToast, triggerSuccessPopup]
  );

  const hapusTransaksi = useCallback(
    (id: string) => {
      setData((prev) => {
        const lama = prev.transaksi.find((t) => t.id === id);
        if (!lama) return prev;
        const oldDelta = lama.jenis === 'pemasukan' ? lama.nominal : -lama.nominal;
        return {
          ...prev,
          transaksi: prev.transaksi.filter((t) => t.id !== id),
          dompet: prev.dompet.map((d) =>
            d.id === lama.dompetId ? { ...d, saldo: d.saldo - oldDelta } : d
          ),
        };
      });
      showToast('Catatan dihapus & saldo dompet disesuaikan.', 'info');
    },
    [showToast]
  );

  // --- Dompet ---
  const tambahDompet = useCallback(
    (input: Omit<Dompet, 'id'>): boolean => {
      const nama = input.nama.trim();
      if (!nama) {
        showToast('Nama dompet wajib diisi.', 'error');
        return false;
      }
      if (!Number.isFinite(input.saldo) || input.saldo < 0) {
        showToast('Saldo awal tidak boleh negatif.', 'error');
        return false;
      }
      const baru: Dompet = {
        ...input,
        nama,
        id: generateId('dmp'),
      };
      setData((prev) => ({ ...prev, dompet: [...prev.dompet, baru] }));
      pulseHighlight(baru.id);
      triggerSuccessPopup({
        judul: 'Dompet Ditambahkan!',
        subjudul: `Dompet "${nama}" siap digunakan.`,
        nominal: baru.saldo,
        tone: 'sky',
        details: [{ label: 'Nama Dompet', value: nama }],
      });
      return true;
    },
    [pulseHighlight, showToast, triggerSuccessPopup]
  );

  const editDompet = useCallback(
    (id: string, input: Omit<Dompet, 'id'>): boolean => {
      const nama = input.nama.trim();
      if (!nama) {
        showToast('Nama dompet wajib diisi.', 'error');
        return false;
      }
      if (!Number.isFinite(input.saldo) || input.saldo < 0) {
        showToast('Saldo tidak boleh negatif.', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        dompet: prev.dompet.map((d) => (d.id === id ? { ...d, ...input, nama } : d)),
      }));
      pulseHighlight(id);
      triggerSuccessPopup({
        judul: 'Dompet Diperbarui!',
        subjudul: `Data dompet "${nama}" berhasil disimpan.`,
        nominal: input.saldo,
        tone: 'sky',
        details: [{ label: 'Dompet', value: nama }],
      });
      return true;
    },
    [pulseHighlight, showToast, triggerSuccessPopup]
  );

  const hapusDompet = useCallback(
    (id: string): boolean => {
      if (data.dompet.length <= 1) {
        showToast('Minimal harus ada 1 dompet aktif.', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        dompet: prev.dompet.filter((d) => d.id !== id),
      }));
      showToast('Dompet berhasil dihapus.', 'info');
      return true;
    },
    [data.dompet.length, showToast]
  );

  const transferAntarDompet = useCallback(
    (input: {
      dariDompetId: string;
      keDompetId: string;
      nominal: number;
      catatan: string;
    }): boolean => {
      if (!input.dariDompetId || !input.keDompetId) {
        showToast('Pilih dompet asal dan tujuan.', 'error');
        return false;
      }
      if (input.dariDompetId === input.keDompetId) {
        showToast('Dompet asal dan tujuan harus berbeda.', 'error');
        return false;
      }
      if (!Number.isFinite(input.nominal) || input.nominal <= 0) {
        showToast('Nominal transfer harus lebih dari 0.', 'error');
        return false;
      }
      const asal = data.dompet.find((d) => d.id === input.dariDompetId);
      const tujuan = data.dompet.find((d) => d.id === input.keDompetId);
      if (asal && asal.saldo < input.nominal) {
        showToast(`Saldo ${asal.nama} tidak mencukupi untuk transfer.`, 'error');
        return false;
      }

      const tanggal = getTodayISO();
      const waktu = getCurrentTimeHM();
      const baru: TransferDompet = {
        ...input,
        tanggal,
        waktu,
        catatan: input.catatan.trim(),
        id: generateId('trf'),
        createdAt: new Date().toISOString(),
      };

      setData((prev) => ({
        ...prev,
        transfer: [baru, ...prev.transfer],
        dompet: prev.dompet.map((d) => {
          if (d.id === input.dariDompetId) return { ...d, saldo: d.saldo - input.nominal };
          if (d.id === input.keDompetId) return { ...d, saldo: d.saldo + input.nominal };
          return d;
        }),
      }));

      triggerSuccessPopup({
        judul: 'Transfer Berhasil!',
        subjudul: 'Saldo berhasil dipindahkan antar dompet.',
        nominal: input.nominal,
        tone: 'sky',
        details: [
          { label: 'Dari Dompet', value: asal?.nama || 'Dompet' },
          { label: 'Ke Dompet', value: tujuan?.nama || 'Dompet' },
          { label: 'Waktu', value: formatTanggalWaktu(tanggal, waktu) },
        ],
      });
      return true;
    },
    [data.dompet, showToast, triggerSuccessPopup]
  );

  // --- Tabungan ---
  const ubahTargetTabungan = useCallback(
    (namaTarget: string, targetNominal: number) => {
      if (!Number.isFinite(targetNominal) || targetNominal < 0) {
        showToast('Nominal target tidak boleh negatif.', 'error');
        return;
      }
      const namaFinal = namaTarget.trim() || 'Tabungan';
      setData((prev) => ({
        ...prev,
        tabungan: {
          ...prev.tabungan,
          namaTarget: namaFinal,
          targetNominal,
        },
      }));
      triggerSuccessPopup({
        judul: 'Target Diperbarui!',
        subjudul: 'Target tabungan Anda berhasil disimpan.',
        nominal: targetNominal,
        tone: 'savings',
        details: [{ label: 'Nama Target', value: namaFinal }],
      });
    },
    [showToast, triggerSuccessPopup]
  );

  const tambahRiwayatTabungan = useCallback(
    (input: {
      jenis: RiwayatTabungan['jenis'];
      nominal: number;
      catatan: string;
    }): boolean => {
      if (!Number.isFinite(input.nominal) || input.nominal <= 0) {
        showToast('Nominal harus lebih dari 0.', 'error');
        return false;
      }
      if (input.jenis === 'tarik' && input.nominal > totalTabunganTerkumpul) {
        showToast('Penarikan melebihi saldo tabungan yang terkumpul.', 'error');
        return false;
      }
      const tanggal = getTodayISO();
      const waktu = getCurrentTimeHM();
      const baru: RiwayatTabungan = {
        ...input,
        tanggal,
        waktu,
        catatan: input.catatan.trim(),
        id: generateId('tab'),
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        tabungan: {
          ...prev.tabungan,
          riwayat: [baru, ...prev.tabungan.riwayat],
        },
      }));

      pulseHighlight(baru.id);

      triggerSuccessPopup({
        judul: input.jenis === 'setor' ? 'Setoran Berhasil!' : 'Penarikan Berhasil!',
        subjudul:
          input.jenis === 'setor'
            ? 'Setoran tabungan berhasil dicatat.'
            : 'Penarikan tabungan berhasil dicatat.',
        nominal: input.nominal,
        tone: 'savings',
        details: [
          { label: 'Jenis', value: input.jenis === 'setor' ? 'Masuk Tabungan' : 'Keluar Tabungan' },
          { label: 'Waktu', value: formatTanggalWaktu(tanggal, waktu) },
        ],
      });
      return true;
    },
    [pulseHighlight, showToast, totalTabunganTerkumpul, triggerSuccessPopup]
  );

  const editRiwayatTabungan = useCallback(
    (id: string, input: Omit<RiwayatTabungan, 'id' | 'createdAt'>): boolean => {
      if (!input.tanggal) {
        showToast('Tanggal wajib diisi.', 'error');
        return false;
      }
      if (!Number.isFinite(input.nominal) || input.nominal <= 0) {
        showToast('Nominal harus lebih dari 0.', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        tabungan: {
          ...prev.tabungan,
          riwayat: prev.tabungan.riwayat.map((r) =>
            r.id === id
              ? {
                  ...r,
                  ...input,
                  waktu: input.waktu || r.waktu || getCurrentTimeHM(),
                  catatan: input.catatan.trim(),
                }
              : r
          ),
        },
      }));
      pulseHighlight(id);
      triggerSuccessPopup({
        judul: 'Tabungan Diperbarui!',
        subjudul: 'Perubahan riwayat tabungan berhasil disimpan.',
        nominal: input.nominal,
        tone: 'savings',
        details: [{ label: 'Waktu', value: formatTanggalWaktu(input.tanggal, input.waktu) }],
      });
      return true;
    },
    [pulseHighlight, showToast, triggerSuccessPopup]
  );

  const hapusRiwayatTabungan = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        tabungan: {
          ...prev.tabungan,
          riwayat: prev.tabungan.riwayat.filter((r) => r.id !== id),
        },
      }));
      showToast('Riwayat tabungan dihapus.', 'info');
    },
    [showToast]
  );

  // --- Utang & Tagihan ---
  const tambahUtangTagihan = useCallback(
    (input: Omit<UtangTagihan, 'id' | 'createdAt'>): boolean => {
      if (!input.nama.trim()) {
        showToast('Nama utang/tagihan wajib diisi.', 'error');
        return false;
      }
      if (!input.jatuhTempo) {
        showToast('Tanggal jatuh tempo wajib diisi.', 'error');
        return false;
      }
      if (!Number.isFinite(input.nominal) || input.nominal <= 0) {
        showToast('Nominal harus lebih dari 0.', 'error');
        return false;
      }
      const baru: UtangTagihan = {
        ...input,
        nama: input.nama.trim(),
        catatan: input.catatan.trim(),
        id: generateId('utg'),
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        utangTagihan: [baru, ...prev.utangTagihan],
      }));
      pulseHighlight(baru.id);
      triggerSuccessPopup({
        judul: 'Berhasil Dicatat!',
        subjudul: 'Catatan utang/tagihan berhasil ditambahkan.',
        nominal: baru.nominal,
        tone: 'debt',
        details: [
          { label: 'Nama', value: baru.nama },
          { label: 'Jatuh Tempo', value: formatTanggalWaktu(baru.jatuhTempo) },
        ],
      });
      return true;
    },
    [pulseHighlight, showToast, triggerSuccessPopup]
  );

  const editUtangTagihan = useCallback(
    (id: string, input: Omit<UtangTagihan, 'id' | 'createdAt'>): boolean => {
      if (!input.nama.trim()) {
        showToast('Nama utang/tagihan wajib diisi.', 'error');
        return false;
      }
      if (!input.jatuhTempo) {
        showToast('Tanggal jatuh tempo wajib diisi.', 'error');
        return false;
      }
      if (!Number.isFinite(input.nominal) || input.nominal <= 0) {
        showToast('Nominal harus lebih dari 0.', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        utangTagihan: prev.utangTagihan.map((u) =>
          u.id === id
            ? { ...u, ...input, nama: input.nama.trim(), catatan: input.catatan.trim() }
            : u
        ),
      }));
      pulseHighlight(id);
      triggerSuccessPopup({
        judul: 'Berhasil Diperbarui!',
        subjudul: 'Perubahan catatan utang/tagihan berhasil disimpan.',
        nominal: input.nominal,
        tone: 'debt',
        details: [{ label: 'Nama', value: input.nama.trim() }],
      });
      return true;
    },
    [pulseHighlight, showToast, triggerSuccessPopup]
  );

  const hapusUtangTagihan = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        utangTagihan: prev.utangTagihan.filter((u) => u.id !== id),
      }));
      showToast('Catatan utang/tagihan dihapus.', 'info');
    },
    [showToast]
  );

  const toggleLunasUtangTagihan = useCallback(
    (id: string) => {
      const target = data.utangTagihan.find((u) => u.id === id);
      if (!target) return;
      const nextStatus = target.status === 'lunas' ? 'belum_lunas' : 'lunas';

      setData((prev) => ({
        ...prev,
        utangTagihan: prev.utangTagihan.map((u) =>
          u.id === id ? { ...u, status: nextStatus } : u
        ),
      }));

      pulseHighlight(id);

      if (nextStatus === 'lunas') {
        triggerSuccessPopup({
          judul: 'Berhasil Lunas!',
          subjudul: `"${target.nama}" telah ditandai lunas.`,
          nominal: target.nominal,
          tone: 'income',
          details: [
            { label: 'Status', value: 'Lunas' },
            { label: 'Nominal', value: formatRupiah(target.nominal) },
          ],
        });
      } else {
        showToast('Status dikembalikan ke Belum Lunas.', 'info');
      }
    },
    [data.utangTagihan, pulseHighlight, showToast, triggerSuccessPopup]
  );

  // --- Backup & Restore ---
  const eksporBackupData = useCallback(() => {
    const payload = JSON.stringify(data, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup data catatan m-money.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerSuccessPopup({
      judul: 'Backup Berhasil!',
      subjudul: 'File cadangan data catatan M-Money berhasil diunduh.',
      tone: 'income',
      details: [{ label: 'Nama File', value: 'backup data catatan m-money' }],
    });
  }, [data, triggerSuccessPopup]);

  const imporRestoreData = useCallback(
    (rawText: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawText);
        const validated = validateAndSanitizeData(parsed);
        if (!validated) {
          return {
            ok: false,
            error: 'Format file cadangan tidak sesuai dengan data M-Money.',
          };
        }
        setData(validated);
        triggerSuccessPopup({
          judul: 'Restore Berhasil!',
          subjudul: 'Seluruh data catatan berhasil dipulihkan dari file cadangan.',
          tone: 'sky',
        });
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'File cadangan tidak valid atau rusak.',
        };
      }
    },
    [triggerSuccessPopup]
  );

  const resetSemuaData = useCallback(() => {
    const fresh = createInitialData();
    setData(fresh);
    triggerSuccessPopup({
      judul: 'Reset Berhasil!',
      subjudul: 'Semua data telah dihapus dan dimulai dari awal.',
      tone: 'sky',
    });
  }, [triggerSuccessPopup]);

  const value: FinanceContextValue = {
    data,
    toasts,
    successPopup,
    highlightedId,
    dismissSuccessPopup,
    showToast,
    dismissToast,
    totalSaldoDompet,
    totalTabunganTerkumpul,
    updateProfil,
    tambahTransaksi,
    editTransaksi,
    hapusTransaksi,
    tambahDompet,
    editDompet,
    hapusDompet,
    transferAntarDompet,
    ubahTargetTabungan,
    tambahRiwayatTabungan,
    editRiwayatTabungan,
    hapusRiwayatTabungan,
    tambahUtangTagihan,
    editUtangTagihan,
    hapusUtangTagihan,
    toggleLunasUtangTagihan,
    eksporBackupData,
    imporRestoreData,
    resetSemuaData,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance harus dipakai di dalam FinanceProvider');
  return ctx;
}
