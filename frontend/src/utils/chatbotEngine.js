import { BRAND_KNOWLEDGE } from '../data/faq';
import { formatRupiah, PRODUCTS } from '../data/products';

function getGarmentType(product) {
  const name = (product.name || '').toLowerCase();
  const cat = (product.category || '').toLowerCase();
  if (cat.includes('set') || name.includes('one set') || name.includes('set rok') || name.includes('set kebaya')) {
    return 'Set Kebaya & Rok';
  }
  if (name.includes('kebaya')) return 'Kebaya';
  if (name.includes('vest')) return 'Vest';
  if (name.includes('outer') || name.includes('outwear')) return 'Outer';
  if (name.includes('rok') || cat.includes('bawahan')) return 'Rok';
  return 'Blus';
}

function findSimilarProducts(targetProduct, { cheaperOnly = false, limit = 4 } = {}) {
  const minPrice = targetProduct.price * 0.75;
  const maxPrice = targetProduct.price * 1.25;
  const targetType = getGarmentType(targetProduct);

  return PRODUCTS.filter((p) => {
    if (p.id === targetProduct.id) return false;
    if (cheaperOnly && p.price >= targetProduct.price) return false;
    return true;
  })
    .map((p) => {
      let score = 0;
      const reasons = [];

      if (getGarmentType(p) === targetType) {
        score += 4;
        reasons.push(`sama-sama model ${targetType.toLowerCase()}`);
      } else if (p.category === targetProduct.category) {
        score += 2;
      }

      if (p.price < targetProduct.price) {
        score += 2;
        reasons.push(`lebih terjangkau (${formatRupiah(p.price)})`);
      } else if (p.price >= minPrice && p.price <= maxPrice) {
        score += 2;
        reasons.push('kisaran harga sepadan');
      }

      if (p.material === targetProduct.material) {
        score += 2;
        reasons.push(`bahan ${p.material}`);
      }

      const firstMotifWord = targetProduct.motif.toLowerCase().split(' ')[0];
      if (firstMotifWord && p.motif.toLowerCase().includes(firstMotifWord)) {
        score += 1;
        reasons.push(`nuansa motif ${p.motif}`);
      }

      const rawReason = reasons.slice(0, 3).join(', ');
      const formattedReason = rawReason
        ? rawReason.charAt(0).toUpperCase() + rawReason.slice(1)
        : 'Siluet dan karakter bahan serupa';

      return {
        product: {
          ...p,
          alasanRekomendasi: formattedReason,
        },
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.product);
}

export function generateBotResponse(rawQuery) {
  const q = rawQuery.toLowerCase().trim();

  // BQ-16: Out-of-scope / Anti-halusinasi (Abstain Rule)
  if (
    /luar negeri|ekspor|internasional|singapura|malaysia|loyalty|poin member|first time buyer|diskon|kode promo|voucher|promo|terjual berapa|sepatu|tas kulit|resep|cuaca|python|coding/.test(
      q
    )
  ) {
    return {
      intent: 'BQ-16 · Bantuan Admin',
      text:
        'Maaf ya, untuk informasi tersebut saat ini belum tersedia di layanan kami. ' +
        'Aku bisa bantu kamu seputar pilihan koleksi Batik Tjah Ayoe, panduan ukuran, ' +
        'cara pemesanan, hingga perawatan kain batiknya. Kalau mau tanya lebih lanjut, ' +
        'langsung chat admin kami lewat WhatsApp di 6281 3961 0577 ya.',
      recommendations: [],
    };
  }

  // BQ-15: Kebijakan Retur & Komplain
  if (/retur|tukar|nuker|komplain|unboxing|rusak|cacat|tidak sesuai|ga sesuai|nggak sesuai/.test(q)) {
    return {
      intent: 'BQ-15 · Kebijakan Penukaran',
      text: BRAND_KNOWLEDGE.returnPolicy,
      recommendations: [],
    };
  }

  // BQ-14: Panduan Perawatan Produk
  if (/cuci|nyuci|mesin cuci|rendam|lerak|setrika|jemur|rawat|ngerawat|simpan/.test(q)) {
    return {
      intent: 'BQ-14 · Cara Perawatan Batik',
      text: BRAND_KNOWLEDGE.careGuide,
      recommendations: [],
    };
  }

  // BQ-13: Cara Membeli, COD, Cicilan & Showroom
  if (/beli|pesan|pesen|order|checkout|bayar|cod|cicilan|transfer|shopee|ig|instagram|toko|offline|outlet|gerai|showroom|alamat|kirim dari/.test(q)) {
    return {
      intent: 'BQ-13 · Info Pemesanan',
      text:
        'Kamu bisa memesan koleksi Batik Tjah Ayoe lewat beberapa pilihan berikut:\n\n' +
        '• **Online:** Shopee resmi **@batik.tjahayoe** (tersedia fitur COD-Cek Dulu, transfer bank, serta cicilan 0% hingga 24x), Instagram **@batik.tjahayoe**, atau chat langsung ke WhatsApp admin di **6281 3961 0577**. Semua pesanan online dikirim dari Kota Tangerang Selatan.\n' +
        '• **Offline (Showroom & Gerai):** Kunjungi showroom pusat kami di Bintaro dan Solo, atau temukan koleksi kami di Sarinah Thamrin Lt. 1, Metro/SOGO Pondok Indah Mall, Plaza Indonesia, Grand Indonesia, serta SOGO Tunjungan Plaza Surabaya.\n\n' +
        'Mau dibantu cek stok atau langsung terhubung ke admin untuk pemesanan?',
      recommendations: [],
    };
  }

  // BQ-12: Informasi Size Chart Detail (cm) & Custom Size
  if (/size|ukuran|lingkar dada|ld|bahu|pinggang|custom|jumbo|all size/.test(q)) {
    return {
      intent: 'BQ-12 · Panduan Ukuran',
      text: BRAND_KNOWLEDGE.sizeChart,
      recommendations: PRODUCTS.filter((p) => /custom|request by po|all size/i.test(p.size)).slice(0, 3),
      note: 'Untuk koleksi berstatus Pre-Order, kamu juga bisa mengajukan ukuran custom sebelum proses jahit dimulai.',
    };
  }

  // BQ-11: Rekomendasi Alternatif / Mirip
  if (/alternatif|mirip|serupa|pengganti|kalau habis|motif beda/.test(q)) {
    const anchor =
      PRODUCTS.find((p) => q.includes('kebaya') && p.name.toLowerCase().includes('kebaya')) ||
      PRODUCTS.find((p) => q.includes('vest') && p.name.toLowerCase().includes('vest')) ||
      PRODUCTS.find((p) => q.includes('blus') && p.name.toLowerCase().includes('blus')) ||
      PRODUCTS.find((p) => q.includes('outer') && p.name.toLowerCase().includes('outer')) ||
      PRODUCTS[10]; // Kebaya Janggan Motif Parang (Rp 975.000)

    const wantsCheaper = /lebih murah|terjangkau|hemat|di bawah/.test(q);
    const alternatives = findSimilarProducts(anchor, { cheaperOnly: wantsCheaper, limit: 4 });

    return {
      intent: 'BQ-11 · Rekomendasi Serupa',
      text: wantsCheaper
        ? `Kalau **${anchor.name}** (${formatRupiah(anchor.price)}) lagi habis, ini beberapa pilihan model senada dengan harga yang lebih terjangkau buat kamu:`
        : `Kalau **${anchor.name}** (${formatRupiah(anchor.price)}) lagi kosong, ini beberapa alternatif yang paling mirip dari segi siluet dan karakter bahannya:`,
      recommendations: alternatives,
      note: null,
    };
  }

  // BQ-10: Ketersediaan Stok & Pre-Order
  if (/stok|ready|pre-order|preorder|\bpo\b|berapa lama/.test(q)) {
    const readyItems = PRODUCTS.filter((p) => !p.isPreOrder).slice(0, 3);
    return {
      intent: 'BQ-10 · Info Stok & Pre-Order',
      text: `${BRAND_KNOWLEDGE.preOrderInfo} Beberapa koleksi siap kirim langsung dari Tangerang Selatan, sementara koleksi lainnya dibuat khusus melalui Pre-Order 21 hari kerja.`,
      recommendations: readyItems,
      note: 'Pilihan di atas berstatus Ready Stock dan siap dikirim segera.',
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
      intent: `BQ-03 · Pilihan Sesuai Budget`,
      text:
        matched.length > 0
          ? `Untuk kisaran di bawah ${formatRupiah(maxBudget)}, ada ${matched.length} pilihan koleksi Batik Tjah Ayoe yang bisa kamu pertimbangkan. Ini beberapa yang paling pas:`
          : `Saat ini koleksi Batik Tjah Ayoe dimulai dari Rp 625.000 untuk seri blus katun. Kamu bisa sesuaikan kembali kisaran budgetnya ya.`,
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
      intent: 'BQ-05 · Rekomendasi Bahan',
      text: `Kami menggunakan bahan Katun yang ringan dan adem untuk dipakai seharian, Duchess dan Satin Duchess dengan kilau lembut untuk acara spesial, serta Organza bordir yang elegan. ${BRAND_KNOWLEDGE.qualityProcess}`,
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
      intent: 'BQ-06 · Pilihan Motif Batik',
      text: `Koleksi Batik Tjah Ayoe memadukan motif klasik Jawa seperti Parang, Lereng, Sido Mukti, Buketan, dan Sogan dengan sentuhan motif modern seperti Stripe, Origami, hingga Figur Gajah. Ini beberapa pilihan yang cocok buatmu:`,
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
      intent: 'BQ-07 · Pilihan Nuansa Warna',
      text: `Ini beberapa koleksi Batik Tjah Ayoe dengan nuansa warna ${foundColor || 'earth tone dan biru pesisir'} yang manis dipadupadankan:`,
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
      intent: 'BQ-08 · Inspirasi Gaya & Acara',
      text: `Untuk acara tersebut, ini rekomendasi busana Batik Tjah Ayoe yang potongannya rapi sekaligus tetap nyaman dipakai seharian:`,
      recommendations: matched.slice(0, 3),
    };
  }

  // BQ-09: Koleksi Khusus (Sekar Ayu & Vienna)
  if (/koleksi|sekar ayu|vienna|baru|hits/.test(q)) {
    const special = PRODUCTS.filter((p) => p.collection === 'Sekar Ayu' || p.collection === 'Vienna');
    return {
      intent: 'BQ-09 · Koleksi Spesial',
      text: `Kami punya dua lini spesial yang jadi favorit, yaitu **Sekar Ayu** dengan perpaduan motif garis modern dan aplikasi batik, serta **Vienna** berupa Long Vest Outer minimalis bermotif Batik Encim:`,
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
      intent: 'BQ-04 · Pilihan Model Busana',
      text: `Ada ${matched.length} pilihan koleksi model ${foundType} di katalog kami. Ini tiga rekomendasi utama yang bisa kamu lihat detailnya:`,
      recommendations: matched.slice(0, 3),
    };
  }

  // BQ-01: Pengenalan Brand
  if (/brand|siapa|riana|tentang|umur|usia|beda/.test(q)) {
    return {
      intent: 'BQ-01 · Tentang Batik Tjah Ayoe',
      text: `${BRAND_KNOWLEDGE.brandIntro} ${BRAND_KNOWLEDGE.qualityProcess}`,
      recommendations: [],
    };
  }

  // BQ-02: Gambaran Umum Katalog (Default fallback jika belum spesifik)
  return {
    intent: 'BQ-02 · Eksplorasi Koleksi',
    text: 'Koleksi Batik Tjah Ayoe menghadirkan ragam Blus, Vest, Kebaya, Outer, Rok, hingga Set Pakaian Tradisional dengan kisaran harga Rp 625.000 sampai Rp 1.575.000. Kamu bisa ceritakan acara yang mau dihadiri, kisaran budget, atau warna favoritmu supaya aku pilihkan yang paling pas!',
    recommendations: [PRODUCTS[0], PRODUCTS[10], PRODUCTS[24]],
  };
}