from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    gemini_api_key: str
    gemini_extractor_model: str = "gemini-3.5-flash-lite"
    gemini_chat_model: str = "gemini-3.5-flash-lite"
    gemini_fallback_model: str = "gemini-flash-lite-latest"
    gemini_embed_model: str = "gemini-embedding-001"
    chroma_persist_dir: str = "./chroma_db"
    catalog_csv_path: str = "data/processed/katalog_batik_tjah_ayoe_CLEAN.csv"
    faq_csv_path: str = "data/processed/faq_batik_tjah_ayoe_CLEAN.csv"
    similarity_matrix_path: str = "data/processed/similarity_matrix_33x33.csv"
    admin_whatsapp: str = "6281 3961 0577"

    class Config:
        env_file = ".env"


settings = Settings()