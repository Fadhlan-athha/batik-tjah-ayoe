"""
Modul loader data dan model untuk Dashboard Admin Batik Tjah Ayoe.
Semua data di-cache dengan st.cache_data agar tidak di-load ulang tiap rerun.
"""
import base64
import json
import os
import urllib.request
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import streamlit as st
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Path dasar folder dashboard
BASE_DIR = Path(__file__).parent.parent
DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR / "models"
ASSETS_DIR = BASE_DIR / "assets" / "produk"

# Mapping kategori produk ke nama folder gambar
KATEGORI_TO_FOLDER = {
    'Atasan Batik': 'atasanbatik',
    'Atasan': 'atasan',
    'Set Pakaian Tradisional': 'setpakaiantradisional',
    'Outer Batik': 'outerbatik',
    'Bawahan': 'bawahan',
}


@st.cache_data(ttl=3600)
def load_katalog():
    """Load dataset katalog 33 produk."""
    df = pd.read_csv(DATA_DIR / "katalog.csv")
    df["Harga_Numerik"] = df["Harga"].str.replace(",", "").astype(int)
    df["Rating_Numerik"] = df["Rating"].str.replace(",", ".").astype(float)
    df["Harga_Format"] = df["Harga_Numerik"].apply(lambda x: f"Rp {x:,.0f}".replace(",", "."))
    df["Jumlah_Size"] = df["Size"].fillna("").apply(
        lambda x: len([s for s in str(x).split(",") if s.strip()])
    )
    df["Jumlah_Warna"] = df["Warna"].fillna("").apply(
        lambda x: len([s for s in str(x).split(",") if s.strip()])
    )
    return df


@st.cache_data(ttl=3600)
def load_faq():
    """Load dataset 35 FAQ terkurasi."""
    df = pd.read_csv(DATA_DIR / "faq.csv")
    return df


@st.cache_resource
def load_model():
    """Load model prediksi harga."""
    model_path = MODELS_DIR / "model_harga.pkl"
    if not model_path.exists():
        return None
    return joblib.load(model_path)


@st.cache_data(ttl=3600)
def compute_similarity_matrix():
    """Hitung similarity matrix 33x33 TF-IDF + Cosine."""
    df = load_katalog()
    df["text_features"] = (
        df["Deskripsi"].fillna("") + " " +
        df["Kategori"].fillna("") + " " +
        df["Teknik Pembuatan"].fillna("") + " " +
        df["Motif"].fillna("") + " " +
        df["Bahan"].fillna("") + " " +
        df["Jenis Pewarna"].fillna("")
    )
    vectorizer = TfidfVectorizer(max_features=200, ngram_range=(1, 2), min_df=1)
    tfidf_matrix = vectorizer.fit_transform(df["text_features"])
    similarity = cosine_similarity(tfidf_matrix)
    return similarity, df["Nama"].tolist(), df["ID"].tolist()


@st.cache_data(ttl=3600)
def generate_dummy_metrics(seed: int = 42):
    """Generate stok, penjualan, rating dummy yang konsisten."""
    df = load_katalog()
    rng = np.random.default_rng(seed)
    df["Stok_Dummy"] = rng.integers(2, 26, size=len(df))
    df["Terjual_Dummy"] = rng.integers(5, 60, size=len(df))
    df["Rating_Dummy"] = np.round(rng.uniform(4.0, 5.0, size=len(df)), 1)
    df["Ulasan_Dummy"] = (df["Terjual_Dummy"] * rng.uniform(0.6, 1.2, size=len(df))).astype(int)

    def categorize_stok(stok):
        if stok < 5:
            return "Stok Tipis"
        elif stok < 10:
            return "Terbatas"
        return "Tersedia"
    df["Status_Stok"] = df["Stok_Dummy"].apply(categorize_stok)
    return df


def _find_image_file(product_id: str, kategori: str):
    """Cari file gambar untuk produk di folder yang sesuai kategorinya."""
    folder_name = KATEGORI_TO_FOLDER.get(kategori)
    if not folder_name:
        return None
    folder_path = ASSETS_DIR / folder_name
    if not folder_path.exists():
        return None
    exact = folder_path / f"{product_id}.webp"
    if exact.exists():
        return exact
    for file in sorted(folder_path.glob(f"{product_id}*.webp")):
        return file
    return None


@st.cache_data(ttl=3600)
def get_image_base64(product_id: str, kategori: str):
    """
    Return data URL base64 untuk gambar produk.
    Dipakai di HTML inline card. Return None jika tidak ada.
    """
    file_path = _find_image_file(product_id, kategori)
    if not file_path:
        return None
    with open(file_path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"data:image/webp;base64,{b64}"


def format_rupiah(value: int) -> str:
    """Format rupiah dengan separator titik Indonesia."""
    return f"Rp {value:,.0f}".replace(",", ".")


def format_rupiah_short(value: int) -> str:
    """Format singkat untuk KPI (Rp 798K, Rp 1,5M)."""
    if value >= 1_000_000:
        return f"Rp {value/1_000_000:.1f}M".replace(".", ",")
    elif value >= 1_000:
        return f"Rp {value/1_000:.0f}K"
    return f"Rp {value}"


# =============================================================================
# LOADER & AKSI PESANAN REAL-TIME (DARI BACKEND FASTAPI / FILE LOKAL)
# =============================================================================
def _get_backend_api_url() -> str:
    try:
        if "BACKEND_API_URL" in st.secrets:
            return str(st.secrets["BACKEND_API_URL"]).rstrip("/")
    except Exception:
        pass
    return os.getenv("BACKEND_API_URL", "http://localhost:8000").rstrip("/")


def _local_orders_file() -> Path:
    return BASE_DIR.parent / "backend" / "data" / "orders.json"


def fetch_live_orders() -> dict:
    """Ambil data pesanan real-time dari Backend FastAPI (fallback ke file lokal)."""
    api_url = f"{_get_backend_api_url()}/orders"
    try:
        req = urllib.request.Request(api_url, method="GET")
        with urllib.request.urlopen(req, timeout=4) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            return {
                "source": "api",
                "orders": payload.get("orders", []),
                "metrics": payload.get("metrics", {}),
            }
    except Exception:
        local_path = _local_orders_file()
        orders = []
        if local_path.exists():
            try:
                orders = json.loads(local_path.read_text(encoding="utf-8"))
            except Exception:
                orders = []
        active = [o for o in orders if o.get("status") != "Dibatalkan"]
        return {
            "source": "local",
            "orders": orders,
            "metrics": {
                "total_revenue": sum(int(o.get("grand_total", 0)) for o in active),
                "total_orders": len(active),
                "total_items": sum(int(o.get("total_qty", 0)) for o in active),
                "pending_orders": sum(
                    1 for o in orders if o.get("status") in {"Menunggu Verifikasi", "Diproses"}
                ),
            },
        }


def update_live_order_status(order_number: str, new_status: str) -> bool:
    """Update status pesanan lewat API atau file lokal."""
    api_url = f"{_get_backend_api_url()}/orders/{order_number}/status"
    try:
        body = json.dumps({"status": new_status}).encode("utf-8")
        req = urllib.request.Request(
            api_url,
            data=body,
            headers={"Content-Type": "application/json"},
            method="PATCH",
        )
        with urllib.request.urlopen(req, timeout=4) as resp:
            if resp.status == 200:
                return True
    except Exception:
        pass

    local_path = _local_orders_file()
    if local_path.exists():
        try:
            orders = json.loads(local_path.read_text(encoding="utf-8"))
            for order in orders:
                if order.get("order_number") == order_number:
                    order["status"] = new_status
                    local_path.write_text(
                        json.dumps(orders, ensure_ascii=False, indent=2),
                        encoding="utf-8",
                    )
                    return True
        except Exception:
            pass
    return False


def delete_live_order(order_number: str) -> bool:
    """Hapus pesanan uji coba lewat API atau file lokal."""
    api_url = f"{_get_backend_api_url()}/orders/{order_number}"
    try:
        req = urllib.request.Request(api_url, method="DELETE")
        with urllib.request.urlopen(req, timeout=4) as resp:
            if resp.status == 200:
                return True
    except Exception:
        pass

    local_path = _local_orders_file()
    if local_path.exists():
        try:
            orders = json.loads(local_path.read_text(encoding="utf-8"))
            filtered = [o for o in orders if o.get("order_number") != order_number]
            if len(filtered) != len(orders):
                local_path.write_text(
                    json.dumps(filtered, ensure_ascii=False, indent=2),
                    encoding="utf-8",
                )
                return True
        except Exception:
            pass
    return False