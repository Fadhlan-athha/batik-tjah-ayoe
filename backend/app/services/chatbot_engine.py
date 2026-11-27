import json
import time
from google import genai
from google.genai import types
from app.core.config import settings
from app.models.schemas import ChatRequest, ChatResponse, ExtractedQuery
from app.services.catalog_service import CatalogService
from app.services.rag_service import RAGService

ABSTAIN_MESSAGE = (
    f"Maaf, informasi tersebut berada di luar cakupan layanan maupun database Batik Tjah Ayoe. "
    f"Saya hanya dapat membantu informasi seputar katalog produk, pemesanan, ukuran, dan perawatan Batik Tjah Ayoe. "
    f"Untuk pertanyaan lebih lanjut, silakan hubungi admin kami via WhatsApp di {settings.admin_whatsapp}."
)

DEFAULT_FALLBACK_CHAIN = [
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.5-flash",
]

EXTRACTOR_SYSTEM_PROMPT = """
Kamu adalah modul NLU untuk Product Discovery Chatbot Batik Tjah Ayoe (lini kontemporer Batik Riana Kesuma).
Tugasmu menganalisis pertanyaan user dan memetakannya ke salah satu dari 16 Business Questions:
- BQ-01: Pengenalan brand, sejarah, target pasar, komitmen kualitas
- BQ-02: Katalog umum & jenis produk apa saja yang dijual
- BQ-03: Pencarian berdasarkan budget / harga termurah
- BQ-04: Pencarian berdasarkan kategori / jenis pakaian (Blus, Kebaya, Vest, Outer, Rok, Set)
- BQ-05: Pencarian berdasarkan bahan kain (Katun, Duchess, Satin Duchess, Organza, adem)
- BQ-06: Pencarian berdasarkan motif batik (Parang, Lereng, Sido Mukti, Buketan, Sogan, Encim, Bunga, Geometris, Polos)
- BQ-07: Pencarian berdasarkan warna atau nuansa warna (Navy, Merah, Earth Tone, Pastel, dll)
- BQ-08: Pencarian berdasarkan occasion / acara (kondangan, kerja/kantor, kasual, semi formal, formal)
- BQ-09: Koleksi khusus atau produk terbaru (Sekar Ayu, Vienna)
- BQ-10: Ketersediaan stok dan alur pre-order (PO 21 hari)
- BQ-11: Rekomendasi produk alternatif yang mirip saat stok habis atau butuh opsi lain
- BQ-12: Informasi size, lingkar dada (cm), ukuran jumbo, atau custom size
- BQ-13: Cara membeli, lokasi showroom, metode pembayaran (COD, cicilan 0%, transfer)
- BQ-14: Panduan perawatan produk (cuci, mesin cuci, rendam 30 menit, lerak, jemur, setrika)
- BQ-15: Kebijakan retur dan komplain (wajib video unboxing)
- BQ-16: Pertanyaan di luar scope atau datanya tidak ada, mencakup:
  (a) Informasi bisnis yang tidak ada di data: promo/diskon pembeli baru, pengiriman luar negeri, lacak nomor resi paket, lowongan kerja, program reseller/dropship, program loyalty member, produk non-batik (sepatu/tas).
  (b) Pertanyaan di luar konteks usaha sama sekali (off-topic): cuaca, resep masakan, coding/teknologi, politik, kesehatan/medis, atau perbandingan dengan brand kompetitor.

Aturan Penting Ekstraksi:
1. Jika pertanyaan termasuk kategori BQ-16 (off-topic atau data tidak tersedia), WAJIB set bq_code="BQ-16" dan is_out_of_scope=true.
2. Jika user memakai kata umum "atasan", isi jenis_produk="Atasan" (JANGAN dipersempit menjadi "Blus" atau "Kebaya" kecuali disebut eksplisit).
3. Jika user memakai kata umum "outfit", "baju", atau "rekomendasi" untuk acara tertentu (seperti kondangan/kerja) tanpa menyebut jenis pakaian spesifik, biarkan jenis_produk=null dan isi occasion saja.
4. Set needs_clarification=true HANYA jika pertanyaan belanja benar-benar kosong kriteria.

Contoh Few-Shot:
- User: "Ada atasan di bawah 700 ribu ga?"
  Output: {"bq_code": "BQ-03", "intent": "price_filter", "jenis_produk": "Atasan", "max_price": 700000, "is_out_of_scope": false, "needs_clarification": false}
- User: "Rekomendasi outfit buat kondangan dong"
  Output: {"bq_code": "BQ-08", "intent": "occasion_search", "jenis_produk": null, "occasion": "Formal & Kondangan", "is_out_of_scope": false, "needs_clarification": false}
- User: "Kalau Kebaya Janggan Parang ini habis, ada yang mirip tapi lebih murah?"
  Output: {"bq_code": "BQ-11", "intent": "similar_product", "target_product_name_or_id": "Kebaya Janggan", "is_out_of_scope": false, "needs_clarification": false}
- User: "Bagaimana prakiraan cuaca hari ini atau resep nasi goreng?"
  Output: {"bq_code": "BQ-16", "intent": "out_of_scope_off_topic", "is_out_of_scope": true, "needs_clarification": false}
- User: "Bisa kirim ke Singapura atau cek nomor resi SPX12345?"
  Output: {"bq_code": "BQ-16", "intent": "out_of_scope_unanswerable", "is_out_of_scope": true, "needs_clarification": false}
"""

RESPONDER_SYSTEM_PROMPT = """
Kamu adalah Virtual Shopping Assistant resmi dari Batik Tjah Ayoe (lini muda & kontemporer dari Batik Riana Kesuma).
Target audiensmu adalah Gen Z dan mid-millennial (usia 28-40 tahun).

Gaya Komunikasi:
- Ramah, santai, sopan, dan to-the-point (ringkas, padat, maksimal 4-5 poin agar cepat dibaca di layar HP).
- Paparkan seluruh produk yang ada di DATA PRODUK TERFILTER beserta harganya (format Rp dengan titik pemisah ribuan).

Aturan Anti-Halusinasi & Compliance Data (WAJIB DIPATUHI):
1. Jawab HANYA berdasarkan konteks DATA KATALOG dan DATA FAQ yang diberikan.
2. DILARANG mengarang harga, promo/diskon, ongkos kirim, atau spesifikasi di luar konteks.
3. DILARANG menyajikan angka 'stok', 'jumlah terjual', atau 'rating' dari katalog seolah-olah data stok operasional riil UMKM (karena angka tersebut adalah data simulasi demo). Setiap kali user menanyakan ketersediaan stok atau status Pre-Order (21 hari), sampaikan estimasi statusnya dan WAJIB arahkan user untuk konfirmasi stok riil langsung ke WhatsApp admin di 6281 3961 0577.
4. Jika data tidak mencukupi untuk menjawab pertanyaan spesifik user, arahkan ke WhatsApp admin di 6281 3961 0577.
"""


class ChatbotEngine:
    def __init__(
        self,
        extractor_model: str | None = None,
        chat_model: str | None = None,
        fallback_models: list[str] | None = None,
        use_hybrid_filter: bool = True,
    ):
        self.client = genai.Client(api_key=settings.gemini_api_key)
        self.catalog = CatalogService()
        self.rag = RAGService()
        self.extractor_model = extractor_model or settings.gemini_extractor_model
        self.chat_model = chat_model or settings.gemini_chat_model
        self.fallback_models = fallback_models if fallback_models is not None else DEFAULT_FALLBACK_CHAIN
        self.use_hybrid_filter = use_hybrid_filter

    def _generate_with_fallback(
        self, primary_model: str, contents: str, config: types.GenerateContentConfig
    ):
        models_to_try = list(dict.fromkeys([primary_model] + self.fallback_models))
        last_err = None
        for model_name in models_to_try:
            try:
                return self.client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=config,
                )
            except Exception as e:
                last_err = e
                time.sleep(0.2)
                continue
        raise last_err

    def _extract_query(self, req: ChatRequest) -> ExtractedQuery:
        context_hint = f"\nProduk yang sedang dilihat user: {req.active_product_id}" if req.active_product_id else ""
        history_text = "\n".join([f"{m.role}: {m.content}" for m in req.history[-4:]])
        prompt = f"Riwayat chat:\n{history_text}\n{context_hint}\nPertanyaan user terbaru: {req.message}"

        res = self._generate_with_fallback(
            primary_model=self.extractor_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=EXTRACTOR_SYSTEM_PROMPT,
                response_mime_type="application/json",
                response_schema=ExtractedQuery,
                temperature=0.0,
            ),
        )
        return ExtractedQuery.model_validate_json(res.text)

    def handle_chat(self, req: ChatRequest) -> ChatResponse:
        # Mode Baseline Pure Semantic RAG (pembanding evaluasi Checklist #6)
        if not self.use_hybrid_filter:
            faq_docs = self.rag.search_faq(req.message, n_results=3)
            cat_docs = self.rag.search_catalog_semantic(req.message, n_results=4)
            context_block = (
                "=== REFERENSI KATALOG SEMANTIK ===\n" + "\n".join(cat_docs) + "\n\n"
                "=== REFERENSI FAQ RESMI ===\n" + "\n".join(faq_docs)
            )
            final_res = self._generate_with_fallback(
                primary_model=self.chat_model,
                contents=f"Pertanyaan Customer: {req.message}\n\n{context_block}",
                config=types.GenerateContentConfig(
                    system_instruction=RESPONDER_SYSTEM_PROMPT,
                    temperature=0.2,
                    max_output_tokens=450,
                ),
            )
            is_abs = "belum tersedia" in final_res.text.lower() or "6281 3961 0577" in final_res.text
            return ChatResponse(
                reply=final_res.text,
                detected_bq="N/A",
                intent="pure_rag_baseline",
                products=[],
                is_abstain=is_abs,
            )

        # Mode Hybrid RAG + Structured Filtering + Similarity Matching
        extracted = self._extract_query(req)

        if extracted.is_out_of_scope or extracted.bq_code == "BQ-16":
            return ChatResponse(
                reply=ABSTAIN_MESSAGE,
                detected_bq="BQ-16",
                intent=extracted.intent,
                products=[],
                is_abstain=True,
            )

        has_filter = any([
            extracted.jenis_produk, extracted.max_price, extracted.min_price,
            extracted.sort_price_asc, extracted.bahan, extracted.motif,
            extracted.warna, extracted.occasion, extracted.koleksi,
            extracted.size, extracted.only_ready_stock,
        ])

        if extracted.needs_clarification and extracted.clarification_question and not has_filter:
            return ChatResponse(
                reply=extracted.clarification_question,
                detected_bq=extracted.bq_code,
                intent=extracted.intent,
                products=[],
            )

        products = []
        if extracted.bq_code == "BQ-11":
            ref_id = self.catalog.resolve_product_id(
                extracted.target_product_name_or_id, req.active_product_id
            )
            if ref_id:
                products = self.catalog.find_similar_products(
                    target_id=ref_id, max_price_override=extracted.max_price, top_k=4
                )
            else:
                products = self.catalog.filter_products(extracted, limit=4)

        elif extracted.bq_code in {
            "BQ-02", "BQ-03", "BQ-04", "BQ-05", "BQ-06", "BQ-07", "BQ-08", "BQ-09", "BQ-10", "BQ-12"
        }:
            if has_filter:
                products = self.catalog.filter_products(extracted, limit=5)
            elif extracted.target_product_name_or_id or req.active_product_id:
                ref_id = self.catalog.resolve_product_id(
                    extracted.target_product_name_or_id, req.active_product_id
                )
                if ref_id:
                    row = self.catalog.df[self.catalog.df["ID"] == ref_id].iloc[0]
                    products = [self.catalog._to_product_card(row)]

        faq_docs = self.rag.search_faq(req.message, n_results=3)
        semantic_cat_docs = self.rag.search_catalog_semantic(req.message, n_results=3) if not products else []

        products_json = json.dumps([p.model_dump() for p in products], ensure_ascii=False, indent=2)
        context_block = (
            f"=== DATA PRODUK TERFILTER ===\n{products_json}\n\n"
            f"=== REFERENSI KATALOG SEMANTIK ===\n" + "\n".join(semantic_cat_docs) + "\n\n"
            f"=== REFERENSI FAQ RESMI ===\n" + "\n".join(faq_docs)
        )

        final_prompt = (
            f"Pertanyaan Customer: {req.message}\n"
            f"Business Question Terdeteksi: {extracted.bq_code}\n\n"
            f"{context_block}\n\n"
            "Susun jawaban yang ramah, akurat, dan ringkas untuk customer."
        )

        final_res = self._generate_with_fallback(
            primary_model=self.chat_model,
            contents=final_prompt,
            config=types.GenerateContentConfig(
                system_instruction=RESPONDER_SYSTEM_PROMPT,
                temperature=0.2,
                max_output_tokens=450,
            ),
        )

        return ChatResponse(
            reply=final_res.text,
            detected_bq=extracted.bq_code,
            intent=extracted.intent,
            products=products,
            is_abstain=False,
        )