import React, { useEffect, useRef, useState } from 'react';
import { Camera, Move, RotateCcw, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { ClayModal } from '@/src/components/ui/ClayModal';
import { ProfileAvatar } from '@/src/components/ui/ProfileAvatar';
import { useFinance } from '@/src/context/FinanceContext';
import { FotoCrop, ProfilPengguna } from '@/src/types/finance';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESETS: { id: ProfilPengguna['avatarPreset']; label: string; colorClass: string }[] = [
  { id: 'sky', label: 'Biru Langit', colorClass: 'from-[#8fd1fb] to-[#7d8ef6]' },
  { id: 'lavender', label: 'Lavender', colorClass: 'from-[#b5a7f8] to-[#7c8cf8]' },
  { id: 'mint', label: 'Hijau Mint', colorClass: 'from-[#88e0b5] to-[#5ec4b6]' },
  { id: 'peach', label: 'Peach', colorClass: 'from-[#fbc88b] to-[#f29b82]' },
];

const PREVIEW_SIZE = 176;
const DEFAULT_CROP: FotoCrop = { x: 0, y: 0, zoom: 1 };

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function loadAndNormalizeSourceImage(file: File): Promise<{
  dataUrl: string;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung'));
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.88),
          width: w,
          height: h,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function computeCropRect(
  natW: number,
  natH: number,
  viewportSize: number,
  crop: FotoCrop
) {
  const safeW = Math.max(1, natW);
  const safeH = Math.max(1, natH);
  const baseScale = Math.max(viewportSize / safeW, viewportSize / safeH);
  const renderW = safeW * baseScale * crop.zoom;
  const renderH = safeH * baseScale * crop.zoom;
  const maxPanX = Math.max(0, (renderW - viewportSize) / 2);
  const maxPanY = Math.max(0, (renderH - viewportSize) / 2);
  const dx = (clamp(crop.x, -100, 100) / 100) * maxPanX;
  const dy = (clamp(crop.y, -100, 100) / 100) * maxPanY;
  const left = (viewportSize - renderW) / 2 + dx;
  const top = (viewportSize - renderH) / 2 + dy;
  return { renderW, renderH, left, top, maxPanX, maxPanY };
}

function renderCroppedAvatarDataUrl(
  sourceDataUrl: string,
  crop: FotoCrop,
  outputSize = 360
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error('Gagal memproses hasil potongan foto'));
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas tidak tersedia'));
        return;
      }
      const rect = computeCropRect(img.naturalWidth, img.naturalHeight, outputSize, crop);
      ctx.drawImage(img, rect.left, rect.top, rect.renderW, rect.renderH);
      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.src = sourceDataUrl;
  });
}

export function ProfileModal({ open, onClose }: ProfileModalProps) {
  const { data, updateProfil, showToast } = useFinance();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startCropX: number;
    startCropY: number;
    maxPanX: number;
    maxPanY: number;
  } | null>(null);

  const [nama, setNama] = useState(data.profil.nama);
  const [sourceFotoUrl, setSourceFotoUrl] = useState(
    data.profil.fotoAsliDataUrl || data.profil.fotoDataUrl
  );
  const [imgDims, setImgDims] = useState<{ w: number; h: number }>({ w: 300, h: 300 });
  const [crop, setCrop] = useState<FotoCrop>(data.profil.fotoCrop || DEFAULT_CROP);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarPreset, setAvatarPreset] = useState<ProfilPengguna['avatarPreset']>(
    data.profil.avatarPreset
  );

  useEffect(() => {
    if (!open) return;
    setNama(data.profil.nama);
    const initialSource = data.profil.fotoAsliDataUrl || data.profil.fotoDataUrl || '';
    setSourceFotoUrl(initialSource);
    setCrop(data.profil.fotoCrop || DEFAULT_CROP);
    setAvatarPreset(data.profil.avatarPreset);
    setIsDragging(false);
    setIsSaving(false);
  }, [open, data.profil]);

  // Measure natural dimensions of current source photo for exact pan bounds
  useEffect(() => {
    if (!sourceFotoUrl) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setImgDims({ w: img.naturalWidth || 300, h: img.naturalHeight || 300 });
      }
    };
    img.src = sourceFotoUrl;
    return () => {
      cancelled = true;
    };
  }, [sourceFotoUrl]);

  const handleUploadFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Harap pilih file gambar (JPG, PNG, WebP).', 'error');
      return;
    }

    try {
      const loaded = await loadAndNormalizeSourceImage(file);
      setSourceFotoUrl(loaded.dataUrl);
      setImgDims({ w: loaded.width, h: loaded.height });
      setCrop(DEFAULT_CROP);
    } catch {
      showToast('Gagal memproses foto profil.', 'error');
    }
  };

  const previewRect = computeCropRect(imgDims.w, imgDims.h, PREVIEW_SIZE, crop);
  const canPan = previewRect.maxPanX > 0.5 || previewRect.maxPanY > 0.5;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceFotoUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCropX: crop.x,
      startCropY: crop.y,
      maxPanX: previewRect.maxPanX,
      maxPanY: previewRect.maxPanY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || !st.active || st.pointerId !== e.pointerId) return;
    const deltaX = e.clientX - st.startClientX;
    const deltaY = e.clientY - st.startClientY;

    const nextX =
      st.maxPanX > 0.5
        ? clamp(st.startCropX + (deltaX / st.maxPanX) * 100, -100, 100)
        : 0;
    const nextY =
      st.maxPanY > 0.5
        ? clamp(st.startCropY + (deltaY / st.maxPanY) * 100, -100, 100)
        : 0;

    setCrop((prev) => ({ ...prev, x: Math.round(nextX * 10) / 10, y: Math.round(nextY * 10) / 10 }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
  };

  const adjustZoom = (nextZoom: number) => {
    const clampedZoom = Math.round(clamp(nextZoom, 1, 3) * 100) / 100;
    setCrop((prev) => ({ ...prev, zoom: clampedZoom }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!sourceFotoUrl) {
      updateProfil({
        nama: nama.trim() || 'Kamu',
        fotoDataUrl: '',
        fotoAsliDataUrl: '',
        fotoCrop: undefined,
        avatarPreset,
      });
      onClose();
      return;
    }

    try {
      setIsSaving(true);
      const croppedUrl = await renderCroppedAvatarDataUrl(sourceFotoUrl, crop, 360);
      updateProfil({
        nama: nama.trim() || 'Kamu',
        fotoDataUrl: croppedUrl,
        fotoAsliDataUrl: sourceFotoUrl,
        fotoCrop: crop,
        avatarPreset,
      });
      onClose();
    } catch {
      showToast('Gagal menyimpan posisi foto profil.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ClayModal
      open={open}
      onClose={onClose}
      title="Ubah Profil & Foto"
      subtitle="Sesuaikan posisi foto dan nama tampilan beranda Anda"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Interactive Photo Framing / Avatar Preview */}
        <div className="flex flex-col items-center gap-3.5 py-1">
          {sourceFotoUrl ? (
            <div className="w-full clay-inset p-4 flex flex-col items-center gap-3.5">
              {/* Circular Interactive Crop Viewport */}
              <div className="relative flex flex-col items-center">
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
                  className={`relative rounded-full overflow-hidden ring-4 ring-white shadow-[0_14px_30px_-8px_rgba(78,107,168,0.38)] bg-[#dfe9fa] select-none touch-none ${
                    canPan ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
                  }`}
                  aria-label="Area atur posisi foto profil, geser untuk memindahkan posisi"
                >
                  <img
                    src={sourceFotoUrl}
                    alt="Pratinjau posisi foto profil"
                    draggable={false}
                    style={{
                      position: 'absolute',
                      width: `${previewRect.renderW}px`,
                      height: `${previewRect.renderH}px`,
                      left: `${previewRect.left}px`,
                      top: `${previewRect.top}px`,
                      maxWidth: 'none',
                    }}
                    className="pointer-events-none select-none"
                  />

                  {/* Framing guide grid shown gently on drag or hover */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 pointer-events-none transition-opacity duration-150 ${
                      isDragging ? 'opacity-90' : 'opacity-25'
                    }`}
                  >
                    <div className="absolute inset-x-0 top-1/3 border-t border-white/70" />
                    <div className="absolute inset-x-0 top-2/3 border-t border-white/70" />
                    <div className="absolute inset-y-0 left-1/3 border-l border-white/70" />
                    <div className="absolute inset-y-0 left-2/3 border-l border-white/70" />
                  </div>
                </div>

                <p className="mt-2.5 text-[11px] font-medium text-[#536480] inline-flex items-center gap-1.5 text-center">
                  <Move className="w-3.5 h-3.5 text-[#2b68d4] shrink-0" />
                  <span>
                    {canPan
                      ? 'Geser foto di lingkaran untuk mengatur bagian yang tampil'
                      : 'Perbesar zoom di bawah agar foto dapat digeser'}
                  </span>
                </p>
              </div>

              {/* Zoom & Center Controls */}
              <div className="w-full space-y-2.5 pt-1">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => adjustZoom(crop.zoom - 0.15)}
                    aria-label="Perkecil foto"
                    disabled={crop.zoom <= 1}
                    className="min-w-[40px] min-h-[40px] rounded-2xl clay-btn-secondary flex items-center justify-center text-[#1a2540] disabled:opacity-40 cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>

                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.02}
                    value={crop.zoom}
                    onChange={(e) => adjustZoom(Number(e.target.value))}
                    aria-label="Atur perbesaran foto"
                    className="flex-1 accent-[#5c87eb] h-2 cursor-pointer"
                  />

                  <button
                    type="button"
                    onClick={() => adjustZoom(crop.zoom + 0.15)}
                    aria-label="Perbesar foto"
                    disabled={crop.zoom >= 3}
                    className="min-w-[40px] min-h-[40px] rounded-2xl clay-btn-secondary flex items-center justify-center text-[#1a2540] disabled:opacity-40 cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCrop(DEFAULT_CROP)}
                    title="Pusatkan ulang foto"
                    className="min-h-[40px] px-3 rounded-2xl clay-btn-secondary text-xs font-semibold text-[#2b68d4] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Pusatkan</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#536480] px-1">
                  <span>Perbesaran: {crop.zoom.toFixed(1)}x</span>
                  <span>Lingkaran ini = tampilan di beranda</span>
                </div>
              </div>
            </div>
          ) : (
            <ProfileAvatar
              profil={{ nama, fotoDataUrl: '', avatarPreset }}
              sizeClass="w-24 h-24"
              textSizeClass="text-3xl"
            />
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleUploadFoto}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="clay-btn-secondary min-h-[42px] px-4 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#1c6ca8]" />
              <span>{sourceFotoUrl ? 'Ganti Foto' : 'Pilih Foto dari Perangkat'}</span>
            </button>

            {sourceFotoUrl && (
              <button
                type="button"
                onClick={() => {
                  setSourceFotoUrl('');
                  setCrop(DEFAULT_CROP);
                }}
                className="clay-btn-secondary min-h-[42px] px-3.5 text-xs font-semibold text-[#a82e25] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Foto</span>
              </button>
            )}
          </div>
        </div>

        {/* Nama Panggilan */}
        <div>
          <label className="block text-xs font-semibold text-[#536480] mb-1.5">
            Nama Panggilan
          </label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Misal: Alex, Budi, Sari..."
            className="clay-input w-full min-h-[44px] px-4 text-sm text-[#1a2540]"
          />
        </div>

        {/* Preset Warna Avatar jika tanpa foto */}
        <div>
          <label className="block text-xs font-semibold text-[#536480] mb-2">
            Warna Avatar Bawaan
          </label>
          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((p) => {
              const selected = avatarPreset === p.id && !sourceFotoUrl;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setAvatarPreset(p.id);
                    setSourceFotoUrl('');
                    setCrop(DEFAULT_CROP);
                  }}
                  className={`p-2 rounded-2xl flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    selected
                      ? 'bg-white ring-2 ring-[#6cb6ef] shadow-sm'
                      : 'bg-white/55 hover:bg-white/85'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-full bg-gradient-to-br ${p.colorClass} shadow-xs`}
                  />
                  <span className="text-[11px] font-medium text-[#1a2540] truncate w-full text-center">
                    {p.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="clay-btn-secondary min-h-[44px] px-5 text-sm font-semibold cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="clay-btn-primary min-h-[44px] px-6 text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {isSaving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </form>
    </ClayModal>
  );
}
