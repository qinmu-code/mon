import { Banknote, Coins, Landmark, Smartphone, Wallet } from 'lucide-react';
import { Dompet } from '@/src/types/finance';

export function getWalletTheme(warna: Dompet['warna']) {
  switch (warna) {
    case 'mint':
      return {
        wellBg: 'bg-[#e5f8ef]',
        wellText: 'text-[#166b43]',
        accentBar: 'bg-[#6fcfa0]',
        label: 'Hijau Mint',
      };
    case 'lavender':
      return {
        wellBg: 'bg-[#f0edfd]',
        wellText: 'text-[#4c3ca0]',
        accentBar: 'bg-[#a99bf0]',
        label: 'Lavender',
      };
    case 'peach':
      return {
        wellBg: 'bg-[#fef3e4]',
        wellText: 'text-[#94520c]',
        accentBar: 'bg-[#f5b971]',
        label: 'Peach Hangat',
      };
    case 'sky':
    default:
      return {
        wellBg: 'bg-[#e6f3fd]',
        wellText: 'text-[#1c6ca8]',
        accentBar: 'bg-[#7cc4f5]',
        label: 'Biru Langit',
      };
  }
}

export function WalletIconGlyph({
  ikon,
  className = 'w-5 h-5',
}: {
  ikon: Dompet['ikon'];
  className?: string;
}) {
  switch (ikon) {
    case 'bank':
      return <Landmark className={className} />;
    case 'ewallet':
      return <Smartphone className={className} />;
    case 'cash':
      return <Banknote className={className} />;
    case 'gold':
      return <Coins className={className} />;
    case 'wallet':
    default:
      return <Wallet className={className} />;
  }
}
