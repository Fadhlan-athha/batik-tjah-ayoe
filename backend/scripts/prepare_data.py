import os
import re
import pandas as pd

RAW_DIR = "data/raw"
OUT_DIR = "data/processed"

COLOR_TOKENS = [
    "Abu-abu", "Navy", "Putih", "Pink", "Biru", "Hitam", "Merah", "Hijau",
    "Maroon", "Coklat", "Kuning", "Ungu", "Sage", "Cream", "Copper", "Pastel"
]

FAQ_BQ_MAP = {
    "FAQ-001": "BQ-01", "FAQ-002": "BQ-01", "FAQ-003": "BQ-01", "FAQ-004": "BQ-01",
    "FAQ-005": "BQ-02", "FAQ-006": "BQ-03", "FAQ-007": "BQ-02, BQ-04", "FAQ-008": "BQ-05",
    "FAQ-009": "BQ-05, BQ-06", "FAQ-010": "BQ-06", "FAQ-011": "BQ-09", "FAQ-012": "BQ-09",
    "FAQ-013": "BQ-13", "FAQ-014": "BQ-10", "FAQ-015": "BQ-12", "FAQ-016": "BQ-13",
    "FAQ-017": "BQ-04, BQ-12", "FAQ-018": "BQ-10, BQ-13", "FAQ-019": "BQ-15", "FAQ-020": "BQ-13",
    "FAQ-021": "BQ-13", "FAQ-022": "BQ-13", "FAQ-023": "BQ-13, BQ-16", "FAQ-024": "BQ-13",
    "FAQ-025": "BQ-01, BQ-13", "FAQ-026": "BQ-14", "FAQ-027": "BQ-14", "FAQ-028": "BQ-14",
    "FAQ-029": "BQ-14", "FAQ-030": "BQ-14", "FAQ-031": "BQ-14", "FAQ-032": "BQ-14",
    "FAQ-033": "BQ-01, BQ-05", "FAQ-034": "BQ-12", "FAQ-035": "BQ-13",
}


def load_raw_datasets() -> tuple[pd.DataFrame, pd.DataFrame]:
    files = os.listdir(RAW_DIR)

    faq_csv = [f for f in files if "faq" in f.lower() and f.endswith(".csv")]
    cat_csv = [f for f in files if "lengkap" in f.lower() and f.endswith(".csv")]
    xlsx_files = sorted([f for f in files if f.endswith(".xlsx")], reverse=True)

    # 1. Load FAQ (prioritaskan CSV fix terbaru, fallback ke Excel)
    if faq_csv:
        faq_path = os.path.join(RAW_DIR, faq_csv[0])
        df_faq = pd.read_csv(faq_path)
        print(f"Membaca FAQ dari CSV: {faq_path}")
    elif xlsx_files:
        xlsx_path = os.path.join(RAW_DIR, xlsx_files[0])
        df_faq = pd.read_excel(xlsx_path, sheet_name="FAQ Batik Tjah Ayoe")
        print(f"Membaca FAQ dari Excel: {xlsx_path}")
    else:
        raise FileNotFoundError("File dataset FAQ tidak ditemukan di folder data/raw/")

    # 2. Load Katalog (prioritaskan Excel terbaru (2).xlsx yang memiliki kolom Keterangan)
    if xlsx_files:
        xlsx_path = os.path.join(RAW_DIR, xlsx_files[0])
        df_cat = pd.read_excel(xlsx_path, sheet_name="LengkapKatalog Batik Tjah Ayoe")
        print(f"Membaca Katalog dari Excel: {xlsx_path}")
    elif cat_csv:
        cat_path = os.path.join(RAW_DIR, cat_csv[0])
        df_cat = pd.read_csv(cat_path)
        print(f"Membaca Katalog dari CSV: {cat_path}")
    else:
        raise FileNotFoundError("File dataset Katalog tidak ditemukan di folder data/raw/")

    return df_cat, df_faq


def clean_name(name: str) -> str:
    n = re.sub(r"^Batik Tjah Ayoe(?: by Riana Kusuma)?\s*-\s*", "", str(name).strip())
    return n.split("|")[0].strip()


def get_jenis_produk(row: pd.Series) -> str:
    text = f"{row['nama_bersih']} {row['Kategori']}".lower()
    if row["Kategori"] == "Set Pakaian Tradisional" or any(k in text for k in ["one set", "set kebaya", "set rok"]):
        return "Set Kebaya & Rok"
    if "vest" in text:
        return "Vest"
    if "outer" in text or "outwear" in text:
        return "Outer"
    if "kebaya" in text:
        return "Kebaya"
    if "blus" in text or "blouse" in text:
        return "Blus"
    if "rok" in text or row["Kategori"] == "Bawahan":
        return "Rok"
    return "Atasan"


def normalize_size(size_str: str) -> str:
    s = str(size_str).strip()
    if s == "M (LD 100 cm)":
        return "M"
    if s == "S & M":
        return "S, M"
    if s.startswith("Kebaya ") and "Rok All Size" in s:
        kebaya_sz = s.split(",")[0].replace("Kebaya ", "").strip()
        return f"{kebaya_sz}, All Size"
    return s


def normalize_colors(warna_str: str) -> str:
    w_lower = str(warna_str).lower()
    found = [t for t in COLOR_TOKENS if t.lower() in w_lower]
    return ", ".join(found) if found else str(warna_str)


def get_nuansa_warna(list_warna_str: str) -> str:
    tokens = {t.strip() for t in list_warna_str.split(",")}
    nuansa = []
    if tokens & {"Coklat", "Cream", "Copper", "Sage"}:
        nuansa.append("Earth Tone")
    if tokens & {"Hitam", "Putih", "Abu-abu", "Navy"}:
        nuansa.append("Netral & Klasik")
    if tokens & {"Pink", "Pastel", "Kuning", "Ungu", "Biru"}:
        nuansa.append("Cerah & Pastel")
    if tokens & {"Merah", "Maroon", "Hijau"}:
        nuansa.append("Bold & Elegan")
    return ", ".join(nuansa) if nuansa else "Netral & Klasik"


def categorize_motif(motif_str: str) -> str:
    m = str(motif_str).lower()
    cats = []
    if any(k in m for k in ["parang", "kawung", "lereng", "sido mukti", "buketan", "sogan", "ceplok", "encim", "etnik nusantara"]):
        cats.append("Tradisional Jawa & Nusantara")
    if any(k in m for k in ["bunga", "floral", "buketan", "daun"]):
        cats.append("Bunga & Floral")
    if any(k in m for k in ["grid", "stripe", "polkadot", "origami", "gajah"]):
        cats.append("Modern & Geometris")
    if "polos" in m:
        cats.append("Polos")
    return ", ".join(cats) if cats else "Modern & Geometris"


def extract_occasion(row: pd.Series) -> str:
    text = f"{row['Nama']} {row['Kategori']} {row['Deskripsi']}".lower()
    occ = []
    if any(k in text for k in ["kasual", "casual", "sehari-hari", "street style"]):
        occ.append("Kasual")
    if any(k in text for k in ["semi formal", "semi-formal", "workwear", "kerja", "kerah"]):
        occ.append("Semi Formal & Kerja")
    if ("formal" in text and "semi formal" not in text and "semi-formal" not in text) or any(
        k in text for k in ["kebaya", "set pakaian tradisional", "elegan"]
    ):
        occ.append("Formal & Kondangan")
    return ", ".join(dict.fromkeys(occ)) if occ else "Kasual"


def extract_koleksi(row: pd.Series) -> str:
    text = f"{row['Nama']} {row['Deskripsi']}".lower()
    if "sekar ayu" in text:
        return "Sekar Ayu"
    if "vienna" in text:
        return "Vienna"
    return "Reguler"


def build_cat_search_text(r: pd.Series) -> str:
    status_po = f"Pre-Order ({r['estimasi_po_hari']} hari)" if r["is_preorder"] else "Ready Stock"
    varian_note = " | Tersedia 3 varian pembelian (Atasan saja, Bawahan saja, atau One Set)" if r["is_multi_varian_set"] else ""
    return (
        f"Produk: {r['nama_bersih']} ({r['Nama']}). "
        f"Kategori: {r['Kategori']} | Jenis: {r['jenis_produk']} | Koleksi: {r['koleksi']}. "
        f"Harga: Rp {r['Harga']:,}. "
        f"Warna: {r['Warna']} (Nuansa: {r['nuansa_warna']}). "
        f"Bahan: {r['Bahan']} | Teknik: {r['Teknik Pembuatan']} ({r['Jenis Pewarna']}). "
        f"Motif: {r['Motif']} ({r['kategori_motif']}). "
        f"Size: {r['Size']} (Normalisasi: {r['list_size']}). "
        f"Occasion: {r['occasion']}. "
        f"Status: {status_po} (Catatan compliance: angka stok/terjual/rating di katalog adalah data simulasi demo, konfirmasi stok riil via WhatsApp admin 6281 3961 0577){varian_note}. "
        f"Deskripsi: {r['Deskripsi']}"
    )


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    df_cat, df_faq = load_raw_datasets()

    # Preprocessing Katalog
    df_cat["kategori_asli"] = df_cat["Kategori"]
    df_cat.loc[df_cat["ID"] == "ID033", "Kategori"] = "Set Pakaian Tradisional"
    df_cat["nama_bersih"] = df_cat["Nama"].apply(clean_name)
    df_cat["jenis_produk"] = df_cat.apply(get_jenis_produk, axis=1)
    df_cat["list_size"] = df_cat["Size"].apply(normalize_size)
    df_cat["bisa_custom_size"] = df_cat.apply(
        lambda r: any(k in f"{r['Size']} {r['Deskripsi']}".lower() for k in ["custom", "request by po"]), axis=1
    )
    df_cat["ukuran_jumbo"] = df_cat.apply(
        lambda r: ("XL" in r["list_size"].split(", ")) or ("ukuran jumbo" in str(r["Deskripsi"]).lower()), axis=1
    )
    df_cat["is_preorder"] = df_cat.apply(
        lambda r: any(k in f"{r['Size']} {r['Deskripsi']}".lower() for k in ["pre-order", "request by po", "custom"]), axis=1
    )
    df_cat["estimasi_po_hari"] = df_cat["is_preorder"].apply(lambda x: 21 if x else 0)
    df_cat["is_multi_varian_set"] = df_cat["Deskripsi"].str.contains("3 varian", case=False, na=False)
    df_cat["list_warna"] = df_cat["Warna"].apply(normalize_colors)
    df_cat["nuansa_warna"] = df_cat["list_warna"].apply(get_nuansa_warna)
    df_cat["list_bahan"] = df_cat["Bahan"].apply(lambda b: ", ".join(p.strip() for p in str(b).split(",")))
    df_cat["kategori_motif"] = df_cat["Motif"].apply(categorize_motif)
    df_cat["occasion"] = df_cat.apply(extract_occasion, axis=1)
    df_cat["koleksi"] = df_cat.apply(extract_koleksi, axis=1)

    # Normalisasi Rating (koma '4,4' -> float 4.4) & pertahankan kolom Keterangan (compliance dummy data)
    df_cat["Rating"] = df_cat["Rating"].apply(lambda x: float(str(x).replace(",", ".")))
    if "Keterangan" not in df_cat.columns:
        df_cat["Keterangan"] = (
            "Atribut produk real dari Shopee. Stok, Jumlah Terjual, dan Rating adalah data simulasi demo MVP."
        )

    df_cat["search_text"] = df_cat.apply(build_cat_search_text, axis=1)

    # Preprocessing FAQ
    df_faq["bq_terkait"] = df_faq["id"].map(FAQ_BQ_MAP)
    df_faq["is_resmi_umkm"] = ~df_faq["id"].isin(["FAQ-029", "FAQ-030"])
    df_faq["search_text"] = df_faq.apply(
        lambda r: f"[{r['kategori_faq']}] Pertanyaan: {r['pertanyaan']} Jawaban: {r['jawaban']}", axis=1
    )

    df_cat.to_csv(f"{OUT_DIR}/katalog_batik_tjah_ayoe_CLEAN.csv", index=False, encoding="utf-8-sig")
    df_faq.to_csv(f"{OUT_DIR}/faq_batik_tjah_ayoe_CLEAN.csv", index=False, encoding="utf-8-sig")
    print(f"Preprocessing selesai! Katalog: {df_cat.shape} | FAQ: {df_faq.shape}")


if __name__ == "__main__":
    main()