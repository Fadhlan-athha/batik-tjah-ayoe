# Dashboard Admin Batik Tjah Ayoe

Dashboard Streamlit untuk pemantauan katalog produk, analisis portofolio, prediksi harga, dan eksplorasi similarity antar SKU UMKM Batik Tjah Ayoe.

Program Asah 2026 (Dicoding x GoTo) · Capstone Project Tim A26-CS280 · Data Science Specialist Track

---

## Fitur Utama

8 halaman dashboard yang terbagi dalam 3 modul:

1. **Operasional** - Home / Overview, Katalog Produk, Stok & Penjualan
2. **Analitik** - Analisis Produk, Prediksi Harga, Rekomendasi Mirip
3. **Operasional Lanjutan** - FAQ Explorer, Jaringan Showroom

Login admin dengan credential sederhana untuk MVP capstone.

---

## Struktur Folder

```
dashboard/
├── Home.py                          # Entry point + login form + overview
├── pages/                           # 7 halaman tambahan (auto-nav Streamlit)
│   ├── 1_Katalog_Produk.py
│   ├── 2_Analisis_Produk.py
│   ├── 3_Stok_dan_Penjualan.py
│   ├── 4_Prediksi_Harga.py
│   ├── 5_Rekomendasi_Mirip.py
│   ├── 6_FAQ_Explorer.py
│   └── 7_Jaringan_Showroom.py
├── utils/                           # Modul reusable
│   ├── __init__.py
│   ├── auth.py                      # Autentikasi admin
│   ├── data_loader.py               # Load data + model + similarity
│   ├── theme.py                     # Custom CSS BTA
│   └── components.py                # KPI card, headers, chart helpers
├── data/                            # Dataset
│   ├── katalog.csv                  # 33 produk riil
│   ├── faq.csv                      # 35 FAQ terkurasi
│   └── showroom.csv                 # 8 lokasi fisik
├── models/
│   └── model_harga.pkl              # Model prediksi harga (Ridge Regression)
├── .streamlit/
│   └── config.toml                  # Konfigurasi tema brand
├── requirements.txt                 # Dependencies Python
└── README.md                        # Dokumentasi ini
```

---

## Login Dashboard

Credential untuk akses admin:

- **Username:** `admin`
- **Password:** `bta2026`

Login state disimpan dalam `st.session_state.authenticated`.

---

## Setup Lokal

### Prasyarat

- Python 3.10 atau lebih baru
- pip

### Install

```bash
cd dashboard
pip install -r requirements.txt
```

### Jalankan

```bash
streamlit run Home.py
```

Dashboard akan terbuka di browser pada `http://localhost:8501`.

---

## Deploy ke Streamlit Community Cloud

1. Push repository ke GitHub (branch `feature/DS-dashboard-streamlit`)
2. Buka https://share.streamlit.io dan sign in dengan akun GitHub
3. Klik tombol "New app"
4. Pilih repository `Fadhlan-athha/batik-tjah-ayoe`
5. Pilih branch `feature/DS-dashboard-streamlit`
6. Set Main file path: `dashboard/Home.py`
7. Pilih app URL (misal `bta-dashboard-a26cs280`)
8. Klik "Deploy"

Setelah deploy selesai, dashboard akan tersedia di URL permanent yang dapat diintegrasikan dengan route `/login` di frontend React.

---

## Integrasi dengan Frontend

Route `/login` di frontend React akan redirect otomatis ke URL dashboard Streamlit:

```jsx
// File: frontend/src/pages/LoginRedirect.jsx
import { useEffect } from 'react';

export default function LoginRedirect() {
  useEffect(() => {
    window.location.href = 'https://[nama-app].streamlit.app';
  }, []);
  return <div style={{ textAlign: 'center', padding: '40px' }}>Mengarahkan ke Dashboard Admin...</div>;
}
```

Daftarkan route di `App.jsx`:

```jsx
<Route path="/login" element={<LoginRedirect />} />
```

---

## Dataset

### 33 Produk Katalog
Data riil hasil wawancara dan katalog Batik Tjah Ayoe. Kolom utama: `Nama`, `Kategori`, `Teknik Pembuatan`, `Motif`, `Bahan`, `Jenis Pewarna`, `Harga`. Kolom `Stok`, `Jumlah Terjual`, dan `Rating` dalam dataset asli adalah placeholder untuk simulasi.

### 35 FAQ
Basis pengetahuan terkurasi dengan 6 kategori: Produk (9), Perawatan Produk (7), Brand & Profil (5), Pembelian (5), Lokasi & Kontak (5), Pengiriman & Retur (4).

### 8 Showroom
Lokasi fisik dari FAQ-022 dan FAQ-035: Bintaro (Flagship), Solo, Jakarta (5 outlet di Metro & SOGO Pondok Indah Mall, Plaza Indonesia, Grand Indonesia, Sarinah), Surabaya (SOGO Tunjungan Plaza).

---

## Data Dummy / Simulasi

Halaman dan fitur yang memakai data dummy diberi label jelas:

- **Stok per produk** → Simulasi rentang 2-25 pcs
- **Jumlah Terjual** → Simulasi rentang 5-60 pcs per 6 bulan
- **Rating** → Simulasi 4.0 - 5.0
- **Tren Pendapatan Bulanan** → Grafik line chart Jun-Nov 2026
- **Stok Aktif per Showroom** → Simulasi 28-130 pcs

Semua data dummy di-generate dengan seed `42` agar konsisten antar sesi.

---

## Model Prediksi Harga

**Algoritma:** Ridge Regression (alpha=10) dengan target log-transform

**Fitur:**
- Kategori produk (5 unique)
- Teknik pembuatan (4 unique)
- Jenis pewarna (2 unique)
- Jumlah variasi size (feature engineering)
- Jumlah variasi warna (feature engineering)

**Metrik (LOOCV - dataset hanya 33 baris):**
- R² : 0.166
- MAE : Rp 176.621
- MAPE : 17.8%

**Metodologi profesional (anti overfit/underfit):**
1. Leave-One-Out Cross-Validation (LOOCV) untuk evaluasi yang paling stabil pada dataset kecil
2. Log-transform target harga untuk stabilisasi varians
3. Perbandingan 5 model (Linear, Ridge dengan 3 alpha, Random Forest, Gradient Boosting)
4. Hyperparameter tuning alpha dengan LOOCV scoring
5. Monitoring gap train-test untuk deteksi overfit

Metodologi lengkap ada di notebook `Model_Prediksi_Harga.ipynb` yang dikirim terpisah.

---

## Palet Brand BTA

Warna yang digunakan konsisten di seluruh dashboard:

- `#1A2238` indigo-ink (teks utama, sidebar)
- `#B86A4E` sogan-clay (aksi, highlight, premium tier)
- `#2C4870` biru-pesisir (chart, core tier)
- `#5E7A3F` hijau-daun (success, entry tier)
- `#A74E5F` nyonya-rose (danger, alert)
- `#C9A96B` emas (accent premium)
- `#FAF8F3` paper-white (latar aplikasi)
- `#F2EDE3` cream (latar sekunder)

Typography: Instrument Serif untuk headline, DM Sans untuk body.

---

## Tim

**Data Science Specialist** - Tim A26-CS280 Capstone Asah 2026

Dashboard ini adalah bagian dari Side Quest capstone untuk pemantauan performa UMKM Batik Tjah Ayoe. Dikembangkan khusus untuk UMKM dan pihak Dicoding sebagai bagian dari deliverable Side Quest.
