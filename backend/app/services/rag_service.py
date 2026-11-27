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

    def search_faq(self, query: str, n_results: int = 3) -> list[str]:
        q_emb = self._embed_query(query)
        res = self.faq_col.query(query_embeddings=[q_emb], n_results=n_results)
        return res["documents"][0] if res["documents"] else []

    def search_catalog_semantic(self, query: str, n_results: int = 4) -> list[str]:
        q_emb = self._embed_query(query)
        res = self.cat_col.query(query_embeddings=[q_emb], n_results=n_results)
        return res["documents"][0] if res["documents"] else []