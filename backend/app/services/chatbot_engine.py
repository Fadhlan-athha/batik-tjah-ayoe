import re
from google import genai
from google.genai import types
from app.core.config import settings
from app.models.schemas import ChatRequest, ChatResponse, ExtractedQuery
from app.services.catalog_service import CatalogService
from app.services.rag_service import RAGService

ABSTAIN_MESSAGE = (
    f"Maaf ya, untuk informasi tersebut saat ini belum tersedia di layanan kami. "
    f"Aku bisa bantu kamu seputar pilihan koleksi Batik Tjah Ayoe, panduan ukuran, "
    f"cara pemesanan, hingga perawatan kain batiknya. Kalau mau tanya lebih lanjut, "
    f"langsung chat admin kami lewat WhatsApp di {settings.admin_whatsapp} ya."
)

FAST_OOS_PATTERN = re.compile(
    r"\b(luar negeri|ekspor|internasional|singapura|malaysia|amerika|eropa|"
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

FAQ_BQS = {
    "BQ-01",
    "BQ-10",
    "BQ-12",
    "BQ-13",
    "BQ-14",
    "BQ-15",
}

EXTRACTOR_SYSTEM_PROMPT = """
Kamu adalah modul NLU (Natural Language Understanding) untuk asisten belanja Batik Tjah Ayoe by Riana Kesuma.
Tugasmu mengekstrak maksud pertanyaan pelanggan menjadi struktur JSON sesuai skema ExtractedQuery.

Daftar kode BQ (Business Question):
- BQ-01: Profil brand, sejarah, atau ciri khas Batik Tjah Ayoe by Riana Kesuma.
- BQ-02: Eksplorasi umum koleksi atau rentang harga katalog.
- BQ-03: Pencarian berdasarkan budget, batas harga maksimal/minimal, atau produk termurah.
- BQ-04: Pencarian berdasarkan jenis pakaian (Blus, Vest, Kebaya, Outer, Rok, Set Kebaya & Rok).
- BQ-05: Pencarian berdasarkan bahan kain (Katun, Duchess, Satin Duchess, Organza) atau kenyamanan bahan.
- BQ-06: Pencarian berdasarkan motif batik (Parang, Lereng, Sido Mukti, Buketan, Sogan, Floral, Bunga, Stripe, Origami, Figur Gajah, Batik Encim).
- BQ-07: Pencarian berdasarkan warna atau nuansa warna (Navy, Merah, Maroon, Pink, Biru, Hitam, Putih, Hijau Sage, Coklat, Cream, Copper, Ungu, Kuning, Abu-abu).
- BQ-08: Rekomendasi busana berdasarkan acara/occasion (Kondangan, Formal, Semi Formal, Kantor, Kerja, Kasual, Hangout).
- BQ-09: Koleksi spesial lini Sekar Ayu atau Vienna.
- BQ-10: Ketersediaan stok, Ready Stock, atau estimasi waktu Pre-Order (PO 21 hari).
- BQ-11: Rekomendasi produk alternatif atau mirip saat produk incaran habis, atau permintaan versi lebih murah dari produk tertentu.
- BQ-12: Panduan ukuran (size chart dalam cm, lingkar dada, lebar bahu, panjang baju) atau layanan custom size.
- BQ-13: Cara pemesanan, pembayaran, COD, cicilan, akun Shopee/Instagram, lokasi pengiriman, atau alamat showroom/gerai offline.
- BQ-14: Panduan pencucian, penyetrikaan, penyimpanan, dan perawatan kain batik.
- BQ-15: Kebijakan penukaran (retur), syarat video unboxing, atau komplain barang.
- BQ-16: Pertanyaan di luar cakupan bisnis Batik Tjah Ayoe (misal pengiriman luar negeri, promo fiktif, merek lain, atau topik umum di luar fashion batik).

Aturan ekstraksi:
1. Isi `is_out_of_scope = true` dan `bq_code = "BQ-16"` jika pertanyaan tidak berkaitan dengan Batik Tjah Ayoe atau menanyakan layanan yang tidak tersedia.
2. Perhatikan riwayat percakapan (history) dan `active_product_id` untuk memahami pertanyaan lanjutan seperti "kalau yang warna maroon ada?" atau "kalau yang ini habis, ada yang mirip?".
3. Normalisasikan nominal harga ke integer Rupiah (contoh: "700 ribu" -> 700000, "1 juta" -> 1000000).
""".strip()

RESPONDER_SYSTEM_PROMPT = """
Kamu adalah Asisten Ayoe, personal stylist resmi untuk butik Batik Tjah Ayoe by Riana Kesuma.
Jawablah pertanyaan pelanggan hanya berdasarkan DATA PRODUK dan KONTEKS FAQ yang diberikan.

Aturan wajib:
1. Jangan pernah mengarang harga, ukuran sentimeter, bahan, ketersediaan stok, maupun kebijakan yang tidak tercantum di konteks.
2. Gunakan gaya bahasa butik yang hangat, sopan, dan ramah pelanggan (sapa dengan "kamu" dan sebut diri sebagai "aku" atau "kami").
3. Jika ada daftar produk yang direkomendasikan, jelaskan keunggulan potongan, bahan, motif, atau kesesuaiannya dengan kebutuhan pelanggan secara ringkas dan menarik.
4. Jika konteks yang tersedia tidak memuat jawaban atas pertanyaan user, sampaikan dengan sopan bahwa informasi tersebut saat ini belum tersedia di layanan kami dan arahkan untuk menghubungi admin via WhatsApp di 6281 3961 0577.
5. Sajikan jawaban dengan alur yang enak dibaca. Hindari format penomoran kaku seperti (1), (2), (3) di dalam satu paragraf padat; gunakan paragraf singkat atau poin baris baru jika menyebutkan beberapa pilihan.
""".strip()


class ChatbotEngine:
    def __init__(self):
        self.client = genai.Client(api_key=settings.gemini_api_key)
        self.catalog = CatalogService()
        self.rag = RAGService()

    def _model_candidates(self, primary_model: str) -> list[str]:
        candidates = [
            primary_model,
            settings.gemini_fallback_model,
            "gemini-2.5-flash-lite",
        ]
        unique = []
        for m in candidates:
            if m and m not in unique:
                unique.append(m)
        return unique

    def _format_history(self, req: ChatRequest) -> str:
        if not req.history:
            return "Belum ada riwayat percakapan sebelumnya."
        lines = []
        for msg in req.history[-6:]:
            speaker = "Pelanggan" if msg.role == "user" else "Asisten Ayoe"
            lines.append(f"{speaker}: {msg.content}")
        return "\n".join(lines)

    def _get_faq_context(self, query: str, top_k: int = 4) -> str:
        for method_name in ("retrieve_faq", "search_faq", "query_faq"):
            fn = getattr(self.rag, method_name, None)
            if callable(fn):
                res = fn(query, top_k=top_k)
                return res if isinstance(res, str) else "\n".join(map(str, res))
        return ""

    def _get_catalog_semantic_context(self, query: str, top_k: int = 4) -> str:
        for method_name in ("retrieve_catalog", "search_catalog", "query_catalog"):
            fn = getattr(self.rag, method_name, None)
            if callable(fn):
                res = fn(query, top_k=top_k)
                return res if isinstance(res, str) else "\n".join(map(str, res))
        return ""

    def _extract_query(self, req: ChatRequest) -> ExtractedQuery:
        history_text = self._format_history(req)
        active_info = (
            f"Produk yang sedang dilihat pelanggan: {req.active_product_id}"
            if req.active_product_id
            else "Tidak ada produk aktif spesifik."
        )
        prompt = (
            f"{active_info}\n\n"
            f"Riwayat percakapan:\n{history_text}\n\n"
            f"Pesan terbaru pelanggan: {req.message}"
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
            except Exception:
                continue

        return ExtractedQuery(
            intent="eksplorasi_katalog",
            bq_code="BQ-02",
        )

    def handle_chat(self, req: ChatRequest) -> ChatResponse:
        clean_msg = req.message.strip()

        if FAST_OOS_PATTERN.search(clean_msg):
            return ChatResponse(
                reply=ABSTAIN_MESSAGE,
                detected_bq="BQ-16",
                intent="out_of_scope",
                products=[],
                is_abstain=True,
            )

        extracted = self._extract_query(req)

        if extracted.is_out_of_scope or extracted.bq_code == "BQ-16":
            return ChatResponse(
                reply=ABSTAIN_MESSAGE,
                detected_bq="BQ-16",
                intent=extracted.intent or "out_of_scope",
                products=[],
                is_abstain=True,
            )

        products = []
        if extracted.bq_code == "BQ-11":
            ref_id = self.catalog.resolve_product_id(
                extracted.target_product_name_or_id, req.active_product_id
            )
            wants_cheaper = bool(
                re.search(
                    r"\b(lebih murah|terjangkau|hemat|di bawah)\b",
                    clean_msg,
                    flags=re.IGNORECASE,
                )
            )
            if ref_id:
                products = self.catalog.find_similar_products(
                    target_id=ref_id,
                    max_price_override=extracted.max_price,
                    cheaper_only=wants_cheaper,
                    top_k=4,
                )
            else:
                products = self.catalog.filter_products(extracted, limit=4)
        elif extracted.bq_code in CATALOG_BQS:
            limit = 3 if extracted.bq_code == "BQ-02" else 4
            products = self.catalog.filter_products(extracted, limit=limit)

        faq_context = ""
        if extracted.bq_code in FAQ_BQS:
            faq_context = self._get_faq_context(clean_msg, top_k=4)

        semantic_catalog_context = ""
        if not products and extracted.bq_code in CATALOG_BQS:
            semantic_catalog_context = self._get_catalog_semantic_context(
                clean_msg, top_k=4
            )

        product_context = self.catalog.build_rich_product_context(products)
        history_text = self._format_history(req)

        responder_prompt = (
            f"Pertanyaan Pelanggan: {clean_msg}\n"
            f"Kode BQ Terdeteksi: {extracted.bq_code} ({extracted.intent})\n\n"
            f"Riwayat Percakapan:\n{history_text}\n\n"
            f"DATA PRODUK TERFILTER:\n{product_context}\n\n"
            f"KONTEKS KATALOG SEMANTIK:\n{semantic_catalog_context or 'Tidak diperlukan.'}\n\n"
            f"KONTEKS FAQ RESMI:\n{faq_context or 'Tidak diperlukan.'}"
        )

        reply_text = None
        for model_name in self._model_candidates(settings.gemini_chat_model):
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
                    reply_text = final_res.text.strip()
                    break
            except Exception:
                continue

        if not reply_text:
            reply_text = ABSTAIN_MESSAGE

        is_abstain_reply = any(
            phrase in reply_text.lower()
            for phrase in ("belum tersedia", "belum ada", "6281 3961 0577")
        ) and len(products) == 0

        return ChatResponse(
            reply=reply_text,
            detected_bq=extracted.bq_code,
            intent=extracted.intent or "general_inquiry",
            products=products,
            is_abstain=is_abstain_reply,
        )