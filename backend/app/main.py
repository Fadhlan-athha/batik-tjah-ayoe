from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.models.schemas import ChatRequest, ChatResponse, ProductCard
from app.services.chatbot_engine import ChatbotEngine

app = FastAPI(
    title="Batik Tjah Ayoe Product Discovery Chatbot API",
    version="1.0.0",
    description="Hybrid RAG + Structured Filtering API untuk Batik Tjah Ayoe",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = ChatbotEngine()


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Batik Tjah Ayoe Chatbot"}


@app.get("/catalog", response_model=list[ProductCard])
def list_catalog():
    return [engine.catalog._to_product_card(row) for _, row in engine.catalog.df.iterrows()]


@app.post("/chat", response_model=ChatResponse)
def chat_endpoint(payload: ChatRequest):
    if not payload.message.strip():
        raise HTTPException(status_code=400, detail="Pesan tidak boleh kosong.")
    try:
        return engine.handle_chat(payload)
    except Exception:
        return ChatResponse(
            reply=(
                "Maaf, layanan asisten AI sedang sibuk atau mencapai batas kuota sementara. "
                f"Silakan coba beberapa saat lagi atau hubungi admin kami langsung via WhatsApp di {settings.admin_whatsapp}."
            ),
            detected_bq="ERROR_FALLBACK",
            intent="service_unavailable",
            products=[],
            is_abstain=True,
        )


@app.get("/products/similar/{product_id}", response_model=list[ProductCard])
def similar_products_endpoint(product_id: str, max_price: int | None = None):
    results = engine.catalog.find_similar_products(target_id=product_id, max_price_override=max_price)
    if not results:
        raise HTTPException(status_code=404, detail=f"Produk alternatif untuk {product_id} tidak ditemukan")
    return results