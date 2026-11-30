// src/components/Toast.jsx
//
// Komponen Toast Notification floating di pojok kanan atas layar.
// Dipakai untuk notifikasi "Produk berhasil ditambahkan ke keranjang"
// dan notifikasi lain yang butuh umpan balik cepat tanpa pindah halaman.
//
// Props:
// - toast: object { visible, title, message, product } dari CartContext
// - onClose: callback untuk menutup toast manual
//
// Perilaku:
// - Slide-in dari kanan saat visible=true (CSS animation toastSlideIn)
// - Auto-hide setelah 3.5 detik (handled di CartContext)
// - Ada tombol "Lihat Keranjang" untuk navigate manual kalau user mau
// - Ada tombol close (x) untuk dismiss manual

import { Link } from 'react-router-dom';

export default function Toast({ toast, onClose }) {
  if (!toast || !toast.visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-24 right-4 md:right-6 z-[60] max-w-sm w-[calc(100%-2rem)] md:w-[360px]"
      style={{ animation: 'toastSlideIn 350ms cubic-bezier(0.2, 0, 0, 1)' }}
    >
      <div className="rounded-sm bg-indigo-ink text-paper-white shadow-[0_20px_40px_rgba(26,34,56,0.3)] overflow-hidden">
        {/* Header with icon + close */}
        <div className="flex items-start gap-gutter-md px-gutter-md pt-gutter-md">
          {/* Success check icon */}
          <div className="flex-shrink-0 h-9 w-9 rounded-full bg-hijau-daun flex items-center justify-center">
            <span className="material-symbols-outlined text-paper-white text-body-md" aria-hidden="true">
              check
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <span className="font-label text-label-md text-nyonya-rose block">
              {toast.title || 'BERHASIL DITAMBAHKAN'}
            </span>
            <p className="font-body text-body-sm text-paper-white mt-gutter-xs leading-snug line-clamp-2">
              {toast.message}
            </p>
            {toast.product && (
              <span className="font-label text-label-md text-warm-stone-2 mt-gutter-xs block">
                {toast.product.color} · Ukuran {toast.product.size} · Qty {toast.product.quantity}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup notifikasi"
            className="flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center text-warm-stone-2 hover:text-paper-white hover:bg-paper-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-md mt-gutter-sm border-t border-ink-muted/40">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-9 rounded-full border border-paper-white/30 text-paper-white font-body text-caption font-medium hover:bg-paper-white/10 transition-colors"
          >
            Lanjut belanja
          </button>
          <Link
            to="/keranjang"
            onClick={onClose}
            className="flex-1 h-9 rounded-full bg-paper-white text-indigo-ink font-body text-caption font-medium flex items-center justify-center hover:bg-nyonya-rose transition-colors"
          >
            Lihat keranjang
          </Link>
        </div>
      </div>
    </div>
  );
}
