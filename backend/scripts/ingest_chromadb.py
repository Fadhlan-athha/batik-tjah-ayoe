import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pandas as pd
import chromadb
from google import genai
from app.core.config import settings


def get_embeddings(client: genai.Client, texts: list[str]) -> list[list[float]]:
    response = client.models.embed_content(
        model=settings.gemini_embed_model,
        contents=texts,
    )
    return [emb.values for emb in response.embeddings]


def main():
    genai_client = genai.Client(api_key=settings.gemini_api_key)
    chroma_client = chromadb.PersistentClient(path=settings.chroma_persist_dir)

    for name in ["katalog_batik", "faq_batik"]:
        try:
            chroma_client.delete_collection(name)
        except Exception:
            pass

    # 1. Ingest Katalog Produk (33 dokumen)
    df_cat = pd.read_csv(settings.catalog_csv_path)
    cat_col = chroma_client.create_collection(name="katalog_batik", metadata={"hnsw:space": "cosine"})

    cat_docs = df_cat["search_text"].tolist()
    cat_ids = df_cat["ID"].tolist()
    cat_metas = [
        {
            "id": str(r["ID"]),
            "nama_bersih": str(r["nama_bersih"]),
            "kategori": str(r["Kategori"]),
            "jenis_produk": str(r["jenis_produk"]),
            "harga": int(r["Harga"]),
            "is_preorder": bool(r["is_preorder"]),
            "stok": int(r["Stok"]),
        }
        for _, r in df_cat.iterrows()
    ]
    cat_embeddings = get_embeddings(genai_client, cat_docs)
    cat_col.add(ids=cat_ids, documents=cat_docs, embeddings=cat_embeddings, metadatas=cat_metas)
    print(f"Berhasil ingest {len(cat_ids)} produk ke koleksi 'katalog_batik'.")

    # 2. Ingest FAQ (35 dokumen)
    df_faq = pd.read_csv(settings.faq_csv_path)
    faq_col = chroma_client.create_collection(name="faq_batik", metadata={"hnsw:space": "cosine"})

    faq_docs = df_faq["search_text"].tolist()
    faq_ids = df_faq["id"].tolist()
    faq_metas = [
        {
            "id": str(r["id"]),
            "kategori_faq": str(r["kategori_faq"]),
            "bq_terkait": str(r["bq_terkait"]),
            "is_resmi_umkm": bool(r["is_resmi_umkm"]),
        }
        for _, r in df_faq.iterrows()
    ]
    faq_embeddings = get_embeddings(genai_client, faq_docs)
    faq_col.add(ids=faq_ids, documents=faq_docs, embeddings=faq_embeddings, metadatas=faq_metas)
    print(f"Berhasil ingest {len(faq_ids)} entri ke koleksi 'faq_batik'.")


if __name__ == "__main__":
    main()