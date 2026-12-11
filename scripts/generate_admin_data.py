"""
Generate static data untuk Dashboard Admin Frontend.

Script ini membaca katalog.csv, faq.csv dari folder dashboard/data/,
lalu convert ke JavaScript modules yang bisa langsung di-import oleh
React components tanpa perlu backend untuk data statis ini.

Yang di-generate:
- src/data/adminKatalog.js   : 33 produk + enrichment (Harga_Numerik, dll)
- src/data/adminFaq.js        : 35 FAQ terkurasi
- src/data/adminSimilarity.js : matriks similarity 33x33 (TF-IDF + Cosine)
- src/data/adminMetrics.js    : dummy metrics seeded random (stok, terjual, rating)

Cara pakai:
    python3 scripts/generate_admin_data.py \\
        --dashboard-data ./dashboard/data \\
        --out-dir ./frontend/src/data
"""
import argparse
import json
import re
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# =============================================================================
# KONSTANTA
# =============================================================================
# Mapping kategori ke nama folder gambar (sinkron dengan dashboard streamlit)
KATEGORI_TO_FOLDER = {
    "Atasan Batik": "atasanbatik",
    "Atasan": "atasan",
    "Set Pakaian Tradisional": "setpakaiantradisional",
    "Outer Batik": "outerbatik",
    "Bawahan": "bawahan",
}

# Seed random dummy metrics sama persis dengan dashboard streamlit (seed=42)
DUMMY_SEED = 42


# =============================================================================
# HELPERS
# =============================================================================
def format_rupiah(value: int) -> str:
    """Format rupiah dengan separator titik Indonesia."""
    return f"Rp {value:,.0f}".replace(",", ".")


def categorize_stok(stok: int) -> str:
    """Kategorikan status stok berdasarkan ambang."""
    if stok < 5:
        return "Stok Tipis"
    elif stok < 10:
        return "Terbatas"
    return "Tersedia"


def slugify_id(product_id: str) -> str:
    """Normalisasi ID produk untuk cocok dengan nama folder gambar."""
    return product_id.strip().upper()


# =============================================================================
# LOADERS
# =============================================================================
def load_katalog(csv_path: Path) -> pd.DataFrame:
    """Load katalog dari CSV dan enrichment seperti di data_loader.py."""
    df = pd.read_csv(csv_path)

    # Konversi harga dari string "675,000" ke int 675000
    df["Harga_Numerik"] = df["Harga"].astype(str).str.replace(",", "").astype(int)

    # Konversi rating dari string "4,4" ke float 4.4
    df["Rating_Numerik"] = df["Rating"].astype(str).str.replace(",", ".").astype(float)

    # Format tampilan harga "Rp 675.000"
    df["Harga_Format"] = df["Harga_Numerik"].apply(format_rupiah)

    # Hitung jumlah variasi size dan warna
    df["Jumlah_Size"] = df["Size"].fillna("").apply(
        lambda x: len([s for s in str(x).split(",") if s.strip()])
    )
    df["Jumlah_Warna"] = df["Warna"].fillna("").apply(
        lambda x: len([s for s in str(x).split(",") if s.strip()])
    )
    return df


def load_faq(csv_path: Path) -> pd.DataFrame:
    """Load FAQ dari CSV."""
    return pd.read_csv(csv_path)


def generate_dummy_metrics(df: pd.DataFrame, seed: int = DUMMY_SEED) -> pd.DataFrame:
    """Generate stok, penjualan, rating dummy yang deterministik (sama persis Streamlit)."""
    rng = np.random.default_rng(seed)
    n = len(df)
    df = df.copy()
    df["Stok_Dummy"] = rng.integers(2, 26, size=n)
    df["Terjual_Dummy"] = rng.integers(5, 60, size=n)
    df["Rating_Dummy"] = np.round(rng.uniform(4.0, 5.0, size=n), 1)
    df["Ulasan_Dummy"] = (
        df["Terjual_Dummy"] * rng.uniform(0.6, 1.2, size=n)
    ).astype(int)
    df["Status_Stok"] = df["Stok_Dummy"].apply(categorize_stok)
    return df


def compute_similarity(df: pd.DataFrame) -> tuple[np.ndarray, list[str]]:
    """Compute TF-IDF + cosine similarity matrix 33x33."""
    text_features = (
        df["Deskripsi"].fillna("") + " " +
        df["Kategori"].fillna("") + " " +
        df["Teknik Pembuatan"].fillna("") + " " +
        df["Motif"].fillna("") + " " +
        df["Bahan"].fillna("") + " " +
        df["Jenis Pewarna"].fillna("")
    )
    vectorizer = TfidfVectorizer(max_features=200, ngram_range=(1, 2), min_df=1)
    tfidf_matrix = vectorizer.fit_transform(text_features)
    similarity = cosine_similarity(tfidf_matrix)
    return similarity, df["ID"].tolist()


# =============================================================================
# EMITTERS
# =============================================================================
def write_katalog_module(df: pd.DataFrame, out_path: Path) -> None:
    """Export data katalog ke modul JavaScript."""
    records = []
    for _, row in df.iterrows():
        records.append({
            "id": row["ID"],
            "nama": row["Nama"],
            "link": row.get("Link", ""),
            "kategori": row["Kategori"],
            "deskripsi": row.get("Deskripsi", ""),
            "teknikPembuatan": row["Teknik Pembuatan"],
            "jenisPewarna": row["Jenis Pewarna"],
            "warna": row.get("Warna", ""),
            "size": row.get("Size", ""),
            "bahan": row.get("Bahan", ""),
            "motif": row.get("Motif", ""),
            "harga": int(row["Harga_Numerik"]),
            "hargaFormat": row["Harga_Format"],
            "ratingReal": float(row["Rating_Numerik"]),
            "jumlahSize": int(row["Jumlah_Size"]),
            "jumlahWarna": int(row["Jumlah_Warna"]),
            # Dummy metrics (seeded random, konsisten dengan streamlit)
            "stokDummy": int(row["Stok_Dummy"]),
            "terjualDummy": int(row["Terjual_Dummy"]),
            "ratingDummy": float(row["Rating_Dummy"]),
            "ulasanDummy": int(row["Ulasan_Dummy"]),
            "statusStok": row["Status_Stok"],
            # Folder gambar (dipakai untuk build image URL di FE)
            "imageFolder": KATEGORI_TO_FOLDER.get(row["Kategori"], "atasan"),
        })

    # Build file JS
    body = json.dumps(records, ensure_ascii=False, indent=2)
    content = (
        "// Data katalog 33 produk Batik Tjah Ayoe.\n"
        "// FILE INI DI-GENERATE OTOMATIS oleh scripts/generate_admin_data.py.\n"
        "// Jangan edit manual - update CSV di dashboard/data/katalog.csv lalu re-run script.\n\n"
        f"export const KATALOG = {body};\n\n"
        "export default KATALOG;\n"
    )
    out_path.write_text(content, encoding="utf-8")


def write_faq_module(df: pd.DataFrame, out_path: Path) -> None:
    """Export FAQ ke modul JavaScript."""
    records = []
    for _, row in df.iterrows():
        records.append({
            "id": row["id"],
            "kategoriFaq": row["kategori_faq"],
            "pertanyaan": row["pertanyaan"],
            "jawaban": row["jawaban"],
            "sumber": row.get("sumber", "") if pd.notna(row.get("sumber")) else "",
            "catatanKeterbatasan": (
                row.get("catatan_keterbatasan", "")
                if pd.notna(row.get("catatan_keterbatasan")) else ""
            ),
        })

    body = json.dumps(records, ensure_ascii=False, indent=2)
    content = (
        "// Data 35 FAQ Batik Tjah Ayoe.\n"
        "// FILE INI DI-GENERATE OTOMATIS oleh scripts/generate_admin_data.py.\n"
        "// Jangan edit manual - update CSV di dashboard/data/faq.csv lalu re-run script.\n\n"
        f"export const FAQ = {body};\n\n"
        "export default FAQ;\n"
    )
    out_path.write_text(content, encoding="utf-8")


def write_similarity_module(
    similarity: np.ndarray, ids: list[str], out_path: Path
) -> None:
    """Export similarity matrix ke modul JavaScript.

    Format: {id: [{ targetId, score }, ...]} - sudah di-sort descending
    kecuali diri sendiri, jadi FE tinggal ambil top-N.
    """
    # Round skor ke 4 digit untuk kurangi ukuran file
    data = {}
    for i, source_id in enumerate(ids):
        scores = similarity[i]
        # Urutkan descending, kecuali diri sendiri
        pairs = [
            {"targetId": ids[j], "score": round(float(scores[j]), 4)}
            for j in np.argsort(scores)[::-1]
            if j != i
        ]
        data[source_id] = pairs

    body = json.dumps(data, ensure_ascii=False, indent=2)
    content = (
        "// Similarity matrix 33x33 Batik Tjah Ayoe (TF-IDF + Cosine Similarity).\n"
        "// FILE INI DI-GENERATE OTOMATIS oleh scripts/generate_admin_data.py.\n"
        "// Struktur: { sourceId: [ { targetId, score }, ... ] } (sorted desc).\n\n"
        f"export const SIMILARITY = {body};\n\n"
        "export default SIMILARITY;\n"
    )
    out_path.write_text(content, encoding="utf-8")


def write_feature_values_module(bundle_path: Path, out_path: Path) -> None:
    """Export feature values dari model.pkl buat dropdown form prediksi."""
    import joblib
    bundle = joblib.load(bundle_path)
    feature_values = bundle["feature_values"]
    metrics = bundle["metrics"]

    # Casting numpy types ke native Python agar json serializable
    serializable_values = {k: list(map(str, v)) for k, v in feature_values.items()}
    serializable_metrics = {
        "loocv_r2": float(metrics["loocv_r2"]),
        "loocv_mae": float(metrics["loocv_mae"]),
        "loocv_rmse": float(metrics["loocv_rmse"]),
        "loocv_mape": float(metrics["loocv_mape"]),
        "best_model_name": str(bundle["best_model_name"]),
    }

    body = json.dumps({
        "featureValues": serializable_values,
        "metrics": serializable_metrics,
    }, ensure_ascii=False, indent=2)

    content = (
        "// Metadata model prediksi harga (feature values + metrics).\n"
        "// FILE INI DI-GENERATE OTOMATIS oleh scripts/generate_admin_data.py.\n"
        "// Dipakai buat dropdown form Prediksi dan badge R2/MAE di header.\n\n"
        f"export const MODEL_META = {body};\n\n"
        "export default MODEL_META;\n"
    )
    out_path.write_text(content, encoding="utf-8")


# =============================================================================
# MAIN
# =============================================================================
def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--dashboard-data",
        type=Path,
        required=True,
        help="Path ke folder dashboard/data (yang berisi katalog.csv, faq.csv)"
    )
    parser.add_argument(
        "--model-pkl",
        type=Path,
        required=True,
        help="Path ke file model_harga.pkl untuk ekstrak feature values + metrics"
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        required=True,
        help="Folder output untuk file JS yang di-generate"
    )
    args = parser.parse_args()

    # Load CSV
    katalog_csv = args.dashboard_data / "katalog.csv"
    faq_csv = args.dashboard_data / "faq.csv"
    assert katalog_csv.exists(), f"Tidak ketemu: {katalog_csv}"
    assert faq_csv.exists(), f"Tidak ketemu: {faq_csv}"
    assert args.model_pkl.exists(), f"Tidak ketemu: {args.model_pkl}"

    print(f"[INFO] Baca katalog dari {katalog_csv}")
    df = load_katalog(katalog_csv)
    print(f"[INFO] Jumlah produk: {len(df)}")

    df = generate_dummy_metrics(df)
    print(f"[INFO] Dummy metrics generated (seed={DUMMY_SEED})")

    print(f"[INFO] Baca FAQ dari {faq_csv}")
    faq_df = load_faq(faq_csv)
    print(f"[INFO] Jumlah FAQ: {len(faq_df)}")

    print("[INFO] Hitung similarity matrix TF-IDF + Cosine...")
    similarity, ids = compute_similarity(df)
    print(f"[INFO] Similarity matrix shape: {similarity.shape}")

    # Ensure output folder exists
    args.out_dir.mkdir(parents=True, exist_ok=True)

    # Write JS modules
    write_katalog_module(df, args.out_dir / "adminKatalog.js")
    print(f"[OK] {args.out_dir}/adminKatalog.js")

    write_faq_module(faq_df, args.out_dir / "adminFaq.js")
    print(f"[OK] {args.out_dir}/adminFaq.js")

    write_similarity_module(similarity, ids, args.out_dir / "adminSimilarity.js")
    print(f"[OK] {args.out_dir}/adminSimilarity.js")

    write_feature_values_module(args.model_pkl, args.out_dir / "adminModelMeta.js")
    print(f"[OK] {args.out_dir}/adminModelMeta.js")

    print("\n[DONE] Semua static data admin berhasil di-generate.")


if __name__ == "__main__":
    main()
