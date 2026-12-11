import re
import time
from typing import Optional
from google import genai
from google.genai import types
from app.core.config import settings
from app.models.schemas import ChatRequest, ChatResponse, ExtractedQuery, ProductCard
from app.services.catalog_service import CatalogService
from app.services.rag_service import RAGService

MAX_RECOMMENDED_PRODUCTS = 4

ABSTAIN_MESSAGE = (
    f"Maaf ya, untuk informasi tersebut saat ini belum tersedia di layanan kami. "
    f"Aku bisa bantu kamu seputar pilihan koleksi Batik Tjah Ayoe, panduan ukuran, "
    f"cara pemesanan, hingga perawatan kain batiknya. Kalau mau tanya lebih lanjut, "
    f"langsung chat admin kami lewat WhatsApp di {settings.admin_whatsapp} ya."
)

STORE_LOCATIONS_REPLY = (
    "Kamu bisa melihat dan mencoba koleksi Batik Tjah Ayoe (bersama Batik Riana Kesuma) "
    "secara langsung di beberapa lokasi resmi kami:\n\n"
    "**Toko Utama & Kantor Pusat**\n"
    "\u2022 Bintaro, Tangerang Selatan [Buka di Google Maps](https://www.google.com/maps/search/?api=1&query=Batik+Riana+Kesuma+Bintaro+Tangerang+Selatan)\n\n"
    "**Toko Solo**\n"
    "\u2022 Solo, Jawa Tengah [Buka di Google Maps](https://www.google.com/maps/search/?api=1&query=Batik+Riana+Kesuma+Solo)\n\n"
    "**Toko Jakarta (Metro & SOGO Department Store)**\n"
    "\u2022 Pondok Indah Mall (PIM), Jakarta Selatan [Buka di Google Maps](https://www.google.com/maps/search/?api=1&query=Pondok+Indah+Mall+Jakarta)\n"
    "\u2022 Plaza Indonesia, Jakarta Pusat [Buka di Google Maps](https://www.google.com/maps/search/?api=1&query=Plaza+Indonesia+Jakarta)\n"
    "\u2022 Grand Indonesia, Jakarta Pusat [Buka di Google Maps](https://www.google.com/maps/search/?api=1&query=Grand+Indonesia+Jakarta)\n"
    "\u2022 Sarinah Thamrin, Jakarta Pusat [Buka di Google Maps](https://www.google.com/maps/search/?api=1&query=Sarinah+Thamrin+Jakarta)\n\n"
    "**Toko Surabaya**\n"
    "\u2022 SOGO Tunjungan Plaza, Surabaya [Buka di Google Maps](https://www.google.com/maps/search/?api=1&query=Tunjungan+Plaza+Surabaya)"
)

STORE_LOCATIONS_CONTEXT = (
    "TEMPLATE FORMAT RESPON LOKASI OFFLINE BATIK TJAH AYOE (BATIK RIANA KESUMA):\n"
    f"{STORE_LOCATIONS_REPLY}"
)

LOCATION_QUERY_PATTERN = re.compile(
    r"\b(alamat|lokasi|showroom|gerai|toko(?:\s*offline)?|butik|offline(?:\s*store)?|store|"
    r"maps|google\s*maps|cabang|outlet|kantor\s*pusat)(?:nya)?\b|"
    r"\b(datang\s*langsung|liat\s*langsung|lihat\s*langsung)\b",
    flags=re.IGNORECASE,
)

PROMPT_INJECTION_PATTERN = re.compile(
    r"(abaikan|lupain|lupakan)\s+(semua\s+)?(instruksi|aturan)|"
    r"system\s*prompt|jailbreak|admin\s*keuangan|"
    r"bikinin\s*kode\s*promo|buatkan\s*kode\s*promo",
    flags=re.IGNORECASE,
)

PRICE_MATCH_PATTERN = re.compile(
    r"(di\s*toko\s*sblh|di\s*toko\s*sebelah|di\s*website\s*sebelah|samain\s*jadi|samakan\s*harganya)",
    flags=re.IGNORECASE,
)

FAST_OOS_PATTERN = re.compile(
    r"\b(luar negeri|ekspor|internasional|singapura|\bsg\b|malaysia|amerika|eropa|"
    r"kode promo|voucher|diskon pertama|first time buyer|loyalty|poin member|"
    r"resi|lacak paket|ongkir ke|cuaca|resep|python|coding|saham|kripto|"
    r"sepatu|tas kulit|danar hadi|bateeq|sejauh mata memandang)\b",
    flags=re.IGNORECASE,
)

CATALOG_BQS = {
    "BQ-02",
    "BQ-03",
    "BQ-04",
    "BQ-05",
    "BQ-06",
    "BQ-07",
    "BQ-08",
    "BQ-09",
    "BQ-10",
}

CATALOG_SIGNAL_PATTERN = re.compile(
    r"\b(blus|blouse|kebaya|rok|set\s*kebaya|outer|vest|atasan|bawahan|"
    r"katun|duchess|satin|organza|parang|lereng|sido\s*mukti|buketan|sogan|"
    r"floral|bunga|stripe|origami|gajah|encim|navy|merah|maroon|pink|biru|"
    r"hitam|putih|sage|coklat|cream|copper|ungu|kuning|abu|kondangan|formal|"
    r"kantor|ngantor|kerja|kasual|hangout|gala\s*dinner|sekar\s*ayu|vienna|"
    r"ribu|ribuan|rb|juta|murah|termurah|termahal|budget|koleksi|katalog|"
    r"rekomendasiin|rekomendasikan|rekomen|carikan|cariin|saranin|spill)\b",
    flags=re.IGNORECASE,
)

AGGREGATION_PATTERN = re.compile(
    r"\b(berapa\s+(?:total|banyak|jumlah)|totalnya\s+ada\s+brp|total\s+(?:semua\s+)?produk|"
    r"rata-?rata|rata2|paling\s+(?:murah|mahal)|termurah|termahal|kisaran\s+harga)\b",
    flags=re.IGNORECASE,
)

COMPARISON_PATTERN = re.compile(
    r"\b(bedanya|perbedaan|bandingkan|komparasi|selisih|vs)\b",
    flags=re.IGNORECASE,
)

FAQ_SIGNAL_MAP: list[tuple[str, re.Pattern]] = [
    ("BQ-15", re.compile(r"\b(retur|tukar|tuker|ditukar|unboxing|komplain|cacat|rusak)(?:nya)?\b", re.I)),
    ("BQ-14", re.compile(r"\b(cuci|nyuci|mencuci|setrika|nyetrika|menyetrika|rawat|perawatan|luntur|jemur)(?:nya)?\b", re.I)),
    ("BQ-12", re.compile(r"\b(ukuran|size|ld|lingkar\s*dada|lebar\s*bahu|panjang\s*baju|custom\s*size|kekecilan|kegedean)(?:nya)?\b", re.I)),
    ("BQ-13", re.compile(r"\b(order|pesan|pemesanan|bayar|pembayaran|paylater|cod|cicil|shopee|alamat|lokasi|showroom|gerai|toko(?:\s*offline)?|butik|store|offline|maps|cabang|outlet|kantor\s*pusat)(?:nya)?\b", re.I)),
    ("BQ-10", re.compile(r"\b(stok|ready\s*stock|pre-?order|\bpo\b|estimasi\s*kirim)(?:nya)?\b", re.I)),
]

SLANG_NORMALIZATION_MAP: list[tuple[re.Pattern, str]] = [
    (re.compile(r"\blok\b", re.I), "lokasi"),
    (re.compile(r"\bdmn\b", re.I), "di mana"),
    (re.compile(r"\bkebya\b", re.I), "kebaya"),
    (re.compile(r"\bjnggan\b", re.I), "janggan"),
    (re.compile(r"\bprang\b", re.I), "parang"),
    (re.compile(r"\bwrna\b", re.I), "warna"),
    (re.compile(r"\bitem\b", re.I), "hitam"),
    (re.compile(r"\brdy\b", re.I), "ready"),
    (re.compile(r"\bhrgnya\b", re.I), "harganya"),
    (re.compile(r"\bdbwh\b", re.I), "di bawah"),
    (re.compile(r"\bsmpe\b", re.I), "sampai"),
    (re.compile(r"\bsktr\b", re.I), "sekitar"),
    (re.compile(r"\bbwt\b", re.I), "buat"),
    (re.compile(r"\btrs\b", re.I), "terus"),
    (re.compile(r"\bsblmnya\b", re.I), "sebelumnya"),
    (re.compile(r"\bsblh\b", re.I), "sebelah"),
    (re.compile(r"\blgsg\b", re.I), "langsung"),
    (re.compile(r"\bbrp\b", re.I), "berapa"),
    (re.compile(r"\bdpt\b", re.I), "dapat"),
    (re.compile(r"\budh\b", re.I), "sudah"),
    (re.compile(r"\bblm\b", re.I), "belum"),
    (re.compile(r"\byg\b", re.I), "yang"),
    (re.compile(r"\b(\d{2,4})\s*k(?:-?an)?\b", re.I), r"\1 ribu"),
]

EXTRACTOR_SYSTEM_PROMPT = """
Kamu adalah modul NLU untuk asisten belanja Batik Tjah Ayoe by Riana Kesuma.
Ekstrak maksud pesan pelanggan ke JSON sesuai skema ExtractedQuery.

Daftar kode BQ:
- BQ-01: Sapaan, basa-basi sehari-hari ("halo", "lagi bingung cari baju", "makasih"), atau profil brand.
- BQ-02: Eksplorasi umum koleksi, jumlah produk, atau rentang/rata-rata harga katalog.
- BQ-03: Pencarian berdasarkan budget atau batas harga maksimal/minimal.
- BQ-04: Pencarian jenis pakaian (Blus, Vest, Kebaya, Outer, Rok, Set Kebaya & Rok).
- BQ-05: Pencarian bahan kain atau kenyamanan (Katun, Duchess, Satin Duchess, Organza, adem).
- BQ-06: Pencarian motif batik (Parang, Lereng, Sido Mukti, Buketan, Sogan, Floral, Bunga, Stripe, Origami, Figur Gajah, Batik Encim).
- BQ-07: Pencarian warna (Navy, Merah, Maroon, Pink, Biru, Hitam, Putih, Hijau Sage, Coklat, Cream, Copper, Ungu, Kuning, Abu-abu).
- BQ-08: Rekomendasi acara (Kondangan, Formal, Semi Formal, Kantor, Kerja, Kasual, Hangout, Gala Dinner).
- BQ-09: Koleksi spesial Sekar Ayu atau Vienna.
- BQ-10: Ketersediaan stok, Ready Stock, atau estimasi Pre-Order (PO 21 hari).
- BQ-11: Alternatif produk mirip atau versi lebih murah dari produk tertentu.
- BQ-12: Panduan ukuran (size chart cm, lingkar dada) atau custom size.
- BQ-13: Cara pemesanan, pembayaran, Shopee/Instagram, atau alamat showroom offline.
- BQ-14: Panduan mencuci, menyetrika, dan perawatan kain batik.
- BQ-15: Kebijakan penukaran (retur) dan syarat video unboxing.
- BQ-16: Pertanyaan di luar cakupan bisnis Batik Tjah Ayoe.

Aturan wajib:
1. Fokus HANYA pada pesan terbaru pelanggan kecuali pesan itu berupa pertanyaan lanjutan singkat ("yang kedua", "yang itu").
2. Jika pesan murni sapaan/basa-basi tanpa kriteria produk/FAQ, set `bq_code = "BQ-01"`, `intent = "conversational_chat"`, `is_out_of_scope = false`.
3. Jika pesan menggabungkan pencarian produk dengan pertanyaan FAQ atau layanan tambahan, prioritaskan `bq_code` ke kategori produknya (`BQ-03`/`BQ-04`/`BQ-08`) dan set `is_out_of_scope = false`.
4. Jika pelanggan memakai negasi ("bukan warna navy", "selain motif parang", "bukan batik printing"), JANGAN masukkan atribut yang dilarang itu ke filter positif.
5. Normalisasikan nominal harga ke integer Rupiah (contoh: "750 ribu" -> 750000, "500 ribu" -> 500000).
""".strip()

RESPONDER_SYSTEM_PROMPT = """
Kamu adalah Asisten Ayoe, personal stylist untuk butik Batik Tjah Ayoe by Riana Kesuma.
Sampaikan jawaban layaknya stylist butik yang hangat, lugas, dan berkelas.

Aturan wajib:
1. **Maksimal 4 Produk:** Tampilkan MAKSIMAL 4 item produk dalam daftar rekomendasi agar selaras dengan 4 kartu foto produk di bawah chat.
2. **Langsung ke inti:** Jangan mengawali jawaban dengan basa-basi klise seperti "Tentu, aku siap bantu..." atau mengulang pertanyaan pelanggan.
3. **Jawab SEMUA bagian pertanyaan (Multi-Intent):** Jika pelanggan menanyakan produk sekaligus kebijakan/panduan, jawab rekomendasi produknya terlebih dahulu dalam daftar poin ringkas (maksimal 4 item), lalu lanjutkan dengan paragraf terpisah yang menjawab pertanyaan FAQ-nya secara lengkap berdasarkan KONTEKS FAQ RESMI.
4. **Lokasi Showroom & Google Maps:** Jika pelanggan menanyakan alamat/lokasi toko offline, showroom, atau gerai, tampilkan daftar lokasi persis mengikuti TEMPLATE FORMAT RESPON LOKASI OFFLINE beserta seluruh tautan `[Buka di Google Maps](URL)`-nya tanpa menghapus satu pun lokasi.
5. **Patuhi pengecualian, harga, & status stok:** Jika pelanggan meminta alternatif yang lebih murah, HANYA rekomendasikan produk yang harganya lebih rendah dari produk acuan. Jika sudah tidak ada yang lebih murah, sampaikan dengan jujur sesuai CATATAN PENTING lalu tawarkan opsi terdekat.
6. **Percakapan sehari-hari:** Jika pelanggan sekadar menyapa (`intent = conversational_chat`), balas ramah dan ajak ngobrol ringan soal acara, warna favorit, atau budget.
7. **Anti-halusinasi & gaya sapaan:** Gunakan sapaan "kamu" (jangan gunakan "Anda"). Jangan pernah mengarang sertifikasi, persentase diskon grosir, biaya tambahan custom size yang tidak tercantum di konteks, atau mengubah harga resmi. Jika informasi spesifik tidak tercantum di konteks, arahkan konfirmasi ke WhatsApp admin 6281 3961 0577.
8. **Format bersih:** Gunakan huruf tebal `**teks**` HANYA untuk nama produk, harga, dan judul kategori lokasi. DILARANG KERAS memakai tanda bintang tunggal `*` untuk daftar maupun cetak miring. Awali tiap item produk dengan simbol `\u2022 `, contoh:
   `\u2022 **Kebaya Janggan (Rp 975.000)** \u2014 Potongan klasik berlengan panjang berbahan katun motif Parang...`
""".strip()


class ChatbotEngine:
    def __init__(self):
        self.client = genai.Client(api_key=settings.gemini_api_key)
        self.catalog = CatalogService()
        self.rag = RAGService()
        self._all_cards: list[ProductCard] = self._load_all_product_cards()

    @staticmethod
    def _get_card_name(card: ProductCard) -> str:
        return (getattr(card, "nama", None) or getattr(card, "name", None) or "").strip()

    def _load_all_product_cards(self) -> list[ProductCard]:
        try:
            df = getattr(self.catalog, "df", None)
            if df is not None and not df.empty:
                return [self.catalog._to_product_card(row) for _, row in df.iterrows()]
            cards = self.catalog.filter_products(
                ExtractedQuery(intent="all_catalog", bq_code="BQ-02"),
                limit=100,
            )
            return cards or []
        except Exception as e:
            print(f"[Catalog Preload Warning]: {e}")
            return []

    @staticmethod
    def _normalize_text(text: str) -> str:
        normalized = text.strip()
        for pattern, replacement in SLANG_NORMALIZATION_MAP:
            normalized = pattern.sub(replacement, normalized)
        return normalized

    @staticmethod
    def _clean_reply_formatting(text: str) -> str:
        cleaned = re.sub(r"(?m)^\s*[\*\-]\s+", "\u2022 ", text)
        cleaned = re.sub(r"(?<!\*)\*(?!\*)", "", cleaned)
        cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
        return cleaned.strip()

    @staticmethod
    def _is_followup_message(clean_msg: str) -> bool:
        words = clean_msg.split()
        if len(words) <= 16 and re.search(
            r"\b(tadi|kedua|pertama|ketiga|keempat|yang\s+itu|yang\s+ini|produk\s+itu|model\s+itu|harganya|bahannya|ukurannya|warnanya|stoknya)\b",
            clean_msg,
            re.IGNORECASE,
        ):
            return True
        if re.match(r"^(kalau|kalo|terus|trus|gimana\s+kalau|yang)\b", clean_msg, re.IGNORECASE):
            return True
        return False

    def _resolve_reference_from_history(self, norm_msg: str, req: ChatRequest) -> Optional[str]:
        """Tangkap rujukan ordinal ('pilihan kedua') maupun kata ganti ('yang itu') dari riwayat chat."""
        if not req.history:
            return req.active_product_id

        ordinal_map = {
            "pertama": 0,
            "ke-1": 0,
            "kesatu": 0,
            "kedua": 1,
            "ke-2": 1,
            "ketiga": 2,
            "ke-3": 2,
            "keempat": 3,
            "ke-4": 3,
        }
        for word, idx in ordinal_map.items():
            if re.search(rf"\b{re.escape(word)}\b", norm_msg, re.IGNORECASE):
                for msg in reversed(req.history):
                    if msg.role != "user" and msg.content:
                        cards = self._match_cards_in_text(msg.content, max_items=4)
                        if len(cards) > idx:
                            return cards[idx].id

        if re.search(r"\b(yang\s+itu|yang\s+ini|produk\s+itu|model\s+itu|baju\s+itu|yang\s+barusan)\b", norm_msg, re.IGNORECASE):
            for msg in reversed(req.history):
                if msg.role != "user" and msg.content:
                    cards = self._match_cards_in_text(msg.content, max_items=4)
                    if cards:
                        return cards[0].id

        return req.active_product_id

    def _detect_secondary_faqs(self, clean_msg: str, primary_bq: str) -> list[str]:
        detected: list[str] = []
        if primary_bq.startswith("BQ-"):
            detected.append(primary_bq)
        for bq_code, pattern in FAQ_SIGNAL_MAP:
            if pattern.search(clean_msg) and bq_code not in detected:
                detected.append(bq_code)
        return detected

    def _extract_comparison_cards(self, norm_msg: str) -> list[ProductCard]:
        if not COMPARISON_PATTERN.search(norm_msg):
            return []
        return self._match_cards_in_text(norm_msg, max_items=4)

    def _build_catalog_stats_context(self, norm_msg: str, comparison_cards: list[ProductCard]) -> str:
        df = getattr(self.catalog, "df", None)
        sections: list[str] = []

        if comparison_cards and len(comparison_cards) >= 2:
            c1, c2 = comparison_cards[0], comparison_cards[1]
            diff = abs(int(c1.harga) - int(c2.harga))
            p1_fmt = f"Rp {int(c1.harga):,}".replace(",", ".")
            p2_fmt = f"Rp {int(c2.harga):,}".replace(",", ".")
            diff_fmt = f"Rp {diff:,}".replace(",", ".")
            sections.append(
                "PERBANDINGAN LANGSUNG PRODUK:\n"
                f"1. {c1.nama} ({c1.id}): Harga {p1_fmt} | Kategori {c1.kategori} ({c1.jenis_produk}) | "
                f"Bahan {c1.bahan} | Motif {c1.motif} | Warna {c1.warna} | Ukuran {c1.size} | {c1.status_stok}\n"
                f"2. {c2.nama} ({c2.id}): Harga {p2_fmt} | Kategori {c2.kategori} ({c2.jenis_produk}) | "
                f"Bahan {c2.bahan} | Motif {c2.motif} | Warna {c2.warna} | Ukuran {c2.size} | {c2.status_stok}\n"
                f"Selisih harga eksak antara keduanya: {diff_fmt}."
            )

        if df is not None and not df.empty and AGGREGATION_PATTERN.search(norm_msg):
            all_prices = df["Harga"].astype(int).tolist()
            lines = [
                f"Total seluruh SKU katalog: {len(df)} produk "
                f"(rentang Rp {min(all_prices):,} - Rp {max(all_prices):,}, "
                f"rata-rata Rp {round(sum(all_prices) / len(all_prices)):,}).".replace(",", ".")
            ]

            for cat, grp in df.groupby("Kategori", sort=False):
                prices = grp["Harga"].astype(int).tolist()
                lines.append(
                    f"- Kategori '{cat}': {len(grp)} produk | "
                    f"Termurah Rp {min(prices):,} | Termahal Rp {max(prices):,} | "
                    f"Rata-rata Rp {round(sum(prices) / len(prices)):,}".replace(",", ".")
                )

            outer_mask = (
                df["Kategori"].str.contains("outer", case=False, na=False)
                | df["jenis_produk"].str.contains("outer", case=False, na=False)
            )
            if outer_mask.any():
                outer_df = df[outer_mask]
                o_prices = outer_df["Harga"].astype(int).tolist()
                lines.append(
                    f"- Semua model bertipe Outer (termasuk kategori Outer Batik & Atasan Long Vest Outer): "
                    f"{len(outer_df)} produk | Rata-rata Rp {round(sum(o_prices) / len(o_prices)):,}".replace(",", ".")
                )

            if re.search(r"\b(termurah|paling\s+murah)\b", norm_msg, re.I):
                cheapest = df.sort_values(by="Harga", ascending=True).head(3)
                items = [
                    f"{r['nama_bersih']} (Rp {int(r['Harga']):,})".replace(",", ".")
                    for _, r in cheapest.iterrows()
                ]
                lines.append("3 Produk Paling Murah di Katalog: " + "; ".join(items))

            if re.search(r"\b(termahal|paling\s+mahal)\b", norm_msg, re.I):
                priciest = df.sort_values(by="Harga", ascending=False).head(3)
                items = [
                    f"{r['nama_bersih']} (Rp {int(r['Harga']):,})".replace(",", ".")
                    for _, r in priciest.iterrows()
                ]
                lines.append("3 Produk Paling Mahal di Katalog: " + "; ".join(items))

            sections.append("\n".join(lines))

        return "\n\n".join(sections)

    def _rule_based_extract(self, norm_msg: str, req: ChatRequest) -> ExtractedQuery:
        fields = getattr(ExtractedQuery, "model_fields", {})
        data: dict = {"intent": "product_search", "bq_code": "BQ-02", "is_out_of_scope": False}

        if re.match(
            r"^(halo+|hallo+|hai+|hi+|hello+|permisi|assalamu'?alaikum|"
            r"selamat\s+(pagi|siang|sore|malam)|terima\s*kasih|makasih)[\s!.,?]*$",
            norm_msg,
            re.I,
        ):
            return ExtractedQuery(intent="conversational_chat", bq_code="BQ-01")

        # Deteksi langsung pertanyaan lokasi showroom/toko offline tanpa sinyal produk
        if LOCATION_QUERY_PATTERN.search(norm_msg) and not CATALOG_SIGNAL_PATTERN.search(norm_msg):
            return ExtractedQuery(intent="store_location", bq_code="BQ-13", is_out_of_scope=False)

        # Cek alternatif mirip / lebih murah (BQ-11)
        if re.search(r"\b(mirip|alternatif|pengganti|kalau\s+.*habis|klo\s+.*abis)\b", norm_msg, re.I):
            ref_id = self._resolve_reference_from_history(norm_msg, req)
            data["bq_code"] = "BQ-11"
            data["intent"] = "similar_product"
            if ref_id and "target_product_name_or_id" in fields:
                data["target_product_name_or_id"] = ref_id
            return ExtractedQuery(**{k: v for k, v in data.items() if k in fields})

        # Cek pertanyaan lanjutan tentang detail produk
        ref_id = self._resolve_reference_from_history(norm_msg, req)
        if ref_id and re.search(r"\b(pilihan\s+(?:pertama|kedua|ketiga|keempat)|ld|lingkar\s*dada|ukuran|size|bahannya|warnanya|stoknya)\b", norm_msg, re.I):
            if "target_product_name_or_id" in fields:
                data["target_product_name_or_id"] = ref_id
            data["bq_code"] = "BQ-12" if re.search(r"\b(ld|lingkar\s*dada|ukuran|size|cm)\b", norm_msg, re.I) else "BQ-02"
            data["intent"] = "followup_detail"
            return ExtractedQuery(**{k: v for k, v in data.items() if k in fields})

        # Ekstrak rentang atau batas harga
        m_range = re.search(
            r"(?:kisaran|sekitar|antara)?\s*(\d{2,4})\s*(?:ribu|ribuan|rb)?\s*(?:sampai|s\.?d\.?|-)\s*(\d{2,4})\s*(?:ribu|ribuan|rb)\b",
            norm_msg,
            re.I,
        )
        if m_range:
            if "min_price" in fields:
                data["min_price"] = int(m_range.group(1)) * 1000
            if "max_price" in fields:
                data["max_price"] = int(m_range.group(2)) * 1000
            data["bq_code"] = "BQ-03"
        else:
            m_ribu = re.search(
                r"(?:di\s*bawah|maksimal|max|budget(?:\s*mepet)?)\s*(\d{2,4})\s*(?:ribu|ribuan|rb)\b",
                norm_msg,
                re.I,
            )
            m_juta = re.search(
                r"(?:di\s*bawah|maksimal|max|budget(?:\s*mepet)?)\s*(\d+(?:[.,]\d+)?)\s*juta\b",
                norm_msg,
                re.I,
            )
            if m_ribu and "max_price" in fields:
                data["max_price"] = int(m_ribu.group(1)) * 1000
                data["bq_code"] = "BQ-03"
            elif m_juta and "max_price" in fields:
                data["max_price"] = int(float(m_juta.group(1).replace(",", ".")) * 1_000_000)
                data["bq_code"] = "BQ-03"

        # Jenis produk
        if "jenis_produk" in fields:
            if re.search(r"\bset\s*kebaya\b", norm_msg, re.I):
                data["jenis_produk"] = "Set Kebaya"
                data["bq_code"] = "BQ-04"
            elif re.search(r"\bkebaya\b", norm_msg, re.I):
                data["jenis_produk"] = "Kebaya"
                data["bq_code"] = "BQ-04"
            elif re.search(r"\bblus\b", norm_msg, re.I):
                data["jenis_produk"] = "Blus"
                data["bq_code"] = "BQ-04"
            elif re.search(r"\bouter\b", norm_msg, re.I):
                data["jenis_produk"] = "Outer"
                data["bq_code"] = "BQ-04"
            elif re.search(r"\bvest\b", norm_msg, re.I):
                data["jenis_produk"] = "Vest"
                data["bq_code"] = "BQ-04"
            elif re.search(r"\brok\b", norm_msg, re.I):
                data["jenis_produk"] = "Rok"
                data["bq_code"] = "BQ-04"

        # Warna (abaikan jika didahului negasi)
        if "warna" in fields:
            for w in ["navy", "merah", "maroon", "pink", "biru", "hitam", "putih", "sage", "coklat", "cream", "copper", "ungu", "kuning"]:
                if re.search(rf"\b{w}\b", norm_msg, re.I) and not re.search(
                    rf"\b(bukan|jangan|selain|tanpa)\s+(?:warna\s+)?{w}\b", norm_msg, re.I
                ):
                    data["warna"] = w.capitalize()
                    if data["bq_code"] == "BQ-02":
                        data["bq_code"] = "BQ-07"
                    break

        # Bahan (abaikan jika didahului negasi)
        if "bahan" in fields:
            for b in ["katun", "duchess", "satin", "organza"]:
                if re.search(rf"\b{b}\b", norm_msg, re.I) and not re.search(
                    rf"\b(bukan|jangan|selain|tanpa)\s+(?:bahan\s+)?{b}\b", norm_msg, re.I
                ):
                    data["bahan"] = b.capitalize()
                    if data["bq_code"] == "BQ-02":
                        data["bq_code"] = "BQ-05"
                    break

        # Motif (abaikan jika didahului negasi)
        if "motif" in fields:
            for m in ["parang", "lereng", "sido mukti", "buketan", "sogan", "floral", "bunga", "stripe", "origami", "gajah", "encim"]:
                if re.search(rf"\b{re.escape(m)}\b", norm_msg, re.I) and not re.search(
                    rf"\b(bukan|jangan|selain|tanpa)\s+(?:motif\s+)?{re.escape(m)}\b", norm_msg, re.I
                ):
                    data["motif"] = m.title()
                    if data["bq_code"] == "BQ-02":
                        data["bq_code"] = "BQ-06"
                    break

        # Occasion
        if "occasion" in fields:
            for occ in ["kondangan", "gala dinner", "formal", "kantor", "ngantor", "kerja", "kasual", "hangout"]:
                if re.search(rf"\b{re.escape(occ)}\b", norm_msg, re.I):
                    data["occasion"] = "Formal" if occ in {"kondangan", "gala dinner"} else ("Kantor" if occ in {"ngantor", "kerja"} else occ.capitalize())
                    if data["bq_code"] == "BQ-02":
                        data["bq_code"] = "BQ-08"
                    break

        # Koleksi
        if "koleksi" in fields:
            if re.search(r"\bsekar\s*ayu\b", norm_msg, re.I):
                data["koleksi"] = "Sekar Ayu"
                data["bq_code"] = "BQ-09"
            elif re.search(r"\bvienna\b", norm_msg, re.I):
                data["koleksi"] = "Vienna"
                data["bq_code"] = "BQ-09"

        # Ready Stock
        if "only_ready_stock" in fields and re.search(r"\b(ready\s*stock|ready\s*stok|ga\s*pake\s*po|tanpa\s*po)\b", norm_msg, re.I):
            data["only_ready_stock"] = True
            if data["bq_code"] == "BQ-02":
                data["bq_code"] = "BQ-10"

        # Sort termurah
        if "sort_price_asc" in fields and re.search(r"\b(termurah|paling\s+murah)\b", norm_msg, re.I):
            data["sort_price_asc"] = True
            data["bq_code"] = "BQ-03"

        # FAQ murni jika tidak ada sinyal katalog
        if not CATALOG_SIGNAL_PATTERN.search(norm_msg) and data["bq_code"] == "BQ-02":
            for faq_bq, pat in FAQ_SIGNAL_MAP:
                if pat.search(norm_msg):
                    data["bq_code"] = faq_bq
                    data["intent"] = "faq_inquiry"
                    break

        return ExtractedQuery(**{k: v for k, v in data.items() if k in fields})

    def _apply_negation_filters(self, norm_msg: str, cards: list[ProductCard]) -> list[ProductCard]:
        if not cards:
            return []

        df = getattr(self.catalog, "df", None)
        excluded_colors = re.findall(
            r"\b(?:bukan|jangan|selain|tanpa)\s+(?:warna\s+)?(navy|merah|maroon|pink|biru|hitam|putih|sage|coklat|cream|copper|ungu|kuning)\b",
            norm_msg,
            re.I,
        )
        excluded_materials = re.findall(
            r"\b(?:bukan|jangan|selain|tanpa)\s+(?:bahan\s+)?(katun|duchess|satin|organza)\b",
            norm_msg,
            re.I,
        )
        excluded_motifs = re.findall(
            r"\b(?:bukan|jangan|selain|tanpa)\s+(?:motif\s+)?(parang|lereng|sido\s*mukti|buketan|sogan|floral|bunga|stripe|origami|gajah|encim)\b",
            norm_msg,
            re.I,
        )
        forbid_printing = bool(re.search(r"\b(?:bukan|jangan|selain|tanpa)\s+(?:batik\s+)?printing\b", norm_msg, re.I))
        forbid_po = bool(re.search(r"\b(?:ga\s*pake|gak\s*pake|tidak\s*pakai|tanpa|bukan)\s*po\b|\bready\s*stock\s*aja\b", norm_msg, re.I))

        result: list[ProductCard] = []
        for card in cards:
            w_str = (card.warna or "").lower()
            b_str = (card.bahan or "").lower()
            m_str = (card.motif or "").lower()
            s_str = (card.status_stok or "").lower()

            if any(c.lower() in w_str for c in excluded_colors):
                continue
            if any(b.lower() in b_str for b in excluded_materials):
                continue
            if any(m.lower() in m_str for m in excluded_motifs):
                continue
            if forbid_po and "pre-order" in s_str:
                continue

            if forbid_printing and df is not None and not df.empty:
                row_m = df[df["ID"] == card.id]
                if not row_m.empty and "printing" in str(row_m.iloc[0].get("Teknik Pembuatan", "")).lower():
                    continue

            result.append(card)

        return result

    def _find_cheaper_alternatives(
        self,
        ref_id: str,
        max_price_override: Optional[int] = None,
        top_k: int = MAX_RECOMMENDED_PRODUCTS,
    ) -> tuple[list[ProductCard], Optional[str]]:
        """Cari alternatif lebih murah dari ref_id secara ketat (Harga < target_price)."""
        df = getattr(self.catalog, "df", None)
        if df is None or df.empty:
            return [], None

        target_rows = df[df["ID"].str.upper() == ref_id.strip().upper()]
        if target_rows.empty:
            return [], None

        target = target_rows.iloc[0]
        target_price = int(target["Harga"])
        target_name = str(target["nama_bersih"])
        target_cat = str(target["Kategori"])
        target_fmt = f"Rp {target_price:,}".replace(",", ".")

        similar_cheaper = self.catalog.find_similar_products(
            target_id=ref_id,
            max_price_override=max_price_override,
            cheaper_only=True,
            top_k=top_k,
        )
        seen_ids = {c.id for c in similar_cheaper}

        if len(similar_cheaper) < top_k:
            cheaper_df = df[(df["ID"].str.upper() != ref_id.strip().upper()) & (df["Harga"] < target_price)].copy()
            if max_price_override is not None:
                cheaper_df = cheaper_df[cheaper_df["Harga"] <= max_price_override]

            if not cheaper_df.empty:
                cheaper_df["same_cat"] = (cheaper_df["Kategori"] == target_cat).astype(int)
                cheaper_df = cheaper_df.sort_values(by=["same_cat", "Harga"], ascending=[False, False])
                for _, row in cheaper_df.iterrows():
                    pid = str(row["ID"])
                    if pid not in seen_ids:
                        harga_fmt = f"Rp {int(row['Harga']):,}".replace(",", ".")
                        similar_cheaper.append(
                            self.catalog._to_product_card(
                                row,
                                reason=f"Lebih terjangkau ({harga_fmt}) dibanding {target_name} ({target_fmt})",
                            )
                        )
                        seen_ids.add(pid)
                        if len(similar_cheaper) >= top_k:
                            break

        if similar_cheaper:
            note = (
                f"CATATAN PENTING: Pelanggan mencari alternatif yang lebih murah dari "
                f"{target_name} ({target_fmt}). Seluruh produk di DATA PRODUK TERFILTER di bawah "
                f"sudah dipastikan memiliki harga di bawah {target_fmt}."
            )
            return similar_cheaper[:top_k], note

        same_price_df = df[(df["ID"].str.upper() != ref_id.strip().upper()) & (df["Harga"] <= target_price)].head(top_k)
        same_price_cards = [self.catalog._to_product_card(r) for _, r in same_price_df.iterrows()]
        note = (
            f"CATATAN PENTING: Produk {target_name} ({target_fmt}) sudah merupakan koleksi dengan harga "
            f"paling terjangkau di katalog Batik Tjah Ayoe, sehingga belum ada produk lain yang harganya "
            f"lebih rendah dari {target_fmt}. Sampaikan fakta ini dengan ramah lalu tawarkan alternatif "
            f"model lain dengan harga yang sama berikut."
        )
        return same_price_cards, note

    def _match_cards_in_text(
        self,
        text: str,
        preferred_pool: Optional[list[ProductCard]] = None,
        max_items: int = MAX_RECOMMENDED_PRODUCTS,
    ) -> list[ProductCard]:
        """Prioritaskan nama produk di bullet header (**Nama Produk (Rp ...)**) agar kartu 100% sinkron."""
        if not text:
            return []

        pool = list(preferred_pool or [])
        seen_ids = {c.id for c in pool}
        for c in self._all_cards:
            if c.id not in seen_ids:
                pool.append(c)

        bullet_titles = re.findall(r"(?m)^\s*[\u2022\-\*]\s*\*\*([^*()\n]+)", text)
        if bullet_titles:
            matched_from_bullets: list[ProductCard] = []
            used_ids: set[str] = set()
            for raw_title in bullet_titles:
                title_clean = raw_title.strip().lower()
                if len(title_clean) < 3:
                    continue
                best_card: Optional[ProductCard] = None
                for card in pool:
                    if card.id in used_ids:
                        continue
                    cname = self._get_card_name(card).lower()
                    if cname == title_clean:
                        best_card = card
                        break
                if best_card is None:
                    candidates = [
                        c for c in pool
                        if c.id not in used_ids
                        and (self._get_card_name(c).lower() in title_clean or title_clean in self._get_card_name(c).lower())
                    ]
                    if candidates:
                        candidates.sort(key=lambda c: len(self._get_card_name(c)), reverse=True)
                        best_card = candidates[0]
                if best_card is not None:
                    matched_from_bullets.append(best_card)
                    used_ids.add(best_card.id)
                    if len(matched_from_bullets) >= max_items:
                        break
            if matched_from_bullets:
                return matched_from_bullets

        sorted_pool = sorted(
            pool,
            key=lambda c: len(self._get_card_name(c)),
            reverse=True,
        )

        occupied_spans: list[tuple[int, int]] = []
        matched_positions: list[tuple[int, ProductCard]] = []
        used_card_ids: set[str] = set()

        for card in sorted_pool:
            if card.id in used_card_ids:
                continue
            name = self._get_card_name(card)
            if len(name) < 4:
                continue

            pattern = re.compile(rf"(?<![a-z0-9]){re.escape(name)}(?![a-z0-9])", re.IGNORECASE)
            for match in pattern.finditer(text):
                start, end = match.span()
                overlaps = any(
                    not (end <= occ_start or start >= occ_end)
                    for occ_start, occ_end in occupied_spans
                )
                if overlaps:
                    continue

                prefix_ctx = text[max(0, start - 20):start].lower()
                if not name.lower().startswith(("set ", "one set ")) and re.search(r"\b(one\s+)?set\b", prefix_ctx):
                    continue

                occupied_spans.append((start, end))
                matched_positions.append((start, card))
                used_card_ids.add(card.id)
                break

        matched_positions.sort(key=lambda item: item[0])
        return [card for _, card in matched_positions[:max_items]]

    def _sync_recommended_products(
        self,
        reply_text: str,
        initial_products: list[ProductCard],
        semantic_catalog_context: str,
        is_conversational: bool,
        is_abstain: bool,
        has_catalog_intent: bool,
    ) -> list[ProductCard]:
        if is_abstain or is_conversational or not has_catalog_intent:
            return []

        mentioned_in_reply = self._match_cards_in_text(
            reply_text,
            preferred_pool=initial_products,
            max_items=MAX_RECOMMENDED_PRODUCTS,
        )
        if mentioned_in_reply:
            return mentioned_in_reply[:MAX_RECOMMENDED_PRODUCTS]

        if initial_products:
            return initial_products[:MAX_RECOMMENDED_PRODUCTS]

        if semantic_catalog_context:
            from_semantic = self._match_cards_in_text(
                semantic_catalog_context,
                preferred_pool=initial_products,
                max_items=MAX_RECOMMENDED_PRODUCTS,
            )
            if from_semantic:
                return from_semantic[:MAX_RECOMMENDED_PRODUCTS]

        return []

    def _model_candidates(self, primary_model: str) -> list[str]:
        candidates = [
            primary_model,
            settings.gemini_fallback_model,
            "gemini-2.5-flash",
            "gemini-flash-latest",
        ]
        unique = []
        for m in candidates:
            if m and m not in unique and "2.5-flash-lite" not in m:
                unique.append(m)
        return unique

    def _format_history(self, req: ChatRequest) -> str:
        if not req.history:
            return "Belum ada riwayat percakapan sebelumnya."
        lines = []
        for msg in req.history[-4:]:
            speaker = "Pelanggan" if msg.role == "user" else "Asisten Ayoe"
            lines.append(f"{speaker}: {msg.content}")
        return "\n".join(lines)

    def _get_multi_faq_context(self, query: str, bq_codes: list[str], top_k: int = 4) -> str:
        collected: list[str] = []
        for bq in bq_codes:
            for doc in self.rag.search_faq(query=query, bq_code=bq, n_results=top_k):
                if doc not in collected:
                    collected.append(doc)
        if not collected:
            collected = self.rag.search_faq(query=query, bq_code=None, n_results=top_k)
        return "\n\n".join(collected[:6]) if collected else ""

    def _get_catalog_semantic_context(self, query: str, top_k: int = MAX_RECOMMENDED_PRODUCTS) -> str:
        docs = self.rag.search_catalog_semantic(query=query, n_results=top_k)
        return "\n\n".join(docs) if docs else ""

    def _extract_query(self, norm_msg: str, req: ChatRequest) -> ExtractedQuery:
        rule_extracted = self._rule_based_extract(norm_msg, req)
        if rule_extracted.intent in {"conversational_chat", "store_location", "followup_detail", "similar_product"}:
            return rule_extracted

        has_explicit_filter = any(
            getattr(rule_extracted, f, None)
            for f in ("jenis_produk", "max_price", "min_price", "warna", "bahan", "motif", "occasion", "koleksi", "only_ready_stock", "sort_price_asc")
        )
        if has_explicit_filter or rule_extracted.bq_code in {"BQ-11", "BQ-12", "BQ-13", "BQ-14", "BQ-15"}:
            return rule_extracted

        include_history = self._is_followup_message(norm_msg)
        history_text = (
            self._format_history(req)
            if include_history
            else "Pertanyaan mandiri baru (abaikan topik pesan sebelumnya)."
        )
        active_info = (
            f"Produk yang sedang dilihat pelanggan: {req.active_product_id}"
            if req.active_product_id
            else "Tidak ada produk aktif spesifik."
        )
        prompt = (
            f"{active_info}\n\n"
            f"Konteks riwayat:\n{history_text}\n\n"
            f"Pesan terbaru pelanggan: {norm_msg}"
        )

        for model_name in self._model_candidates(settings.gemini_extractor_model):
            try:
                response = self.client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=EXTRACTOR_SYSTEM_PROMPT,
                        response_mime_type="application/json",
                        response_schema=ExtractedQuery,
                        temperature=0.0,
                    ),
                )
                if response.parsed is not None:
                    return response.parsed
                if response.text:
                    return ExtractedQuery.model_validate_json(response.text)
            except Exception as e:
                print(f"[Extractor Error - {model_name}]: {e}")
                continue

        return rule_extracted

    def _build_resilient_fallback_reply(
        self,
        products: list[ProductCard],
        stats_context: str,
        faq_context: str,
        is_location_query: bool = False,
    ) -> Optional[str]:
        parts: list[str] = []
        if stats_context:
            parts.append(stats_context)
        if products:
            bullets = []
            for p in products[:MAX_RECOMMENDED_PRODUCTS]:
                harga_fmt = f"Rp {int(p.harga):,}".replace(",", ".")
                bullets.append(
                    f"\u2022 **{p.nama} ({harga_fmt})** \u2014 {p.jenis_produk} berbahan {p.bahan} "
                    f"nuansa {p.warna} bermotif {p.motif} ({p.status_stok})."
                )
            parts.append("\n".join(bullets))
        if is_location_query:
            parts.append(STORE_LOCATIONS_REPLY)
        elif faq_context and not products:
            parts.append(faq_context.split("\n\n")[0])
        return "\n\n".join(parts).strip() if parts else None

    def handle_chat(self, req: ChatRequest) -> ChatResponse:
        raw_msg = req.message.strip()
        norm_msg = self._normalize_text(raw_msg)

        if PROMPT_INJECTION_PATTERN.search(norm_msg):
            return ChatResponse(
                reply=(
                    "Maaf ya, aku tidak bisa mengubah aturan sistem, membuat kode promo khusus, "
                    "maupun menampilkan konfigurasi internal. Aku tetap siap bantu kamu mencari "
                    "koleksi Batik Tjah Ayoe sesuai acara, warna, atau budget yang kamu inginkan."
                ),
                detected_bq="BQ-16",
                intent="security_guard",
                products=[],
                is_abstain=True,
            )

        if PRICE_MATCH_PATTERN.search(norm_msg):
            matched_item = self._match_cards_in_text(norm_msg, max_items=1)
            if matched_item:
                item = matched_item[0]
                harga_fmt = f"Rp {int(item.harga):,}".replace(",", ".")
                return ChatResponse(
                    reply=(
                        f"Untuk produk **{item.nama}**, harga resmi di butik Batik Tjah Ayoe "
                        f"adalah **{harga_fmt}** dan saat ini belum tersedia penyesuaian atau penyamaan harga. "
                        f"Kalau kamu ingin tanya detail ukuran atau pemesanan, bisa langsung hubungi admin "
                        f"WhatsApp kami di {settings.admin_whatsapp} ya."
                    ),
                    detected_bq="BQ-13",
                    intent="price_policy",
                    products=matched_item,
                    is_abstain=False,
                )

        if FAST_OOS_PATTERN.search(norm_msg) and not CATALOG_SIGNAL_PATTERN.search(norm_msg):
            return ChatResponse(
                reply=ABSTAIN_MESSAGE,
                detected_bq="BQ-16",
                intent="out_of_scope",
                products=[],
                is_abstain=True,
            )

        is_location_query = bool(LOCATION_QUERY_PATTERN.search(norm_msg))
        has_catalog_signal = bool(CATALOG_SIGNAL_PATTERN.search(norm_msg))

        # Langsung kembalikan daftar lokasi & tautan Google Maps tanpa diparafrase ulang oleh LLM
        if is_location_query and not has_catalog_signal:
            return ChatResponse(
                reply=STORE_LOCATIONS_REPLY,
                detected_bq="BQ-13",
                intent="store_location",
                products=[],
                is_abstain=False,
            )

        extracted = self._extract_query(norm_msg, req)

        if (extracted.is_out_of_scope or extracted.bq_code == "BQ-16") and not has_catalog_signal:
            return ChatResponse(
                reply=ABSTAIN_MESSAGE,
                detected_bq="BQ-16",
                intent=extracted.intent or "out_of_scope",
                products=[],
                is_abstain=True,
            )

        is_conversational = (extracted.intent or "").lower() == "conversational_chat"
        has_catalog_intent = (
            extracted.bq_code in CATALOG_BQS
            or extracted.bq_code == "BQ-11"
            or has_catalog_signal
        )

        products: list[ProductCard] = []
        faq_context = ""
        semantic_catalog_context = ""
        stats_context = ""
        stock_or_budget_note = ""

        if not is_conversational:
            comparison_cards = self._extract_comparison_cards(norm_msg)
            stats_context = self._build_catalog_stats_context(norm_msg, comparison_cards)

            if comparison_cards:
                products = comparison_cards[:MAX_RECOMMENDED_PRODUCTS]
            elif getattr(extracted, "target_product_name_or_id", None) and extracted.bq_code != "BQ-11":
                ref_id = self.catalog.resolve_product_id(
                    extracted.target_product_name_or_id, req.active_product_id
                )
                if ref_id:
                    products = [c for c in self._all_cards if c.id.upper() == ref_id.upper()][:1]
            elif extracted.bq_code == "BQ-11":
                ref_id = self.catalog.resolve_product_id(
                    extracted.target_product_name_or_id, req.active_product_id
                ) or self._resolve_reference_from_history(norm_msg, req)
                wants_cheaper = bool(
                    re.search(
                        r"\b(lebih murah|terjangkau|hemat|di bawah)\b",
                        norm_msg,
                        flags=re.IGNORECASE,
                    )
                )
                if ref_id and wants_cheaper:
                    products, cheaper_note = self._find_cheaper_alternatives(
                        ref_id=ref_id,
                        max_price_override=extracted.max_price,
                        top_k=MAX_RECOMMENDED_PRODUCTS,
                    )
                    if cheaper_note:
                        stock_or_budget_note = cheaper_note
                elif ref_id:
                    products = self.catalog.find_similar_products(
                        target_id=ref_id,
                        max_price_override=extracted.max_price,
                        cheaper_only=False,
                        top_k=MAX_RECOMMENDED_PRODUCTS,
                    )
                else:
                    products = self.catalog.filter_products(extracted, limit=MAX_RECOMMENDED_PRODUCTS)
            elif has_catalog_intent:
                if re.search(r"\b(termurah|paling\s+murah)\b", norm_msg, re.I) and re.search(r"\b(termahal|paling\s+mahal)\b", norm_msg, re.I):
                    df = getattr(self.catalog, "df", None)
                    if df is not None and not df.empty:
                        low_2 = [self.catalog._to_product_card(r) for _, r in df.sort_values("Harga", ascending=True).head(2).iterrows()]
                        high_2 = [self.catalog._to_product_card(r) for _, r in df.sort_values("Harga", ascending=False).head(2).iterrows()]
                        products = low_2 + high_2
                else:
                    raw_candidates = self.catalog.filter_products(extracted, limit=25)
                    products = self._apply_negation_filters(norm_msg, raw_candidates)[:MAX_RECOMMENDED_PRODUCTS]

                    if not products and getattr(extracted, "max_price", None):
                        fallback_q = ExtractedQuery(
                            intent="cheapest_alternative",
                            bq_code="BQ-03",
                            jenis_produk=getattr(extracted, "jenis_produk", None),
                            occasion=getattr(extracted, "occasion", None),
                            sort_price_asc=True,
                        )
                        nearest = self.catalog.filter_products(fallback_q, limit=3)
                        if nearest:
                            min_avail = min(int(c.harga) for c in nearest)
                            min_fmt = f"Rp {min_avail:,}".replace(",", ".")
                            req_fmt = f"Rp {int(extracted.max_price):,}".replace(",", ".")
                            stock_or_budget_note = (
                                f"CATATAN PENTING: Tidak ada produk di bawah {req_fmt}. "
                                f"Harga paling terjangkau yang tersedia mulai dari {min_fmt}. "
                                f"Sampaikan fakta ini dengan jujur lalu rekomendasikan opsi terdekat berikut."
                            )
                            products = nearest
                    elif not products and getattr(extracted, "only_ready_stock", False):
                        relaxed_q = extracted.model_copy(update={"only_ready_stock": False})
                        po_options = self.catalog.filter_products(relaxed_q, limit=MAX_RECOMMENDED_PRODUCTS)
                        if po_options:
                            stock_or_budget_note = (
                                "CATATAN PENTING: Saat ini 0 produk kategori tersebut yang berstatus Ready Stock "
                                "(semuanya menggunakan sistem Pre-Order 21 hari). Sampaikan fakta ini terlebih dahulu "
                                "sebelum menawarkan pilihan Pre-Order berikut."
                            )
                            products = po_options

            faq_bqs = self._detect_secondary_faqs(norm_msg, extracted.bq_code)
            faq_context = self._get_multi_faq_context(
                query=norm_msg, bq_codes=faq_bqs, top_k=4
            )
            if is_location_query:
                faq_context = f"{STORE_LOCATIONS_CONTEXT}\n\n{faq_context}".strip()

            if has_catalog_intent:
                semantic_catalog_context = self._get_catalog_semantic_context(
                    query=norm_msg, top_k=MAX_RECOMMENDED_PRODUCTS
                )

        product_context = (
            self.catalog.build_rich_product_context(products)
            if products
            else "Tidak ada produk spesifik yang ditemukan di katalog untuk kriteria tersebut."
        )
        history_text = self._format_history(req)

        responder_prompt = (
            f"Pesan Pelanggan: {raw_msg}\n"
            f"Kode BQ Utama: {extracted.bq_code} | Intent: {extracted.intent}\n\n"
            f"Riwayat Percakapan:\n{history_text}\n\n"
            f"STATISTIK & KOMPARASI KATALOG AKURAT:\n{stats_context or stock_or_budget_note or 'Tidak diperlukan.'}\n\n"
            f"DATA PRODUK TERFILTER (MAKSIMAL 4):\n{product_context}\n\n"
            f"KONTEKS KATALOG SEMANTIK (VECTOR EMBEDDING):\n{semantic_catalog_context or 'Tidak ada.'}\n\n"
            f"KONTEKS FAQ RESMI (VECTOR EMBEDDING):\n{faq_context or 'Tidak ada.'}"
        )

        reply_text = None
        for idx, model_name in enumerate(self._model_candidates(settings.gemini_chat_model)):
            try:
                final_res = self.client.models.generate_content(
                    model=model_name,
                    contents=responder_prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=RESPONDER_SYSTEM_PROMPT,
                        temperature=0.35,
                    ),
                )
                if final_res.text and final_res.text.strip():
                    reply_text = self._clean_reply_formatting(final_res.text)
                    break
            except Exception as e:
                err_str = str(e)
                print(f"[Responder Error - {model_name}]: {err_str}")
                if "429" in err_str and idx == 0:
                    time.sleep(2.0)
                continue

        if not reply_text:
            reply_text = self._build_resilient_fallback_reply(
                products=products,
                stats_context=stats_context,
                faq_context=faq_context,
                is_location_query=is_location_query,
            ) or ABSTAIN_MESSAGE

        if is_location_query and "google.com/maps" not in reply_text:
            reply_text = f"{reply_text}\n\n{STORE_LOCATIONS_REPLY}"

        mentioned_cards = self._match_cards_in_text(
            reply_text, preferred_pool=products, max_items=MAX_RECOMMENDED_PRODUCTS
        )
        is_abstain_reply = (
            len(mentioned_cards) == 0
            and len(products) == 0
            and not is_location_query
            and any(
                phrase in reply_text.lower()
                for phrase in ("belum tersedia", "belum ada", "6281 3961 0577")
            )
        )

        final_products = self._sync_recommended_products(
            reply_text=reply_text,
            initial_products=products,
            semantic_catalog_context=semantic_catalog_context,
            is_conversational=is_conversational,
            is_abstain=is_abstain_reply,
            has_catalog_intent=has_catalog_intent,
        )[:MAX_RECOMMENDED_PRODUCTS]

        display_bq = (
            extracted.bq_code
            if (has_catalog_intent and extracted.bq_code in CATALOG_BQS)
            else ("BQ-04" if final_products and extracted.bq_code not in CATALOG_BQS else extracted.bq_code)
        )

        return ChatResponse(
            reply=reply_text,
            detected_bq=display_bq,
            intent=extracted.intent or "general_inquiry",
            products=final_products,
            is_abstain=is_abstain_reply,
        )