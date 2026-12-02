from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.models.schemas import ChatRequest, ChatResponse, ProductCard
from app.services.chatbot_engine import ChatbotEngine

app = FastAPI(
    title="Batik Tjah Ayoe Hybrid RAG API",
    version="1.1.0",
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
    return {"status": "ok"}


@app.post("/chat", response_model=ChatResponse)
def chat_endpoint(req: ChatRequest):
    return engine.handle_chat(req)


@app.get("/products/similar/{product_id}", response_model=list[ProductCard])
def similar_products_endpoint(
    product_id: str,
    max_price: int | None = None,
    cheaper_only: bool = False,
):
    results = engine.catalog.find_similar_products(
        target_id=product_id,
        max_price_override=max_price,
        cheaper_only=cheaper_only,
    )
    if not results:
        raise HTTPException(
            status_code=404,
            detail=f"Produk alternatif untuk {product_id} tidak ditemukan",
        )
    return results