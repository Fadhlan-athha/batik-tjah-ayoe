import { BRAND_KNOWLEDGE } from '../data/faq';
import { formatRupiah, PRODUCTS } from '../data/products';

function findSimilarProducts(targetProduct, limit = 4) {
  const minPrice = targetProduct.price * 0.8;
  const maxPrice = targetProduct.price * 1.2;

  return PRODUCTS.filter((p) => p.id !== targetProduct.id)
    .map((p) => {
      let score = 0;
      if (p.category === targetProduct.category) score += 3;
      if (p.price >= minPrice && p.price <= maxPrice) score += 3;
      if (p.material === targetProduct.material) score += 2;
      if (p.motif.toLowerCase().includes(targetProduct.motif.toLowerCase().split(' ')[0])) score += 2;
      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.product);
}

export function generateBotResponse(rawQuery) {
  const q = rawQuery.toLowerCase().trim();

  // BQ-16: Out-of-scope / Anti-halusinasi (Abstain Rule)
  if (
    /luar negeri|ekspor|internasional|singapura|malaysia|loyalty|poin member|first time buyer|diskon pertama|terjual berapa.*warna/.test(
      q
    )
  ) {
    return {
      intent: 'BQ-16 · Abstain (Anti-Halusinasi)',
      text: BRAND_KNOWLEDGE.abstainFallback,
      recommendations: [],
    };
  }

  // BQ-15: Kebijakan Retur & Komplain
  if (/retur|tukar|komplain|unboxing|rusak|tidak sesuai/.test(q)) {
    return {
      intent: 'BQ-15 · Kebijakan Retur',
      text: BRAND_KNOWLEDGE.returnPolicy,
      recommendations: [],
    };
  }

  // BQ-14: Panduan Perawatan Produk
  if (/cuci|mesin cuci|rendam|lerak|setrika|jemur|rawat|simpan/.test(q)) {
    return {
      intent: 'BQ-14 · Panduan Perawatan',
      text: BRAND_KNOWLEDGE.careGuide,
      recommendations: [],
    };
  }

  // BQ-13: Cara Membeli, COD, Cicilan & Showroom
  if (/beli|pesan|bayar|cod|cicilan|transfer|shopee|toko|showroom|alamat/.test(q)) {
    return {
      intent: 'BQ-13 · Cara Beli & Pembayaran',
      text: BRAND_KNOWLEDGE.purchaseChannels,
      recommendations: [],
    };
  }

  // BQ-12: Informasi Size Chart Detail (cm) & Custom Size
  if (/size|ukuran|lingkar dada|ld|bahu|pinggang|custom|jumbo|all size/.test(q)) {
    return {
      intent: 'BQ-12 · Size Chart & Ukuran',
      text: BRAND_KNOWLEDGE.sizeChart,
      recommendations: PRODUCTS.filter((p) => /custom|request by po|all size/i.test(p.size)).slice(0, 3),
      note: 'Untuk produk berstatus "Request by PO", Anda dapat mengajukan ukuran khusus via chat sebelum produksi.',
    };
  }

  // BQ-11: Rekomendasi Alternatif / Mirip (±20% harga)
  if (/alternatif|mirip|serupa|pengganti|kalau habis|motif beda|lebih murah/.test(q)) {
    const anchor =
      PRODUCTS.find((p) => q.includes('kebaya') && p.name.toLowerCase().includes('kebaya')) ||
      PRODUCTS.find((p) => q.includes('vest') && p.name.toLowerCase().includes('vest')) ||
      PRODUCTS[10]; // Kebaya Janggan Motif Parang (Rp 975.000)

    const alternatives = findSimilarProducts(anchor, 4);
    return {
      intent: 'BQ-11 · Similarity Matching (±20% Harga)',
      text: `Berikut 4 alternatif yang mirip dengan ${anchor.name} (${formatRupiah(anchor.price)}) berdasarkan kategori, range harga ±20%, dan karakter bahan:`,
      recommendations: alternatives,
      note: 'Semua alternatif di atas memiliki siluet serupa dan dapat dikonfirmasi ketersediaan bahannya sebelum PO.',
    };
  }

  // BQ-10: Ketersediaan Stok & Pre-Order
  if (/stok|ready|pre-order|preorder|\bpo\b|berapa lama/.test(q)) {
    const readyItems = PRODUCTS.filter((p) => !p.isPreOrder).slice(0, 3);
    return {
      intent: 'BQ-10 · Stok & Pre-Order',
      text: `${BRAND_KNOWLEDGE.preOrderInfo} Saat ini tersedia ${PRODUCTS.filter((p) => !p.isPreOrder).length} item Ready Stock (pengiriman dari Tangerang Selatan) dan ${PRODUCTS.filter((p) => p.isPreOrder).length} item Pre-Order 21 hari.`,
      recommendations: readyItems,
      note: 'Tiga produk di atas berstatus Ready Stock dan siap dikirim segera.',
    };
  }

  // BQ-03: Pencarian Berdasarkan Budget
  const budgetMatch = q.match(/(\d{3})\s*(rb|ribu|k)|(\d+(?:[.,]\d+)?)\s*(jt|juta)/);
  if (budgetMatch || /budget|murah|termurah|di bawah|under/.test(q)) {
    let maxBudget = 800000;
    if (budgetMatch) {
      if (budgetMatch[1]) maxBudget = parseInt(budgetMatch[1], 10) * 1000;
      if (budgetMatch[3]) maxBudget = Math.round(parseFloat(budgetMatch[3].replace(',', '.')) * 1000000);
    } else if (/termurah|paling murah/.test(q)) {
      maxBudget = 675000;
    }

    const matched = PRODUCTS.filter((p) => p.price <= maxBudget).sort((a, b) => a.price - b.price);
    return {
      intent: `BQ-03 · Filter Budget (≤ ${formatRupiah(maxBudget)})`,
      text: `Ditemukan ${matched.length} produk di bawah ${formatRupiah(maxBudget)} (harga katalog mulai Rp 625.000 untuk kategori Blus hingga Rp 1.575.000):`,
      recommendations: matched.slice(0, 3),
    };
  }

  // BQ-05: Pencarian Berdasarkan Bahan
  if (/bahan|kain|adem|panas|katun|duchess|organza|satin|kualitas/.test(q)) {
    let matched = PRODUCTS;
    if (q.includes('organza')) matched = PRODUCTS.filter((p) => p.material.toLowerCase().includes('organza'));
    else if (q.includes('duchess')) matched = PRODUCTS.filter((p) => p.material.toLowerCase().includes('duchess'));
    else matched = PRODUCTS.filter((p) => p.material.toLowerCase().includes('katun'));

    return {
      intent: 'BQ-05 · Pencarian Bahan & Kualitas',
      text: `Katalog kami menyediakan bahan Katun (29 produk, adem untuk harian), Duchess & Satin Duchess (berkilau lembut untuk acara formal), serta Organza bordir. ${BRAND_KNOWLEDGE.qualityProcess}`,
      recommendations: matched.slice(0, 3),
    };
  }

  // BQ-06: Pencarian Berdasarkan Motif
  if (/motif|parang|buketan|lereng|sido mukti|sogan|bunga|floral|stripe|origami|gajah/.test(q)) {
    const keywords = ['parang', 'buketan', 'lereng', 'sido mukti', 'sogan', 'bunga', 'floral', 'stripe', 'origami', 'gajah'];
    const foundKw = keywords.find((k) => q.includes(k));
    const matched = foundKw
      ? PRODUCTS.filter((p) => p.motif.toLowerCase().includes(foundKw))
      : PRODUCTS.filter((p) => /parang|sido mukti|buketan|sogan/i.test(p.motif));

    return {
      intent: 'BQ-06 · Pencarian Motif Batik',
      text: `Batik Tjah Ayoe menyediakan motif tradisional Jawa (Parang, Lereng, Sido Mukti, Buketan, Sogan), motif floral/bunga, hingga motif kontemporer (Stripe, Origami, Figur Gajah). Berikut pilihan yang sesuai:`,
      recommendations: matched.slice(0, 3),
    };
  }

  // BQ-07: Pencarian Berdasarkan Warna
  if (/warna|navy|pink|maroon|merah|hitam|biru|sage|hijau|coklat|cream|copper|abu/.test(q)) {
    const colors = ['navy', 'pink', 'maroon', 'merah', 'hitam', 'biru', 'sage', 'hijau', 'coklat', 'cream', 'copper', 'abu'];
    const foundColor = colors.find((c) => q.includes(c));
    const matched = foundColor
      ? PRODUCTS.filter((p) => p.color.toLowerCase().includes(foundColor))
      : PRODUCTS.filter((p) => /coklat|cream|copper|sage/i.test(p.color));

    return {
      intent: 'BQ-07 · Pencarian Warna',
      text: `Berikut pilihan produk dengan nuansa warna ${foundColor || 'earth tone & pesisir'} yang tersedia di katalog kami:`,
      recommendations: matched.slice(0, 3),
    };
  }

  // BQ-08: Pencarian Berdasarkan Occasion
  if (/kondangan|kantor|kerja|kasual|hangout|semi formal|formal|acara/.test(q)) {
    let matched = PRODUCTS;
    if (/kondangan|formal/.test(q) && !/semi/.test(q)) {
      matched = PRODUCTS.filter((p) => p.occasions.includes('Formal / Kondangan'));
    } else if (/kantor|kerja|semi/.test(q)) {
      matched = PRODUCTS.filter((p) => p.occasions.includes('Semi Formal / Kantor'));
    } else {
      matched = PRODUCTS.filter((p) => p.occasions.includes('Kasual'));
    }

    return {
      intent: 'BQ-08 · Rekomendasi Occasion',
      text: `Untuk kebutuhan acara tersebut, berikut rekomendasi outfit Batik Tjah Ayoe yang nyaman dipakai seharian:`,
      recommendations: matched.slice(0, 3),
    };
  }

  // BQ-09: Koleksi Khusus (Sekar Ayu & Vienna)
  if (/koleksi|sekar ayu|vienna|baru|hits/.test(q)) {
    const special = PRODUCTS.filter((p) => p.collection === 'Sekar Ayu' || p.collection === 'Vienna');
    return {
      intent: 'BQ-09 · Koleksi Khusus (Sekar Ayu & Vienna)',
      text: `Kami memiliki koleksi khusus **Sekar Ayu** (motif stripe garis modern dengan aplikasi batik) dan **Vienna** (Long Vest Outer bergaya minimalis dengan motif Batik Encim):`,
      recommendations: special.slice(0, 3),
    };
  }

  // BQ-04: Pencarian Berdasarkan Kategori / Jenis Pakaian
  if (/blus|vest|kebaya|outer|rok|set/.test(q)) {
    const types = ['kebaya', 'vest', 'blus', 'outer', 'rok', 'set'];
    const foundType = types.find((t) => q.includes(t));
    const matched = PRODUCTS.filter(
      (p) => p.name.toLowerCase().includes(foundType) || p.category.toLowerCase().includes(foundType)
    );

    return {
      intent: `BQ-04 · Pencarian Jenis (${foundType.toUpperCase()})`,
      text: `Tersedia ${matched.length} pilihan produk pada jenis ${foundType}. Berikut 3 rekomendasi utamanya:`,
      recommendations: matched.slice(0, 3),
    };
  }

  // BQ-01: Pengenalan Brand
  if (/brand|siapa|riana|tentang|umur|usia|beda/.test(q)) {
    return {
      intent: 'BQ-01 · Pengenalan Brand',
      text: `${BRAND_KNOWLEDGE.brandIntro} ${BRAND_KNOWLEDGE.qualityProcess}`,
      recommendations: [],
    };
  }

  // BQ-02: Gambaran Umum Katalog (Default fallback jika belum spesifik)
  return {
    intent: 'BQ-02 · Eksplorasi Katalog (33 Produk)',
    text: 'Batik Tjah Ayoe memiliki 33 produk aktif dalam 5 kategori: Atasan Batik (12), Atasan (12), Set Pakaian Tradisional (5), Outer Batik (2), dan Bawahan (2) dengan harga Rp 625.000 – Rp 1.575.000. Anda bisa menanyakan budget, bahan adem, motif tertentu, atau acara yang ingin dihadiri!',
    recommendations: [PRODUCTS[0], PRODUCTS[10], PRODUCTS[24]],
  };
}