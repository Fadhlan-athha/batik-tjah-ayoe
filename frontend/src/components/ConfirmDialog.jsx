// src/components/ConfirmDialog.jsx
//
// Modal konfirmasi global untuk aksi yang butuh double-check (destructive).
// Dipakai untuk konfirmasi hapus item dari keranjang atau kosongkan keranjang.
//
// Props:
// - dialog: object { visible, title, message, confirmLabel, cancelLabel, tone, onConfirm }
// - onClose: callback untuk cancel/dismiss
//
// Perilaku:
// - Full-screen overlay dengan backdrop blur
// - Modal center dengan icon warning + judul + pesan + 2 tombol
// - Klik backdrop atau tombol cancel → close
// - Klik Konfirmasi → jalankan onConfirm lalu close

import { useEffect } from 'react';

export default function ConfirmDialog({ dialog, onClose }) {
  // ESC key untuk close
  useEffect(() => {
    if (!dialog?.visible) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dialog?.visible, onClose]);

  if (!dialog || !dialog.visible) return null;

  const handleConfirm = () => {
    if (typeof dialog.onConfirm === 'function') dialog.onConfirm();
    onClose();
  };

  // Icon color dan tombol warna tergantung tone (danger untuk destructive action)
  const isDanger = dialog.tone === 'danger';
  const iconBg = isDanger ? 'bg-alert-clay/15' : 'bg-biru-pesisir/15';
  const iconColor = isDanger ? 'text-alert-clay' : 'text-biru-pesisir';
  const confirmBtnColor = isDanger
    ? 'bg-alert-clay text-paper-white hover:bg-alert-clay/90'
    : 'bg-indigo-ink text-paper-white hover:bg-biru-pesisir';
  const iconName = isDanger ? 'delete_forever' : 'help';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-[70] flex items-center justify-center p-gutter-lg"
      style={{ animation: 'confirmFadeIn 200ms ease-out' }}
    >
      {/* Backdrop dengan blur */}
      <div
        className="absolute inset-0 bg-indigo-ink/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal content */}
      <div
        className="relative w-full max-w-md bg-paper-white rounded-sm shadow-[0_24px_48px_rgba(26,34,56,0.3)] overflow-hidden"
        style={{ animation: 'confirmScaleIn 250ms cubic-bezier(0.2, 0, 0, 1)' }}
      >
        {/* Header dengan icon */}
        <div className="flex flex-col items-center text-center px-gutter-xl pt-gutter-xl pb-gutter-md">
          <div className={`h-16 w-16 rounded-full ${iconBg} flex items-center justify-center mb-gutter-md`}>
            <span className={`material-symbols-outlined text-title-lg ${iconColor}`} aria-hidden="true">
              {iconName}
            </span>
          </div>
          <h2 id="confirm-dialog-title" className="font-headline text-title-md text-indigo-ink mb-gutter-xs">
            {dialog.title || 'Konfirmasi'}
          </h2>
          <p className="font-body text-body-sm text-ink-muted leading-relaxed">
            {dialog.message}
          </p>
        </div>

        {/* Product preview (optional) */}
        {dialog.product && (
          <div className="mx-gutter-xl mb-gutter-md rounded-sm bg-warm-stone-1 p-gutter-md flex items-center gap-gutter-md">
            <div className="h-14 w-12 shrink-0 rounded-sm bg-indigo-ink overflow-hidden">
              {dialog.product.image && (
                <img
                  src={dialog.product.image}
                  alt={dialog.product.name}
                  className="h-full w-full object-cover object-top"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span className="font-body text-caption font-medium text-indigo-ink block truncate">
                {dialog.product.name}
              </span>
              <span className="font-label text-label-md text-ink-muted block">
                {dialog.product.color} · {dialog.product.size} · {dialog.product.quantity} pcs
              </span>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-gutter-sm px-gutter-xl pb-gutter-xl pt-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-full border border-warm-stone-1 text-indigo-ink font-body text-body-sm font-medium hover:bg-warm-stone-1 transition-colors"
          >
            {dialog.cancelLabel || 'Batal'}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`flex-1 h-11 rounded-full font-body text-body-sm font-medium transition-colors ${confirmBtnColor}`}
          >
            {dialog.confirmLabel || 'Konfirmasi'}
          </button>
        </div>
      </div>
    </div>
  );
}
