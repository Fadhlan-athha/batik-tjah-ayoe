import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatRupiah, getProductImagePath, PRODUCTS } from '../data/products';

// Generator matriks QR 25x25 deterministik berbasis SVG (tanpa dependency eksternal)
function generateQrModules(seedText) {
  const size = 25;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (startRow, startCol) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = startRow + r;
        const cc = startCol + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = inOuter && (onBorder || inCore);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Hash seed string untuk mengisi modul data
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (reserved[r][c]) continue;
      hash ^= (r * 31 + c * 17) ^ (hash >>> 13);
      hash = Math.imul(hash, 1597334677);
      grid[r][c] = ((hash >>> 24) & 1) === 1;
    }
  }

  return grid;
}

function QrisSvg({ value }) {
  const modules = useMemo(() => generateQrModules(value), [value]);
  const size = modules.length;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-36 h-36 sm:w-40 sm:h-40 shrink-0 block"
      shapeRendering="crispEdges"
      role="img"
      aria-label="Kode QR Pembayaran QRIS Batik Tjah Ayoe"
    >
      <rect width={size} height={size} fill="#FAF8F3" />
      {modules.map((row, r) =>
        row.map((dark, c) =>
          dark ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1A2238" /> : null
        )
      )}
    </svg>
  );
}

export default function Sukses() {
  const { lastOrder } = useCart();
  const [copied, setCopied] = useState(false);

  const orderNumber = lastOrder?.orderNumber || 'BTA-20261130-DEMO';
  const paymentMethod = lastOrder?.paymentMethod || 'BCA Virtual Account';
  const customerName = lastOrder?.customer?.firstName || 'Dewi';
  const totalAmount = lastOrder?.grandTotal || 1423500;

  const isQris = paymentMethod === 'QRIS';
  const isEwallet = paymentMethod === 'GoPay / OVO / ShopeePay';
  const isCreditCard = paymentMethod === 'Kartu Kredit';

  const vaNumber = '8808 2611 2574 2178';
  const nmidCode = 'ID10261125742178';
  const ewalletCode = `BTA-${orderNumber.replace('BTA-', '')}`;

  const orderItems = lastOrder?.items?.length
    ? lastOrder.items
    : PRODUCTS.slice(0, 2).map((p) => ({
        ...p,
        image: getProductImagePath(p),
        size: 'M',
        color: p.color.split(',')[0].trim(),
        quantity: 1,
      }));

  const handleCopy = (textToCopy) => {
    navigator.clipboard?.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const heroSubtitle = isQris
    ? 'Pesanan Anda sedang diproses. Kode QRIS sudah terkirim ke email dan WhatsApp — pindai dalam 24 jam untuk dikerjakan pengrajin kami.'
    : isEwallet
    ? 'Pesanan Anda sedang diproses. Kode pembayaran e-wallet sudah terkirim ke email dan WhatsApp — selesaikan pembayaran dalam 24 jam.'
    : isCreditCard
    ? 'Pembayaran kartu kredit Anda telah terverifikasi. Pesanan segera diteruskan ke workshop pengrajin Batik Tjah Ayoe.'
    : 'Pesanan Anda sedang diproses. Nomor VA BCA sudah terkirim ke email dan WhatsApp — bayar dalam 24 jam untuk dikerjakan pengrajin kami.';

  return (
    <div className="max-w-5xl w-full mx-auto px-gutter-lg md:px-section-md py-section-md">
      {/* Hero sukses dengan checkmark animated */}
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
          PESANAN #{orderNumber}
        </span>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-indigo-ink mb-gutter-md">
          Terima kasih, <em className="italic text-biru-pesisir">{customerName}.</em>
        </h1>
        <p className="font-body text-body-lg text-ink-muted max-w-xl">
          {heroSubtitle}
        </p>
      </section>

      {/* Grid 2 kolom: Instruksi pembayaran + Info pengiriman */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-gutter-xl mb-12">
        {/* KIRI: Instruksi pembayaran dinamis */}
        <div className="rounded-sm bg-indigo-ink text-paper-white p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <span className="font-label text-label-md text-warm-stone-2 tracking-wider">
            INSTRUKSI PEMBAYARAN · {paymentMethod.toUpperCase()}
          </span>

          {/* KONTEN UTAMA SESUAI METODE PEMBAYARAN */}
          {(isQris || isEwallet) && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-gutter-lg pb-gutter-lg border-b border-ink-muted">
              <div className="rounded-sm bg-paper-white p-3 shrink-0">
                <QrisSvg value={`${orderNumber}-${paymentMethod}-${totalAmount}`} />
              </div>

              <div className="flex flex-col gap-gutter-sm flex-1 min-w-0">
                <span className="inline-block self-start rounded-full bg-paper-white/10 px-3 py-0.5 font-label text-label-md text-warm-stone-2">
                  {isQris ? 'QRIS STANDAR NASIONAL' : 'SCAN VIA APLIKASI E-WALLET'}
                </span>
                <p className="font-headline text-title-sm text-paper-white leading-snug">
                  Batik Tjah Ayoe Official
                </p>
                <p className="font-body text-label-md text-warm-stone-2 leading-relaxed">
                  {isQris
                    ? 'Pindai kode QR menggunakan GoPay, OVO, DANA, ShopeePay, atau aplikasi mobile banking apa pun.'
                    : 'Buka aplikasi GoPay, OVO, atau ShopeePay lalu pindai kode QR atau masukkan kode bayar berikut:'}
                </p>
                <div className="flex flex-wrap items-center gap-gutter-sm pt-1">
                  <span className="font-body text-label-md text-warm-stone-2 tabular-nums">
                    {isQris ? `NMID: ${nmidCode}` : `Kode: ${ewalletCode}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(isQris ? nmidCode : ewalletCode)}
                    className="rounded-full bg-nyonya-rose text-indigo-ink px-3 py-1 font-body text-label-md font-medium hover:bg-paper-white transition-colors"
                  >
                    {copied ? 'Tersalin ✓' : isQris ? 'Salin NMID' : 'Salin Kode'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {isCreditCard && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-lg border-b border-ink-muted">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-warm-stone-2">Otorisasi Kartu</span>
                <span className="font-display text-headline-sm text-paper-white tracking-wider tabular-nums">
                  •••• •••• •••• 4242
                </span>
              </div>
              <span className="self-start sm:self-auto rounded-full bg-hijau-daun text-paper-white px-gutter-md py-gutter-sm font-body text-label-md font-medium">
                Terverifikasi ✓
              </span>
            </div>
          )}

          {!isQris && !isEwallet && !isCreditCard && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-lg border-b border-ink-muted">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-warm-stone-2">Nomor Virtual Account</span>
                <span className="font-display text-headline-sm text-paper-white tracking-wider tabular-nums">
                  {vaNumber}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(vaNumber.replace(/\s+/g, ''))}
                className="self-start sm:self-auto rounded-full bg-nyonya-rose text-indigo-ink px-gutter-md py-gutter-sm font-body text-label-md font-medium hover:bg-paper-white transition-colors"
              >
                {copied ? 'Tersalin ✓' : 'Salin'}
              </button>
            </div>
          )}

          {/* Jumlah pembayaran + batas waktu */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-md text-warm-stone-2">
                {isCreditCard ? 'Total dibayar' : isQris || isEwallet ? 'Total pembayaran' : 'Jumlah transfer'}
              </span>
              <span className="font-display text-title-lg text-paper-white tabular-nums">
                {formatRupiah(totalAmount)}
              </span>
            </div>
            <div className="flex flex-col sm:text-right gap-gutter-xs">
              <span className="font-body text-label-md text-warm-stone-2">
                {isCreditCard ? 'Status' : 'Batas waktu'}
              </span>
              <span className="font-body text-body-sm font-medium text-nyonya-rose tabular-nums">
                {isCreditCard ? 'Lunas · Diproses' : '24 Jam dari sekarang'}
              </span>
            </div>
          </div>
        </div>

        {/* KANAN: Info pengiriman + list item */}
        <div className="rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-sm text-indigo-ink">Dikirim ke</h2>
            <p className="font-body text-body-sm text-indigo-ink leading-relaxed">
              <strong className="font-medium">
                {lastOrder?.customer
                  ? `${lastOrder.customer.firstName} ${lastOrder.customer.lastName}`
                  : 'Dewi Anggraini'}
              </strong>
              <br />
              {lastOrder?.customer?.address || 'Jl. Kemang Selatan III No. 12A'}
              <br />
              {lastOrder?.customer?.city || 'Jakarta Selatan'}
              {lastOrder?.customer?.province && `, ${lastOrder.customer.province}`}
              {lastOrder?.customer?.postalCode && `, ${lastOrder.customer.postalCode}`}
            </p>
          </div>

          {/* List item yang dipesan */}
          <div className="pt-gutter-md border-t border-paper-white flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-ink-muted tracking-wider">ITEM</span>
            {orderItems.map((item, i) => (
              <div key={item.key || i} className="flex items-center gap-gutter-sm">
                <div className="h-16 w-14 shrink-0 rounded-sm bg-indigo-ink overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-paper-white text-caption" aria-hidden="true">
                        image
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="font-body text-caption font-medium text-indigo-ink truncate">
                    {item.name}
                  </span>
                  <span className="font-body text-label-md text-ink-muted">
                    {item.size || 'M'} · {item.color || '—'} · {item.quantity || 1} pcs
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA buttons */}
      <div className="flex flex-wrap items-center justify-center gap-gutter-md">
        <Link
          to="/"
          className="rounded-full bg-indigo-ink text-paper-white px-gutter-xl py-gutter-sm font-body text-body-sm font-medium hover:bg-biru-pesisir transition-colors"
        >
          Kembali ke beranda
        </Link>
        <Link
          to="/katalog"
          className="rounded-full border border-indigo-ink text-indigo-ink px-gutter-xl py-gutter-sm font-body text-body-sm font-medium hover:bg-indigo-ink hover:text-paper-white transition-colors"
        >
          Lanjut belanja
        </Link>
      </div>
    </div>
  );
}