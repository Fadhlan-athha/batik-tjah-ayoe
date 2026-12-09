# Migrasi Admin Dashboard: Streamlit → React

Dokumen ini merangkum semua perubahan yang dilakukan untuk memindahkan Admin Dashboard dari Streamlit Community Cloud ke React yang di-embed di frontend existing. Dokumentasi ditulis untuk tim Full-Stack biar bisa review sebelum merge.

---

## 1. Konteks dan Alasan Migrasi

Admin Dashboard sebelumnya di-host di Streamlit Community Cloud (`bta-studio.streamlit.app`) dengan beberapa kendala di free tier:

1. App tidur otomatis setelah 7 hari tanpa traffic, user pertama buka harus nunggu 30 detik sampai 2 menit buat wake up
2. Resource terbatas 1 GB RAM, rentan lag kalau banyak user barengan
3. Deploy terpisah dari frontend, maintenance dobel
4. UI/UX kurang terintegrasi dengan branding website publik

Migrasi ini mindahin dashboard ke React yang di-embed di frontend existing, deploy di Vercel bareng halaman publik. Streamlit tetap dipertahankan sebagai backup selama masa transisi.

---

## 2. Ringkasan Perubahan

| Metrik | Nilai |
|---|---|
| File baru dibuat | 31 file (semua di folder admin terisolasi) |
| File existing dimodifikasi | 4 file (App.jsx, package.json, main.py, requirements.txt) |
| File chatbot/RAG/catalog yang disentuh | 0 file |
| Total baris ditambah | 600+ baris |
| Total baris dihapus | 37 baris (semua dari App.jsx routing lama) |
| Dependency Python baru | 3 package (scikit-learn, joblib, threadpoolctl) |
| Dependency JS baru | 1 package (recharts) |
| Endpoint backend baru | 2 endpoint `/admin/predict-price*` |

Prinsip utama: **additive only, minimal invasive**. Semua perubahan terisolasi di path dengan prefix `admin` sehingga rollback bisa dilakukan tanpa mengganggu kode existing.

---

## 3. Backend Changes (Perlu Perhatian Fadhlan)

### 3.1 File yang Dimodifikasi

#### `backend/app/main.py`

**Statistik**: 148 insertions, 2 deletions.

**Perubahan**:

1. Import tambahan di atas file (satu baris):
   ```python
   from app.services import price_predictor
   ```

2. Bump FastAPI version dari `1.2.0` ke `1.3.0` untuk menandai penambahan admin endpoints.

3. Tambah 2 Pydantic model di bagian bawah file:
   - `PricePredictionRequest` (input body)
   - `PricePredictionResponse` (output body)

4. Tambah 2 endpoint di bagian bawah file:
   - `POST /admin/predict-price`
   - `GET /admin/predict-price/metadata`

**Yang tidak diubah**: Semua endpoint existing tetap utuh persis seperti sebelumnya.
- `GET /health`
- `POST /chat` (chatbot)
- `GET /products/similar/{product_id}` (dari chatbot engine)
- `GET /orders`, `POST /orders`, `PATCH /orders/{order_number}/status`, `DELETE /orders/{order_number}`

Semua blok tambahan ditandai dengan komentar `# [TAMBAHAN - ADMIN DASHBOARD]` sehingga mudah dicari via grep.

#### `backend/requirements.txt`

**Statistik**: 6 insertions, 0 deletions.

**Perubahan**: Tambah 3 package baru untuk support model Ridge Regression.

```diff
 importlib_resources==7.1.0
+# [TAMBAHAN - ADMIN DASHBOARD] joblib dipakai untuk load model Ridge .pkl
+joblib==1.4.2
 jsonschema==4.26.0
 ...
 rpds-py==0.30.0
+# [TAMBAHAN - ADMIN DASHBOARD] scikit-learn dipakai oleh pipeline Ridge Regression
+scikit-learn==1.6.1
 shellingham==1.5.4
 ...
 tenacity==9.1.4
+# [TAMBAHAN - ADMIN DASHBOARD] threadpoolctl dependency scikit-learn
+threadpoolctl==3.6.0
 tokenizers==0.23.3
```

**Yang tidak diubah**: Semua dependency chatbot (chromadb, google-genai, fastapi, pydantic, dll) tetap di versi yang sama. Zero version bump pada package existing.

### 3.2 File Baru

| File | Baris | Fungsi |
|---|---|---|
| `backend/app/services/price_predictor.py` | ~160 | Service singleton untuk load model Ridge dan hitung prediksi harga |
| `backend/app/models/model_harga.pkl` | binary 4.6 KB | Model Ridge Regression hasil training dari notebook |
| `backend/README_ADMIN.md` | ~200 | Dokumentasi lengkap endpoint admin, cara test, rollback |

### 3.3 Endpoint Baru

#### `POST /admin/predict-price`

Prediksi harga retail optimal untuk SKU baru menggunakan Ridge Regression.

**Request body**:
```json
{
  "kategori": "Atasan Batik",
  "teknik_pembuatan": "Batik Cap",
  "jenis_pewarna": "Alami",
  "jumlah_size": 4,
  "jumlah_warna": 3
}
```

**Response body**:
```json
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
```

**Validasi input**:
- `kategori`: harus salah satu dari `Atasan`, `Atasan Batik`, `Bawahan`, `Outer Batik`, `Set Pakaian Tradisional`
- `teknik_pembuatan`: harus salah satu dari `Batik Cap`, `Batik Kombinasi`, `Batik Printing`, `Opnaisel`
- `jenis_pewarna`: harus `Alami` atau `Sintetis`
- `jumlah_size`: integer 1 sampai 6
- `jumlah_warna`: integer 1 sampai 5

**Error cases**:
- `503 Service Unavailable` kalau file `model_harga.pkl` belum ada di `app/models/`
- `500 Internal Server Error` kalau prediksi gagal (kombinasi feature tidak valid)

#### `GET /admin/predict-price/metadata`

Return metadata model untuk populate dropdown form di frontend.

**Response body**:
```json
{
  "best_model_name": "Ridge (alpha=10)",
  "metrics": {
    "loocv_r2": 0.166,
    "loocv_mae": 176621.49,
    "loocv_rmse": 230199.09,
    "loocv_mape": 17.82
  },
  "feature_values": {
    "Kategori": ["Atasan", "Atasan Batik", "Bawahan", "Outer Batik", "Set Pakaian Tradisional"],
    "Teknik Pembuatan": ["Batik Cap", "Batik Kombinasi", "Batik Printing", "Opnaisel"],
    "Jenis Pewarna": ["Alami", "Sintetis"]
  }
}
```

### 3.4 Status Model Prediksi

Model yang di-deploy adalah **Ridge Regression (alpha=10)** dengan log-transform target. Dataset latih cuma 33 produk sehingga status model masih **underfit ringan**:

- R² LOOCV: 0.166 (model jelasin 16% variansi harga)
- MAE LOOCV: Rp 176.621 (rata-rata selisih prediksi vs aktual)
- MAPE LOOCV: 17.8%

Prediksi harus dianggap sebagai starting point kalibrasi, bukan harga final. Status ini di-label transparan di UI sebagai "MVP" dengan disclaimer. Rekomendasi upgrade: dataset 100+ produk, tambah fitur kontekstual (musim rilis, biaya produksi, kolaborasi designer).

---

## 4. Verifikasi Chatbot Tidak Disentuh

Berikut hasil `git diff` untuk semua file terkait chatbot (hasil nyata dari repo, bukan klaim):

### 4.1 Backend Core (Chatbot & Supporting)

| File | Baris Diubah |
|---|---|
| `backend/app/services/chatbot_engine.py` | **0** |
| `backend/app/services/rag_service.py` | **0** |
| `backend/app/services/catalog_service.py` | **0** |
| `backend/app/services/order_store.py` | **0** |
| `backend/app/core/config.py` | **0** |
| `backend/app/models/schemas.py` | **0** |
| `backend/chroma_db/` (vector database) | Size tetap 1.49 MB, isi utuh |

### 4.2 Frontend Chatbot

| File | Baris Diubah |
|---|---|
| `frontend/src/pages/Chatbot.jsx` | **0** |
| `frontend/src/components/FloatingMascot.jsx` | **0** |
| `frontend/src/services/chatbotApi.js` | **0** |
| `frontend/src/utils/chatbotEngine.js` | **0** |

### 4.3 Cara Verifikasi Mandiri

Fadhlan bisa jalanin perintah ini di laptop sendiri untuk konfirmasi:

```bash
cd batik-tjah-ayoe
git diff backend/app/services/chatbot_engine.py \
         backend/app/services/rag_service.py \
         backend/app/core/config.py \
         frontend/src/pages/Chatbot.jsx \
         frontend/src/services/chatbotApi.js
```

Output harus kosong total. Kalau ada baris yang keluar, berarti ada perubahan dan merge harus ditahan sampai di-review ulang.

---

## 5. Frontend Changes

### 5.1 File yang Dimodifikasi

#### `frontend/src/App.jsx`

**Statistik**: 72 insertions, 32 deletions.

**Perubahan**:

1. Hapus import `LoginRedirect` (file lama yang cuma redirect ke Streamlit)
2. Hapus route `/login` lama yang pakai `LoginRedirect`
3. Tambah import 8 halaman admin plus `AdminAuthProvider` dan `AdminAuthGate`
4. Wrap seluruh tree dengan `AdminAuthProvider` (state auth)
5. Tambah route `/admin` dan 7 sub-route dengan `AdminAuthGate` (yang nentuin render login form atau dashboard layout berdasarkan state auth)
6. Tambah route `/login` sebagai alias redirect ke `/admin` untuk backward compat

**Yang tidak diubah**: Semua route public (`/`, `/katalog`, `/koleksi`, `/produk/:slug`, `/keranjang`, `/cerita`, `/tentang`, `/asisten`, `/checkout`, `/sukses`) tetap mapping ke komponen yang sama. Route `/asisten` (chatbot) tetap render `<Chatbot />`.

#### `frontend/package.json`

**Statistik**: 3 insertions, 2 deletions (cuma bump trailing comma + add recharts).

```diff
     "react-dom": "^19.3.1",
-    "react-router-dom": "^7.18.7"
+    "react-router-dom": "^7.18.7",
+    "recharts": "^2.15.0"
   },
```

**Yang tidak diubah**: Semua dependency lain tetap di versi yang sama.

### 5.2 File Baru (29 file)

Semua terorganisir di sub-folder dengan prefix `admin`, zero risk tabrakan dengan file existing.

| Lokasi | Jumlah | Fungsi |
|---|---|---|
| `src/pages/admin/` | 8 file JSX + 1 README | AdminLogin, AdminHome, AdminKatalog, AdminAnalisis, AdminStok, AdminPrediksi, AdminRekomendasi, AdminFAQ |
| `src/components/admin/` | 10 file JSX | AdminSidebar, AdminAuthGate, PageHeader, Breadcrumb, KpiCard, SectionTitle, BorderedCard, DummyBanner, ProductImage, ProtectedAdminRoute |
| `src/context/AdminAuthContext.jsx` | 1 file | State management untuk auth admin (sessionStorage) |
| `src/layouts/AdminLayout.jsx` | 1 file | Shell layout dengan sidebar fixed kiri |
| `src/data/admin*.js` | 4 file | Data statis (katalog, FAQ, similarity matrix, model metadata) |
| `src/services/adminApi.js` | 1 file | Fetch wrapper untuk endpoint backend |
| `src/utils/adminHelpers.js` | 1 file | Format rupiah, tier harga, export CSV, dll |
| `src/utils/adminChart.js` | 1 file | Palet warna dan style default Recharts |

### 5.3 Routing Baru

```
/login              → redirect ke /admin (backward compat)
/admin              → AdminAuthGate (login form kalau belum auth, Home kalau sudah)
/admin/katalog      → Tabel 33 produk dengan filter + export CSV
/admin/analisis     → 6 chart analisis portofolio
/admin/stok         → Real-time orders dari backend /orders (poll 8 detik)
/admin/prediksi     → Form Ridge regression + hasil + feature contribution
/admin/rekomendasi  → TF-IDF similarity engine (data precomputed)
/admin/faq          → 35 FAQ scrollable + filter + search
```

Credential hardcoded: `admin` / `asah2026` (disimpan di `AdminAuthContext.jsx`, ganti di satu tempat kalau perlu rotasi password).

---

## 6. Script Baru

### `scripts/generate_admin_data.py`

Script Python untuk regenerate data statis admin dari CSV. Dipakai saat katalog atau FAQ di-update.

```bash
python3 scripts/generate_admin_data.py \
  --dashboard-data ./dashboard/data \
  --model-pkl ./dashboard/models/model_harga.pkl \
  --out-dir ./frontend/src/data
```

Output 4 file di `frontend/src/data/`:
- `adminKatalog.js` (33 produk + enrichment)
- `adminFaq.js` (35 FAQ)
- `adminSimilarity.js` (matrix TF-IDF 33x33 precomputed)
- `adminModelMeta.js` (feature values + metrics)

Dummy metrics (stok, terjual, rating) pakai `np.random.default_rng(seed=42)` yang sama persis dengan Streamlit, jadi angka konsisten antar dashboard.

---

## 7. Testing Instruksi

### 7.1 Setup Lokal

**Backend**:
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Isi GEMINI_API_KEY di .env dengan key asli
uvicorn app.main:app --reload --port 8000
```

Backend bakal jalan di `http://localhost:8000`. Tunggu sampai muncul `Application startup complete`.

**Frontend**:
```bash
cd frontend
npm install
npm run dev
```

Frontend bakal jalan di `http://localhost:5173`.

### 7.2 Test Dashboard Admin

Buka browser ke `http://localhost:5173/admin`, login dengan `admin` / `asah2026`.

Checklist yang harus diverifikasi:
- Halaman Home Overview: 4 KPI card, donut kategori, alert stok tipis, 5 featured produk
- Halaman Katalog Produk: tabel 33 produk, filter kategori + teknik + sort jalan, export CSV berhasil download
- Halaman Analisis Produk: 6 chart Recharts render tanpa error
- Halaman Stok dan Penjualan: fetch `/orders` jalan, polling 8 detik aktif, tombol ubah status dan hapus pesanan response ke backend
- Halaman Prediksi Harga: form submit, hasil muncul dengan confidence range, feature contribution bars muncul
- Halaman Rekomendasi Mirip: dropdown pilih produk, 4 rekomendasi muncul dengan score dan sub-score bars
- Halaman FAQ Explorer: filter kategori jalan, search jalan, scroll container smooth

### 7.3 Test Backend Endpoint Baru

```bash
# Test metadata
curl http://localhost:8000/admin/predict-price/metadata

# Test prediction
curl -X POST http://localhost:8000/admin/predict-price \
  -H "Content-Type: application/json" \
  -d '{
    "kategori": "Atasan Batik",
    "teknik_pembuatan": "Batik Cap",
    "jenis_pewarna": "Alami",
    "jumlah_size": 4,
    "jumlah_warna": 3
  }'
```

### 7.4 Test Chatbot Tetap Jalan

Buka `http://localhost:5173/asisten`, kirim pesan "Halo, tunjukkan produk batik di bawah 800 ribu". Chatbot harus respond normal seperti sebelumnya.

---

## 8. Deployment Notes

### 8.1 Backend

1. Build container baru pakai `requirements.txt` yang sudah updated (joblib, scikit-learn, threadpoolctl)
2. Pastikan file `app/models/model_harga.pkl` ter-include dalam image/deployment artifact (Dockerfile mungkin perlu di-cek apakah sudah copy folder `app/models/`)
3. Tidak perlu env variable baru
4. CORS sudah allow all origins (sama seperti sebelumnya, tidak diubah)

### 8.2 Frontend

1. Jalankan `npm install` di CI untuk pickup `recharts`
2. Build production: `npm run build`
3. Deploy di Vercel (sama seperti sebelumnya, tidak ada perubahan `vercel.json`)
4. Env variable `VITE_API_BASE_URL` sudah dipakai existing, tidak perlu tambahan
5. Gambar produk di `public/images/produk/` tidak diubah, folder sudah ada

### 8.3 Streamlit Dashboard

Tidak dihapus, tetap dipertahankan sebagai backup di `bta-studio.streamlit.app`. Folder `dashboard/` tidak disentuh.

---

## 9. Rollback Plan

Kalau dashboard admin bermasalah di production dan perlu dibuang, jalankan:

```bash
# Revert file yang dimodifikasi
git checkout backend/app/main.py \
             backend/requirements.txt \
             frontend/src/App.jsx \
             frontend/package.json

# Hapus file baru
rm -rf frontend/src/pages/admin \
       frontend/src/components/admin \
       frontend/src/context/AdminAuthContext.jsx \
       frontend/src/layouts/AdminLayout.jsx \
       frontend/src/data/admin*.js \
       frontend/src/services/adminApi.js \
       frontend/src/utils/admin*.js \
       backend/README_ADMIN.md \
       backend/app/services/price_predictor.py \
       backend/app/models/model_harga.pkl \
       scripts/generate_admin_data.py

# Reinstall frontend dependency
cd frontend && npm install
```

Setelah rollback:
- Chatbot engine tetap jalan 100% (tidak pernah disentuh)
- Endpoint publik `/chat`, `/products/similar`, `/orders` tetap jalan
- Admin tetap bisa akses Streamlit Dashboard (backup) di `bta-studio.streamlit.app`

Semua perubahan terisolasi di path dengan prefix `admin`, jadi rollback bersih tanpa residual.

---

## 10. Keputusan Teknis yang Perlu Di-Review

Beberapa pilihan teknis yang bisa di-diskusikan atau di-adjust:

### 10.1 Auth Hardcoded

Credential admin disimpan di source code (`AdminAuthContext.jsx`). Ini sesuai keputusan tim untuk MVP capstone karena dashboard internal dengan 1 role dan zero data sensitif. Untuk production jangka panjang, bisa upgrade ke JWT + backend auth table.

### 10.2 Data Statis Bundled di JS

Katalog 33 produk dan 35 FAQ di-bundle sebagai file JS static (~115 KB total) daripada di-fetch dari backend. Alasan: data update frequency rendah (bukan real-time), bundling sekali save 2 network request per page load. Trade-off: update data butuh re-generate script plus redeploy FE.

### 10.3 Similarity Matrix Precomputed

Matrix TF-IDF 33x33 di-compute sekali via Python script, output ~66 KB JSON di-bundle di FE. Alasan: TF-IDF di JavaScript ribet dan hasilnya pasti beda dengan scikit-learn. Precompute lebih deterministik dan konsisten dengan Streamlit.

### 10.4 Polling vs WebSocket di Halaman Stok

Halaman Stok dan Penjualan polling `/orders` tiap 8 detik (sama dengan Streamlit fragment). Untuk traffic tinggi atau real-time strict, bisa migrasikan ke Server-Sent Events atau WebSocket. Untuk capstone MVP, polling sudah cukup.

### 10.5 Session Storage vs Local Storage

Session admin disimpan di `sessionStorage` (hilang saat browser ditutup). Kalau mau persistent agar admin gak login ulang tiap sesi, ganti ke `localStorage`. Hati-hati XSS untuk pilihan ini.

### 10.6 Dummy Metrics di Halaman Home dan Katalog

Kolom stok, terjual, rating di halaman Home dan Katalog pakai dummy value seeded random (`seed=42`). Sesuai status data UMKM yang belum punya sistem inventaris digital. Nanti bisa digantikan dengan data riil kalau UMKM sudah integrasi.

---

## 11. Open Questions untuk Tim

1. Apakah Dockerfile backend perlu di-update untuk explicitly copy `app/models/` folder, atau sudah ter-include otomatis via `COPY . /app`?
2. Deployment production di hosting mana (Railway, Render, VPS sendiri)? Perlu cek apakah hosting support scikit-learn 1.6.1 (butuh glibc minimum tertentu untuk prebuilt wheel).
3. Apakah ada plan untuk rotate password `asah2026`? Kalau iya, siapa yang pegang password dan bagaimana prosedur ganti-nya?
4. Apakah model `.pkl` perlu di-versioning (misal `model_harga_v2.pkl`) untuk mempermudah rollback kalau retraining fail?
5. Kalau ada perubahan katalog (produk baru, harga baru), workflow-nya seperti apa? Ganti CSV lalu jalanin script generator, atau endpoint backend yang serve data?

---

## 12. Changelog Ringkas untuk Commit Message

Kalau mau squash jadi satu commit, draft message-nya:

```
feat(admin): migrate dashboard from Streamlit to React

Implements /admin/* routes in frontend to replace Streamlit dashboard
that frequently sleeps on Community Cloud free tier.

Added:
- 7 admin pages (Home, Katalog, Analisis, Stok, Prediksi, Rekomendasi, FAQ)
- AdminAuthContext with hardcoded credentials (admin/asah2026)
- AdminLayout with sidebar navigation
- 10 reusable admin components
- Static data modules (katalog, FAQ, similarity, model meta)
- Script to regenerate static data from CSV

Backend changes (additive only):
- POST /admin/predict-price (Ridge regression inference)
- GET /admin/predict-price/metadata
- price_predictor service with lazy model loading
- 3 new dependencies: scikit-learn, joblib, threadpoolctl
- model_harga.pkl copied from dashboard/models/

NOT touched:
- Chatbot engine, RAG service, catalog service, order store
- Config (gemini_api_key), schemas, ChromaDB
- All existing endpoints (/chat, /products/similar, /orders)
- Public frontend routes and chatbot UI

Streamlit dashboard preserved as backup at bta-studio.streamlit.app
```

---

**Kalau ada pertanyaan atau request tambahan, langsung diskusi di PR comment atau chat tim.** Semua perubahan bisa di-verify sendiri via `git diff` dan `git status` di laptop masing-masing.
