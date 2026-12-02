from typing import Optional
import chromadb
from google import genai
from app.core.config import settings


class RAGService:
    def __init__(self):
        self.genai_client = genai.Client(api_key=settings.gemini_api_key)
        self.chroma_client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
        self.faq_col = self.chroma_client.get_collection("faq_batik")
        self.cat_col = self.chroma_client.get_collection("katalog_batik")
        self._emb_cache: dict[str, list[float]] = {}

    def _embed_query(self, text: str) -> list[float]:
        key = text.strip().lower()
        if key not in self._emb_cache:
            res = self.genai_client.models.embed_content(
                model=settings.gemini_embed_model,
                contents=text,
            )
            self._emb_cache[key] = res.embeddings[0].values
        return self._emb_cache[key]

    def search_faq(
        self,
        query: str,
        bq_code: Optional[str] = None,
        n_results: int = 3,
        max_distance: float = 0.48,
    ) -> list[str]:
        q_emb = self._embed_query(query)
        docs_collected: list[str] = []

        # 1. Prioritaskan FAQ yang memiliki metadata bq_terkait sesuai hasil ekstraksi
        if bq_code and bq_code not in {"BQ-16", "N/A"}:
            meta_res = self.faq_col.query(
                query_embeddings=[q_emb],
                n_results=n_results,
                where={"bq_terkait": bq_code},
                include=["documents", "distances"],
            )
            if meta_res.get("documents") and meta_res["documents"][0]:
                for doc, dist in zip(meta_res["documents"][0], meta_res["distances"][0]):
                    if dist <= max_distance + 0.08 and doc not in docs_collected:
                        docs_collected.append(doc)

        # 2. Lengkapi dengan pencarian semantik umum yang lolos threshold kemiripan
        res = self.faq_col.query(
            query_embeddings=[q_emb],
            n_results=n_results,
            include=["documents", "distances"],
        )
        if res.get("documents") and res["documents"][0]:
            for doc, dist in zip(res["documents"][0], res["distances"][0]):
                if dist <= max_distance and doc not in docs_collected:
                    docs_collected.append(doc)

        return docs_collected[:n_results]

    def search_catalog_semantic(
        self,
        query: str,
        n_results: int = 4,
        max_distance: float = 0.50,
    ) -> list[str]:
        q_emb = self._embed_query(query)
        res = self.cat_col.query(
            query_embeddings=[q_emb],
            n_results=n_results,
            include=["documents", "distances"],
        )
        if not res.get("documents") or not res["documents"][0]:
            return []
        return [
            doc
            for doc, dist in zip(res["documents"][0], res["distances"][0])
            if dist <= max_distance
        ]