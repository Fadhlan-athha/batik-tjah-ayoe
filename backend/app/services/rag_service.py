import re
from typing import Optional
import chromadb
from google import genai
from app.core.config import settings

# Pemetaan kosakata sehari-hari / slang pelanggan ke istilah domain katalog & FAQ
COLLOQUIAL_EXPANSIONS: list[tuple[re.Pattern, str]] = [
    (re.compile(r"\b(adem|nggak panas|ga panas|tidak panas|nyaman seharian|gerah)\b", re.I), "bahan katun adem nyaman menyerap keringat"),
    (re.compile(r"\b(kondangan|nikahan|resepsi|lamaran|pesta|wisuda)\b", re.I), "acara formal semi formal kondangan kebaya outer mewah"),
    (re.compile(r"\b(ngantor|kantor|kerja|meeting|rapat)\b", re.I), "busana kerja kantor formal rapi blus outer"),
    (re.compile(r"\b(hangout|jalan|santai|nongkrong|kasual|daily)\b", re.I), "gaya kasual santai sehari-hari"),
    (re.compile(r"\b(kado|hadiah|buat ibu|buat mama|oleh-oleh)\b", re.I), "rekomendasi hadiah kado elegan eksklusif"),
    (re.compile(r"\b(murah|murmer|terjangkau|hemat|budget)\b", re.I), "harga terjangkau ekonomis"),
    (re.compile(r"\b(nyuci|cuci|setrika|rawat|luntur|jemur)\b", re.I), "perawatan pencucian penyetrikaan kain batik"),
    (re.compile(r"\b(tuker|tukar|retur|kegedean|kekecilan|rusak|komplain)\b", re.I), "kebijakan penukaran retur barang video unboxing"),
    (re.compile(r"\b(bayar di tempat|cod|cicil|transfer|shopee|beli|order|pesan)\b", re.I), "cara pemesanan pembayaran pengiriman"),
    (re.compile(r"\b(toko|offline|gerai|alamat|lokasi|lihat langsung|fitting)\b", re.I), "alamat showroom gerai offline"),
    (re.compile(r"\b(ld|lingkar dada|muat|bb|ukuran|size|custom)\b", re.I), "panduan ukuran size chart lingkar dada custom size"),
    (re.compile(r"\b(po|pre-?order|ready|dikirim kapan|lama pengerjaan)\b", re.I), "ketersediaan stok ready stock estimasi pre-order 21 hari"),
]


class RAGService:
    def __init__(self):
        self.genai_client = genai.Client(api_key=settings.gemini_api_key)
        self.chroma_client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
        self.faq_col = self.chroma_client.get_collection("faq_batik")
        self.cat_col = self.chroma_client.get_collection("katalog_batik")
        self._emb_cache: dict[str, list[float]] = {}

    def _expand_query(self, text: str) -> str:
        """Perkaya bahasa percakapan sehari-hari dengan padanan istilah katalog/FAQ."""
        additions = [
            expansion
            for pattern, expansion in COLLOQUIAL_EXPANSIONS
            if pattern.search(text)
        ]
        if not additions:
            return text.strip()
        return f"{text.strip()} | Konteks relevan: {', '.join(additions)}"

    def _embed_query(self, text: str) -> list[float]:
        key = text.strip().lower()
        if key not in self._emb_cache:
            res = self.genai_client.models.embed_content(
                model=settings.gemini_embed_model,
                contents=text.strip(),
            )
            self._emb_cache[key] = res.embeddings[0].values
        return self._emb_cache[key]

    @staticmethod
    def _lexical_overlap_score(query: str, document: str) -> float:
        """Hitung proporsi kecocokan kata kunci penting (di luar stopword umum)."""
        stopwords = {
            "yang", "dan", "di", "ke", "dari", "untuk", "buat", "ada", "ga", "gak",
            "nggak", "tidak", "ini", "itu", "ya", "yah", "dong", "nih", "sih", "kak",
            "min", "aku", "saya", "kamu", "mau", "tanya", "apa", "gimana", "bagaimana",
            "berapa", "bisa", "kalau", "kalo", "sama", "dengan", "atau",
        }
        q_tokens = {
            tok for tok in re.findall(r"[a-z0-9]{2,}", query.lower())
            if tok not in stopwords
        }
        if not q_tokens:
            return 0.0
        doc_lower = document.lower()
        hits = sum(1 for tok in q_tokens if tok in doc_lower)
        return hits / len(q_tokens)

    def _rerank_candidates(
        self,
        raw_query: str,
        expanded_query: str,
        candidates: list[tuple[str, float]],
        max_distance: float,
        top_k: int,
    ) -> list[str]:
        """Gabungkan skor kemiripan vektor (75%) dan kecocokan kata kunci (25%)."""
        best_dist_by_doc: dict[str, float] = {}
        for doc, dist in candidates:
            if dist <= max_distance:
                if doc not in best_dist_by_doc or dist < best_dist_by_doc[doc]:
                    best_dist_by_doc[doc] = dist

        scored: list[tuple[float, str]] = []
        combined_q = f"{raw_query} {expanded_query}"
        for doc, dist in best_dist_by_doc.items():
            semantic_sim = max(0.0, 1.0 - dist)
            lexical_sim = self._lexical_overlap_score(combined_q, doc)
            hybrid_score = (0.75 * semantic_sim) + (0.25 * lexical_sim)
            scored.append((hybrid_score, doc))

        scored.sort(key=lambda item: item[0], reverse=True)
        return [doc for _, doc in scored[:top_k]]

    def search_faq(
        self,
        query: str,
        bq_code: Optional[str] = None,
        n_results: int = 4,
        max_distance: float = 0.62,
    ) -> list[str]:
        """Pencarian hybrid FAQ menggunakan metadata BQ + multi-query vector embedding."""
        try:
            total_docs = self.faq_col.count()
            if total_docs == 0:
                return []
            k = min(max(n_results * 2, 4), total_docs)

            expanded = self._expand_query(query)
            q_emb_raw = self._embed_query(query)
            q_emb_exp = self._embed_query(expanded) if expanded != query.strip() else q_emb_raw

            candidates: list[tuple[str, float]] = []

            # 1. Pencarian terarah berdasarkan metadata bq_terkait
            if bq_code and bq_code not in {"BQ-16", "N/A"}:
                try:
                    meta_res = self.faq_col.query(
                        query_embeddings=[q_emb_exp],
                        n_results=k,
                        where={"bq_terkait": bq_code},
                        include=["documents", "distances"],
                    )
                    for doc, dist in zip(
                        meta_res.get("documents", [[]])[0],
                        meta_res.get("distances", [[]])[0],
                    ):
                        # Beri sedikit bonus kedekatan untuk metadata BQ yang cocok
                        candidates.append((doc, max(0.0, float(dist) - 0.06)))
                except Exception:
                    pass

            # 2. Pencarian semantik global (query asli + query ter-ekspansi)
            query_vectors = [q_emb_raw] if q_emb_exp == q_emb_raw else [q_emb_raw, q_emb_exp]
            res = self.faq_col.query(
                query_embeddings=query_vectors,
                n_results=k,
                include=["documents", "distances"],
            )
            for doc_list, dist_list in zip(
                res.get("documents", []),
                res.get("distances", []),
            ):
                for doc, dist in zip(doc_list, dist_list):
                    candidates.append((doc, float(dist)))

            return self._rerank_candidates(
                raw_query=query,
                expanded_query=expanded,
                candidates=candidates,
                max_distance=max_distance,
                top_k=n_results,
            )
        except Exception as e:
            print(f"[RAG FAQ Error]: {e}")
            return []

    def search_catalog_semantic(
        self,
        query: str,
        n_results: int = 4,
        max_distance: float = 0.65,
    ) -> list[str]:
        """Pencarian semantik katalog berbasis embedding untuk bahasa natural & kasual."""
        try:
            total_docs = self.cat_col.count()
            if total_docs == 0:
                return []
            k = min(max(n_results * 2, 5), total_docs)

            expanded = self._expand_query(query)
            q_emb_raw = self._embed_query(query)
            q_emb_exp = self._embed_query(expanded) if expanded != query.strip() else q_emb_raw

            query_vectors = [q_emb_raw] if q_emb_exp == q_emb_raw else [q_emb_raw, q_emb_exp]
            res = self.cat_col.query(
                query_embeddings=query_vectors,
                n_results=k,
                include=["documents", "distances"],
            )

            candidates: list[tuple[str, float]] = []
            for doc_list, dist_list in zip(
                res.get("documents", []),
                res.get("distances", []),
            ):
                for doc, dist in zip(doc_list, dist_list):
                    candidates.append((doc, float(dist)))

            return self._rerank_candidates(
                raw_query=query,
                expanded_query=expanded,
                candidates=candidates,
                max_distance=max_distance,
                top_k=n_results,
            )
        except Exception as e:
            print(f"[RAG Catalog Error]: {e}")
            return []