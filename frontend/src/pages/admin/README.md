# Admin Dashboard - Arsitektur & Panduan

Dashboard admin untuk UMKM Batik Tjah Ayoe. Di-embed di frontend React yang sama dengan halaman publik, menggunakan route `/admin/*`. Dibangun untuk menggantikan dashboard Streamlit yang sering tidur di free tier.

## Akses & Auth

- URL: `https://<domain-frontend>/admin/login`
- Credential hardcoded: `admin` / `asah20206` (ubah di `src/context/AdminAuthContext.jsx`)
- Session di `sessionStorage` (hilang saat browser ditutup)

## Struktur Folder

```
src/
├── pages/admin/
│   ├── AdminLogin.jsx         # Form login
│   ├── AdminHome.jsx          # 4 KPI + donut + alert + featured 5
│   ├── AdminKatalog.jsx       # Tabel 33 produk + filter + search + sort + export
│   ├── AdminAnalisis.jsx      # 6 chart Recharts
│   ├── AdminStok.jsx          # Real-time orders (poll 8s) + action
│   ├── AdminPrediksi.jsx      # Form Ridge regression + confidence + kontribusi
│   ├── AdminRekomendasi.jsx   # TF-IDF similarity engine
│   └── AdminFAQ.jsx           # 35 FAQ scrollable + filter + search
│
├── layouts/
│   └── AdminLayout.jsx        # Shell sidebar + main content
│
├── components/admin/
│   ├── AdminSidebar.jsx       # Nav 7 halaman + logout
│   ├── PageHeader.jsx         # Editorial h1 italic
│   ├── Breadcrumb.jsx         # Breadcrumb kecil
│   ├── KpiCard.jsx            # KPI metric card
│   ├── SectionTitle.jsx       # Sub-heading dalam card
│   ├── BorderedCard.jsx       # Card wrapper standar
│   ├── DummyBanner.jsx        # Banner catatan dummy data
│   ├── ProductImage.jsx       # <img> dengan fallback multi-varian
│   └── ProtectedAdminRoute.jsx # Guard auth
│
├── context/
│   └── AdminAuthContext.jsx   # State auth (login/logout)
│
├── data/
│   ├── adminKatalog.js        # 33 produk (generated dari CSV)
│   ├── adminFaq.js            # 35 FAQ (generated dari CSV)
│   ├── adminSimilarity.js     # TF-IDF matrix 33x33 (precomputed)
│   └── adminModelMeta.js      # Metadata model (feature values + metrics)
│
├── services/
│   └── adminApi.js            # Fetch wrapper ke backend
│
└── utils/
    ├── adminHelpers.js        # formatRupiah, priceTier, toCsv, dll
    └── adminChart.js          # Palet warna + style default Recharts
```

## Data Flow

```
┌──────────────┐
│ dashboard/   │
│ data/*.csv   │──┐
└──────────────┘  │
                  ▼
      ┌──────────────────────────┐
      │ scripts/                 │
      │ generate_admin_data.py   │ (run manual ketika data berubah)
      └──────────┬───────────────┘
                 │
                 ▼
      ┌──────────────────────────┐
      │ src/data/admin*.js       │ (static, bundled ke JS)
      └──────────┬───────────────┘
                 │
                 ▼
┌──────────────────────────────────────┐
│ Halaman Admin React                   │
│ - Home, Katalog, Analisis,            │
│   Rekomendasi, FAQ (data statis)      │
│                                        │
│ - Prediksi (fetch /admin/predict-price)│
│ - Stok (poll /orders tiap 8s)          │
└──────────────┬───────────────────────┘
               │
               ▼
      ┌──────────────────────────┐
      │ Backend FastAPI          │
      │ /admin/predict-price     │
      │ /orders (existing)       │
      └──────────────────────────┘
```

## Regenerate Static Data

Kalau katalog CSV atau FAQ berubah, jalankan script generator:

```bash
# Dari root project
python3 scripts/generate_admin_data.py \
  --dashboard-data ./dashboard/data \
  --model-pkl ./dashboard/models/model_harga.pkl \
  --out-dir ./frontend/src/data
```

Script akan regenerate 4 file:

- `adminKatalog.js` - 33 produk + enrichment (harga numerik, jumlah size, dummy metrics)
- `adminFaq.js` - 35 FAQ
- `adminSimilarity.js` - TF-IDF matrix (dipakai halaman Rekomendasi)
- `adminModelMeta.js` - Feature values + metrik LOOCV (dipakai header Prediksi)

**Catatan**: Dummy metrics (stok, terjual, rating) pakai `np.random.default_rng(seed=42)` yang sama dengan Streamlit, jadi angka konsisten antar dashboard.

## Gambar Produk

Component `<ProductImage>` akan mencoba beberapa URL kandidat:

1. `/images/produk/{folder}/{id}.webp` (default)
2. `/images/produk/{folder}/{id}Navy.webp` (varian warna)
3. ... dan beberapa suffix warna lain

Kalau semua gagal, fallback ke placeholder gradient dengan inisial motif.

Pastikan gambar sudah ada di `public/images/produk/{folder}/` dengan folder:

- `atasan`
- `atasanbatik`
- `bawahan`
- `outerbatik`
- `setpakaiantradisional`

## Dependencies Baru

Tambahkan di `package.json`:

```json
{
  "dependencies": {
    "recharts": "^2.15.0"
  }
}
```

Lalu `npm install`.

## Routing

Di `src/App.jsx` tambah route `/admin/*` (contoh lihat PATCH file terpisah).

## Environment Variable

Default endpoint backend: `http://localhost:8000`. Override di `.env`:

```
VITE_API_BASE_URL=https://api.batiktjahayoe.id
```

## Known Limitations

1. **Auth hardcoded**: Credential disimpan di source code (untuk MVP capstone). Produksi harus pakai JWT + backend auth table.
2. **Session storage**: Session hilang saat browser ditutup. Kalau mau persistent, ganti ke `localStorage` (hati-hati XSS).
3. **Data statis**: Katalog dan FAQ bundled di JS, jadi update butuh re-generate + redeploy FE. Untuk produksi besar, pindahkan ke endpoint backend.
4. **Model underfit**: Ridge Regression hanya R² 0.166 karena dataset 33 produk. Dilabel transparan di UI sebagai "MVP".
5. **Polling vs WebSocket**: Halaman Stok polling `/orders` tiap 8 detik (sama dengan Streamlit). Untuk traffic tinggi, migrasikan ke Server-Sent Events atau WebSocket.
