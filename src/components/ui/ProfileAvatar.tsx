import { User } from 'lucide-react';
import { ProfilPengguna } from '@/src/types/finance';

interface ProfileAvatarProps {
  profil: ProfilPengguna;
  sizeClass?: string;
  textSizeClass?: string;
  className?: string;
}

const PRESET_GRADIENTS: Record<ProfilPengguna['avatarPreset'], string> = {
  sky: 'from-[#8fd1fb] via-[#75b7f7] to-[#7d8ef6]',
  lavender: 'from-[#b5a7f8] via-[#9b8cf2] to-[#7c8cf8]',
  mint: 'from-[#88e0b5] via-[#6fcfa0] to-[#5ec4b6]',
  peach: 'from-[#fbc88b] via-[#f5b971] to-[#f29b82]',
};

export function ProfileAvatar({
  profil,
  sizeClass = 'w-14 h-14',
  textSizeClass = 'text-lg',
  className = '',
}: ProfileAvatarProps) {
  const grad = PRESET_GRADIENTS[profil.avatarPreset] || PRESET_GRADIENTS.sky;
  const initial = profil.nama?.trim() ? profil.nama.trim()[0].toUpperCase() : '';

  if (profil.fotoDataUrl) {
    return (
      <div
        className={`${sizeClass} rounded-full overflow-hidden ring-[3px] ring-white/90 shadow-[0_10px_22px_-6px_rgba(93,132,204,0.38)] bg-[#e8effb] shrink-0 ${className}`}
      >
        <img
          src={profil.fotoDataUrl}
          alt={`Foto profil ${profil.nama}`}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${grad} ring-[3px] ring-white/90 shadow-[0_10px_22px_-6px_rgba(93,132,204,0.38),inset_2px_2px_6px_rgba(255,255,255,0.65)] flex items-center justify-center text-white font-bold shrink-0 ${textSizeClass} ${className}`}
    >
      {initial && profil.nama !== 'Kamu' ? (
        <span>{initial}</span>
      ) : (
        <User className="w-1/2 h-1/2 stroke-[2.2]" />
      )}
    </div>
  );
}
