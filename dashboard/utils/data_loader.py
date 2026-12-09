"""
Modul loader data dan model untuk Dashboard Admin Batik Tjah Ayoe.
Semua data di-cache dengan st.cache_data agar tidak di-load ulang tiap rerun.

CATATAN: Dataset `katalog.csv` versi clean (output notebook EDA section 4.6)
sudah berisi 20 kolom dengan Harga int dan Rating float, plus 4 kolom engineered
(Harga_Format, Jumlah_Size, Jumlah_Warna, Status_Stok). Loader ini auto-detect
versi CSV (clean atau raw) agar tetap backward compatible.
"""
import streamlit as st
import pandas as pd
import numpy as np
import joblib
import base64
from pathlib import Path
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
    """
    Load dataset katalog 33 produk.

    Auto-detect versi CSV:
    - Clean (notebook EDA v2+): Harga sudah int, Rating sudah float, kolom
      engineered (Harga_Format, Jumlah_Size, Jumlah_Warna, Status_Stok) sudah ada
    - Raw (versi lama): Harga masih string "675,000", Rating "4,6", perlu parse
    """
    df = pd.read_csv(DATA_DIR / "katalog.csv")

    # Auto-detect: kalau kolom Harga sudah numeric, berarti CSV clean
    if pd.api.types.is_numeric_dtype(df["Harga"]):
        # CSV clean - tidak perlu parse, cuma alias untuk backward compat
        df["Harga_Numerik"] = df["Harga"]
        df["Rating_Numerik"] = df["Rating"]
        # Harga_Format, Jumlah_Size, Jumlah_Warna sudah ada di CSV, skip
    else:
        # CSV raw legacy - parse manual
        df["Harga_Numerik"] = df["Harga"].str.replace(",", "").astype(int)
        df["Rating_Numerik"] = df["Rating"].str.replace(",", ".").astype(float)
        df["Harga_Format"] = df["Harga_Numerik"].apply(
            lambda x: f"Rp {x:,.0f}".replace(",", ".")
        )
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
def generate_dummy_metrics():
    """
    Load metric dummy (Stok, Jumlah Terjual, Rating) langsung dari CSV.

    PERUBAHAN: Sebelumnya fungsi ini generate random dengan seed 42 di memory.
    Sekarang baca langsung dari kolom CSV (Stok, Jumlah Terjual, Rating) yang
    sudah di-generate dengan seed 26112026 di source dataset (lihat
    README_DATASET.md section 6).

    Alasan: konsistensi antara dataset, chatbot RAG, dan dashboard. Semua
    konsumer baca angka yang sama persis, tidak ada drift karena random seed
    beda.

    Kolom alias dipertahankan (Stok_Dummy, Terjual_Dummy, Rating_Dummy) agar
    kode downstream yang masih refer ke nama alias tetap jalan tanpa breaking
    changes.
    """
    df = load_katalog()

    # Alias ke nama kolom lama agar kode downstream tetap jalan
    # Nilai diambil persis dari CSV (sudah dummy dengan seed 26112026)
    df["Stok_Dummy"] = df["Stok"].astype(int)
    df["Terjual_Dummy"] = df["Jumlah Terjual"].astype(int)
    df["Rating_Dummy"] = df["Rating_Numerik"]

    # Ulasan_Dummy tidak ada di CSV, derive dari Terjual_Dummy dengan multiplier
    # deterministik berdasarkan ID produk (bukan random) agar reproducible
    def derive_ulasan(terjual, id_str):
        # Multiplier deterministik dari hash ID (0.6 - 1.2)
        seed_from_id = sum(ord(c) for c in str(id_str)) % 100
        multiplier = 0.6 + (seed_from_id / 100) * 0.6
        return int(terjual * multiplier)

    df["Ulasan_Dummy"] = df.apply(
        lambda row: derive_ulasan(row["Terjual_Dummy"], row["ID"]), axis=1
    )

    # Status_Stok sudah ada di CSV clean, kalau tidak ada derive dari Stok
    if "Status_Stok" not in df.columns:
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
    # Coba exact match dulu (misal ID002.webp)
    exact = folder_path / f"{product_id}.webp"
    if exact.exists():
        return exact
    # Coba dengan suffix varian warna (misal ID001Navy.webp)
    for file in sorted(folder_path.glob(f"{product_id}*.webp")):
        return file
    return None


@st.cache_data(ttl=3600)
def get_image_base64(product_id: str, kategori: str):
    """
    Return data URL base64 untuk gambar produk.
    Dipakai di HTML inline card. Return None jika tidak ada.
    Di-cache agar encoding tidak diulang tiap rerun.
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
