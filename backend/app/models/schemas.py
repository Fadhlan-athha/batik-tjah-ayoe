from typing import List, Optional, Literal
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="Pertanyaan dari customer")
    history: List[ChatMessage] = Field(default_factory=list, description="Riwayat percakapan sebelumnya")
    active_product_id: Optional[str] = Field(None, description="ID produk yang lagi dibuka user di halaman detail")


class ProductCard(BaseModel):
    id: str
    nama: str
    kategori: str
    jenis_produk: str
    harga: int
    warna: str
    bahan: str
    motif: str
    size: str
    status_stok: str
    stok: int
    link: str
    alasan_rekomendasi: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str
    detected_bq: str
    intent: str
    products: List[ProductCard] = Field(default_factory=list)
    is_abstain: bool = False


class ExtractedQuery(BaseModel):
    bq_code: str = Field(..., description="Kode BQ-01 sampai BQ-16 yang paling relevan")
    intent: str = Field(..., description="Nama intent seperti price_filter, similar_product, care_guide, out_of_scope")
    is_out_of_scope: bool = Field(False, description="True kalau pertanyaan minta promo/diskon, ongkir luar negeri, data terjual per varian, program loyalty, atau hal di luar knowledge base")
    needs_clarification: bool = Field(False, description="True kalau pertanyaan terlalu ambigu jadi perlu tanya balik dulu")
    clarification_question: Optional[str] = None
    jenis_produk: Optional[str] = Field(None, description="Blus, Kebaya, Set Kebaya & Rok, Vest, Outer, atau Rok")
    max_price: Optional[int] = Field(None, description="Batas harga maksimal dalam Rupiah (misal 800000)")
    min_price: Optional[int] = Field(None, description="Batas harga minimal dalam Rupiah")
    sort_price_asc: bool = Field(False, description="True kalau user nyari produk paling murah")
    bahan: Optional[str] = Field(None, description="Katun, Duchess, Satin Duchess, atau Organza")
    motif: Optional[str] = Field(None, description="Kata kunci motif seperti Parang, Lereng, Bunga, Encim, Sogan, Polos, Stripe")
    warna: Optional[str] = Field(None, description="Warna atau nuansa seperti Navy, Merah, Pink, Coklat, Earth Tone, Pastel")
    occasion: Optional[str] = Field(None, description="Kasual, Semi Formal & Kerja, atau Formal & Kondangan")
    koleksi: Optional[str] = Field(None, description="Sekar Ayu atau Vienna")
    size: Optional[str] = Field(None, description="S, M, L, XL, All Size, atau Custom")
    only_ready_stock: bool = Field(False, description="True kalau user cuma mau yang ready stock dan bukan PO")
    target_product_name_or_id: Optional[str] = Field(None, description="Nama atau ID produk referensi pas user minta alternatif mirip (BQ-11) atau cek stok produk spesifik")