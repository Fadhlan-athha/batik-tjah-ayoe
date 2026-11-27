// src/pages/Sukses.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatRupiah, PRODUCTS } from '../data/products';

export default function Sukses() {
  const { lastOrder } = useCart();
  const [copied, setCopied] = useState(false);

  const vaNumber = '8808 2611 2574 2178';
  const customerName = lastOrder?.customer?.firstName || 'Dewi';
  const totalAmount = lastOrder?.grandTotal || 1423500;
  const orderItems = lastOrder?.items?.length ? lastOrder.items : [PRODUCTS[1], PRODUCTS[2]];

  const handleCopy = () => {
    navigator.clipboard?.writeText(vaNumber.replace(/\s+/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl w-full mx-auto px-gutter-lg md:px-section-md py-section-md">
      <section className="text-center flex flex-col items-center mb-14">
        <div className="h-20 w-20 rounded-full bg-indigo-ink flex items-center justify-center mb-gutter-xl">
          <svg viewBox="0 0 40 40" className="h-10 w-10" fill="none" aria-hidden="true">
            <path
              d="M 10 21 L 17 28 L 31 13"
              stroke="#FAF8F3"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="check-path animate-draw-check"
            />
          </svg>
        </div>
        <span className="font-label text-label-md text-sogan-clay-text mb-gutter-md tabular-nums">
          PESANAN #{lastOrder?.orderNumber || 'BTA-20261125-7421'}
        </span>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-indigo-ink mb-gutter-md">
          Terima kasih, <em className="italic text-biru-pesisir">{customerName}.</em>
        </h1>
        <p className="font-body text-body-lg text-ink-muted max-w-xl">
          Pesanan Anda sedang diproses. Nomor VA BCA sudah terkirim ke email dan WhatsApp — bayar dalam 24 jam untuk dikerjakan pengrajin kami.
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-gutter-xl mb-12">
        <div className="rounded-sm bg-indigo-ink text-paper-white p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <span className="font-label text-label-md text-warm-stone-2">INSTRUKSI PEMBAYARAN · BCA VA</span>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-lg border-b border-ink-muted">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-md text-warm-stone-2">Nomor Virtual Account</span>
              <span className="font-display text-headline-sm text-paper-white tracking-wider tabular-nums">
                {vaNumber}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="self-start sm:self-auto rounded-full bg-nyonya-rose text-indigo-ink px-gutter-md py-gutter-sm font-body text-label-md font-medium hover:bg-paper-white transition-colors"
            >
              {copied ? 'Tersalin ✓' : 'Salin'}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-md text-warm-stone-2">Jumlah transfer</span>
              <span className="font-display text-title-lg text-paper-white tabular-nums">
                {formatRupiah(totalAmount)}
              </span>
            </div>
            <div className="flex flex-col sm:text-right gap-gutter-xs">
              <span className="font-body text-label-md text-warm-stone-2">Batas waktu</span>
              <span className="font-body text-body-sm font-medium text-nyonya-rose tabular-nums">
                24 Jam dari sekarang
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-sm text-indigo-ink">Dikirim ke</h2>
            <p className="font-body text-body-sm text-indigo-ink leading-relaxed">
              <strong className="font-medium">
                {lastOrder?.customer ? `${lastOrder.customer.firstName} ${lastOrder.customer.lastName}` : 'Dewi Anggraini'}
              </strong>
              <br />
              {lastOrder?.customer?.address || 'Jl. Kemang Selatan III No. 12A'}
              <br />
              {lastOrder?.customer?.city || 'Jakarta Selatan, DKI Jakarta, 12730'}
            </p>
          </div>

          <div className="pt-gutter-md border-t border-paper-white flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-ink-muted">ITEM</span>
            {orderItems.map((item, i) => (
              <div key={i} className="flex items-center gap-gutter-sm">
                <div className="h-16 w-14 shrink-0 rounded-sm bg-indigo-ink overflow-hidden">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
                </div>
                <div className="flex flex-col">
                  <span className="font-body text-caption font-medium text-indigo-ink">{item.name}</span>
                  <span className="font-body text-label-md text-ink-muted">
                    {item.size || 'M'} · {item.quantity || 1} pcs
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-center gap-gutter-md">
        <Link to="/" className="rounded-full bg-indigo-ink text-paper-white px-gutter-xl py-gutter-sm font-body text-body-sm font-medium hover:bg-biru-pesisir transition-colors">
          Kembali ke beranda
        </Link>
        <Link to="/katalog" className="rounded-full border border-indigo-ink text-indigo-ink px-gutter-xl py-gutter-sm font-body text-body-sm font-medium hover:bg-indigo-ink hover:text-paper-white transition-colors">
          Lanjut belanja
        </Link>
      </div>
    </div>
  );
}