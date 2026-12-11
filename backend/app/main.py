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

# =============================================================================
# [TAMBAHAN - ADMIN DASHBOARD] Import service prediksi harga.
# Price predictor hanya di-load lazy saat endpoint /admin/predict-price dipanggil,
# jadi server tetap bisa start walaupun model .pkl belum tersedia.
# Chatbot engine, RAG service, catalog service, dan order store tidak diubah.
# =============================================================================
from app.services import price_predictor
# =============================================================================
# [END TAMBAHAN]
# =============================================================================

app = FastAPI(
    title="Batik Tjah Ayoe Hybrid RAG API",
    version="1.3.0",  # Bump dari 1.2.0 karena ada penambahan endpoint admin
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


# =============================================================================
# [TAMBAHAN - ADMIN DASHBOARD ENDPOINTS]
#
# Semua endpoint di bawah ini di-prefix dengan /admin untuk memisahkan dari
# endpoint publik (/chat, /products, /orders) yang dipakai frontend website.
#
# Endpoint ini dipanggil dari halaman admin React (ditempatkan di route
# /admin/* di frontend), bukan dari halaman customer-facing.
#
# IMPORTANT:
# - Tidak ada endpoint existing yang diubah atau dihapus.
# - Chatbot engine, RAG service, catalog service, dan order store tetap utuh.
# - Hanya price_predictor service baru yang di-import (lazy loading model .pkl).
# =============================================================================

class PricePredictionRequest(BaseModel):
    """Payload untuk endpoint /admin/predict-price."""
    kategori: str = Field(
        ...,
        description=(
            "Lini koleksi produk. Harus salah satu dari: "
            "'Atasan', 'Atasan Batik', 'Bawahan', 'Outer Batik', 'Set Pakaian Tradisional'."
        ),
    )
    teknik_pembuatan: str = Field(
        ...,
        description=(
            "Teknik pembatikan. Harus salah satu dari: "
            "'Batik Cap', 'Batik Kombinasi', 'Batik Printing', 'Opnaisel'."
        ),
    )
    jenis_pewarna: str = Field(
        ...,
        description="Jenis pewarna. Salah satu dari: 'Alami' atau 'Sintetis'.",
    )
    jumlah_size: int = Field(
        ...,
        ge=1,
        le=6,
        description="Jumlah variasi ukuran yang ditawarkan (1-6).",
    )
    jumlah_warna: int = Field(
        ...,
        ge=1,
        le=5,
        description="Jumlah variasi warna yang ditawarkan (1-5).",
    )


class PricePredictionResponse(BaseModel):
    """Response body untuk endpoint /admin/predict-price."""
    predicted_price: int = Field(..., description="Estimasi harga ritel (Rupiah)")
    predicted_price_lower: int = Field(..., description="Batas bawah (pred - MAE)")
    predicted_price_upper: int = Field(..., description="Batas atas (pred + MAE)")
    mae: float = Field(..., description="Mean Absolute Error LOOCV dari model")
    r2: float = Field(..., description="R2 score LOOCV dari model")
    model_name: str = Field(..., description="Nama algoritma (e.g. 'Ridge (alpha=10)')")
    feature_contribution: dict[str, float] = Field(
        default_factory=dict,
        description=(
            "Kontribusi relatif tiap feature group pada prediksi, dalam persentase 0-100. "
            "Dihitung dari absolut Ridge coefficient."
        ),
    )


@app.post("/admin/predict-price", response_model=PricePredictionResponse)
def admin_predict_price_endpoint(req: PricePredictionRequest):
    """
    Prediksi harga retail optimal untuk SKU baru menggunakan Ridge Regression.

    Dipanggil dari halaman Admin Dashboard /admin/prediksi. Model di-load
    dari file `app/models/model_harga.pkl` (singleton, cached).

    Contoh request:
        POST /admin/predict-price
        {
            "kategori": "Atasan Batik",
            "teknik_pembuatan": "Batik Cap",
            "jenis_pewarna": "Alami",
            "jumlah_size": 4,
            "jumlah_warna": 3
        }

    Contoh response:
        {
            "predicted_price": 798500,
            "predicted_price_lower": 621879,
            "predicted_price_upper": 975121,
            "mae": 176621.49,
            "r2": 0.166,
            "model_name": "Ridge (alpha=10)",
            "feature_contribution": {
                "Teknik Pembuatan": 42.3,
                "Kategori": 31.7,
                "Jenis Pewarna": 15.2,
                "Jumlah_Size": 7.1,
                "Jumlah_Warna": 3.7
            }
        }
    """
    try:
        result = price_predictor.predict_price(
            kategori=req.kategori,
            teknik_pembuatan=req.teknik_pembuatan,
            jenis_pewarna=req.jenis_pewarna,
            jumlah_size=req.jumlah_size,
            jumlah_warna=req.jumlah_warna,
        )
        return result
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediksi gagal: {str(e)[:200]}",
        )


@app.get("/admin/predict-price/metadata")
def admin_predict_price_metadata_endpoint():
    """
    Return metadata model (nama algoritma, metrik LOOCV, pilihan feature values).
    Dipakai Admin Dashboard untuk populate dropdown form tanpa hardcode.
    """
    try:
        return price_predictor.get_model_metadata()
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))

# =============================================================================
# [END TAMBAHAN - ADMIN DASHBOARD ENDPOINTS]
# =============================================================================
