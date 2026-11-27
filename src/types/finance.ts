export type PageId =
  | 'dashboard'
  | 'transaksi'
  | 'tabungan-dompet'
  | 'utang-tagihan'
  | 'laporan'
  | 'pengaturan';

export type JenisTransaksi = 'pemasukan' | 'pengeluaran';

export interface FotoCrop {
  x: number; // -50 to 50 (% pan horizontal)
  y: number; // -50 to 50 (% pan vertical)
  zoom: number; // 1 to 3
}

export interface ProfilPengguna {
  nama: string;
  fotoDataUrl: string;
  fotoAsliDataUrl?: string;
  fotoCrop?: FotoCrop;
  avatarPreset: 'sky' | 'lavender' | 'mint' | 'peach';
}

export interface Dompet {
  id: string;
  nama: string;
  saldo: number;
  warna: 'sky' | 'mint' | 'lavender' | 'peach';
  ikon: 'bank' | 'ewallet' | 'cash' | 'gold' | 'wallet';
}

export interface Transaksi {
  id: string;
  tanggal: string; // YYYY-MM-DD
  waktu: string; // HH:mm
  jenis: JenisTransaksi;
  nominal: number;
  dompetId: string;
  judul: string; // Sumber (Top Up) / Tujuan (Transfer Keluar)
  catatan: string;
  createdAt: string;
}

export interface TransferDompet {
  id: string;
  tanggal: string; // YYYY-MM-DD
  waktu: string; // HH:mm
  dariDompetId: string;
  keDompetId: string;
  nominal: number;
  catatan: string;
  createdAt: string;
}

export type JenisRiwayatTabungan = 'setor' | 'tarik';

export interface RiwayatTabungan {
  id: string;
  tanggal: string; // YYYY-MM-DD
  waktu: string; // HH:mm
  jenis: JenisRiwayatTabungan;
  nominal: number;
  catatan: string;
  createdAt: string;
}

export interface TabunganState {
  namaTarget: string;
  targetNominal: number;
  riwayat: RiwayatTabungan[];
}

export type JenisUtangTagihan = 'utang' | 'piutang' | 'tagihan';
export type StatusUtangTagihan = 'belum_lunas' | 'lunas';

export interface UtangTagihan {
  id: string;
  nama: string;
  jenis: JenisUtangTagihan;
  nominal: number;
  jatuhTempo: string; // YYYY-MM-DD
  status: StatusUtangTagihan;
  catatan: string;
  createdAt: string;
}

export interface MMoneyData {
  version: number;
  profil: ProfilPengguna;
  dompet: Dompet[];
  transaksi: Transaksi[];
  transfer: TransferDompet[];
  tabungan: TabunganState;
  utangTagihan: UtangTagihan[];
}

export interface SuccessPopupData {
  id: string;
  judul: string;
  subjudul: string;
  nominal?: number;
  tone: 'income' | 'expense' | 'savings' | 'sky' | 'debt';
  details?: { label: string; value: string }[];
}
