from typing import Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.models.schemas import ChatRequest, ChatResponse, ProductCard
from app.services.chatbot_engine import ChatbotEngine
from app.services.order_store import (
    create_order,
    delete_order,
    list_orders,
    update_order_status,
)

app = FastAPI(
    title="Batik Tjah Ayoe Hybrid RAG API",
    version="1.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = ChatbotEngine()


class OrderCreatePayload(BaseModel):
    order_number: str
    customer: dict[str, Any] = Field(default_factory=dict)
    items: list[dict[str, Any]] = Field(default_factory=list)
    payment_method: str = "-"
    shipping_option: dict[str, Any] = Field(default_factory=dict)
    summary: dict[str, Any] = Field(default_factory=dict)
    grand_total: int = 0
    status: str = "Menunggu Verifikasi"


class OrderStatusPayload(BaseModel):
    status: str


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


@app.get("/orders")
def get_orders_endpoint():
    orders = list_orders()
    active_orders = [o for o in orders if o.get("status") != "Dibatalkan"]
    total_revenue = sum(int(o.get("grand_total", 0)) for o in active_orders)
    total_items = sum(int(o.get("total_qty", 0)) for o in active_orders)
    pending_count = sum(
        1 for o in orders if o.get("status") in {"Menunggu Verifikasi", "Diproses"}
    )
    return {
        "orders": orders,
        "metrics": {
            "total_revenue": total_revenue,
            "total_orders": len(active_orders),
            "total_items": total_items,
            "pending_orders": pending_count,
        },
    }


@app.post("/orders")
def create_order_endpoint(payload: OrderCreatePayload):
    saved = create_order(payload.model_dump())
    return {"ok": True, "order": saved}


@app.patch("/orders/{order_number}/status")
def update_order_status_endpoint(order_number: str, payload: OrderStatusPayload):
    updated = update_order_status(order_number, payload.status)
    if not updated:
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan")
    return {"ok": True, "order": updated}


@app.delete("/orders/{order_number}")
def delete_order_endpoint(order_number: str):
    removed = delete_order(order_number)
    if not removed:
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan")
    return {"ok": True}