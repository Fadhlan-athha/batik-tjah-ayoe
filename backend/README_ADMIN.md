# Backend Admin Dashboard Integration

Dokumen ini menjelaskan **tambahan kecil di backend FastAPI** untuk mendukung Admin Dashboard React yang baru (di route `/admin/*` di frontend).

## Ringkasan

Admin Dashboard React menggantikan Streamlit sebagai dashboard admin utama. Streamlit tetap dipertahankan sebagai backup.

Perubahan backend bersifat **additive only** dan tidak menyentuh chatbot, RAG, catalog service, atau order store yang sudah berjalan di production.

## File yang Ditambah

| File | Fungsi |
|------|--------|
| `app/services/price_predictor.py` | Load model Ridge Regression dan hitung prediksi harga retail |
| `app/models/model_harga.pkl` | File binary Ridge pipeline hasil training di notebook `Model_Prediksi_Harga.ipynb` |

## File yang Diubah

Hanya 2 file, dengan perubahan yang jelas ditandai dengan komentar `# [TAMBAHAN - ADMIN DASHBOARD]` sehingga mudah di-review.

### `app/main.py`

Perubahan:

1. Import `price_predictor` dari `app.services` (satu baris baru di atas).
2. Bump version string `FastAPI` dari `1.2.0` ke `1.3.0` untuk menandai penambahan admin endpoints.
3. Tambah 2 Pydantic model baru di bagian bawah file:
   - `PricePredictionRequest` (input)
   - `PricePredictionResponse` (output)
4. Tambah 2 endpoint baru di bagian bawah file:
   - `POST /admin/predict-price` → Prediksi harga retail
   - `GET /admin/predict-price/metadata` → Return nama model + metrik + feature values

**Tidak ada endpoint existing yang diubah atau dihapus.** Endpoint publik `/chat`, `/products/similar/{id}`, dan `/orders` (GET/POST/PATCH/DELETE) tetap utuh seperti sebelum PR ini.

### `requirements.txt`

Penambahan 3 package baru (diberi komentar `# [TAMBAHAN - ADMIN DASHBOARD]` di atas setiap baris):

```
joblib==1.4.2
scikit-learn==1.6.1
threadpoolctl==3.6.0
```

- `joblib` dipakai untuk load file `.pkl`
- `scikit-learn` dipakai sebagai dependency implicit dari pickle Ridge pipeline
- `threadpoolctl` adalah hard dependency dari `scikit-learn` 1.6.x

Dependency numpy dan pandas sudah ada sebelumnya jadi tidak perlu ditambah.

## Endpoint Baru

### `POST /admin/predict-price`

Prediksi harga retail optimal untuk SKU baru.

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

**Validasi**:

- `kategori` harus salah satu dari: `"Atasan"`, `"Atasan Batik"`, `"Bawahan"`, `"Outer Batik"`, `"Set Pakaian Tradisional"`
- `teknik_pembuatan` harus salah satu dari: `"Batik Cap"`, `"Batik Kombinasi"`, `"Batik Printing"`, `"Opnaisel"`
- `jenis_pewarna` harus `"Alami"` atau `"Sintetis"`
- `jumlah_size` dalam range 1-6
- `jumlah_warna` dalam range 1-5

**Error cases**:

- `503 Service Unavailable` kalau file `model_harga.pkl` tidak ada di `app/models/`
- `500 Internal Server Error` kalau prediksi gagal karena kombinasi feature tidak valid

### `GET /admin/predict-price/metadata`

Return info ringkas tentang model untuk populate dropdown form.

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

## Detail Teknis Model

Model yang di-load di `price_predictor.py` adalah bundle dict dengan keys:

- `pipeline` - scikit-learn `Pipeline` berisi preprocessor (OneHotEncoder + StandardScaler) + Ridge
- `target_transform` - string `"log1p"` menandai target di-log-transform saat training
- `feature_categorical` - list `["Kategori", "Teknik Pembuatan", "Jenis Pewarna"]`
- `feature_numeric` - list `["Jumlah_Size", "Jumlah_Warna"]`
- `feature_values` - dict value unik tiap categorical feature (untuk dropdown)
- `metrics` - dict LOOCV metrics (r2, mae, rmse, mape)
- `best_model_name` - string `"Ridge (alpha=10)"`

**Prediction pipeline**:

1. Build DataFrame 1-baris dari input user
2. `pipeline.predict(df)[0]` → log(harga)
3. `np.expm1(log_harga)` → harga dalam Rupiah
4. Confidence range: `pred ± mae` (clip lower bound ke 0)
5. Feature contribution: jumlah absolut `coef_` per feature group, dinormalisasi jadi persentase

**Status model (buat transparansi ke admin)**:

Model ini masih status **underfit ringan** karena dataset latih cuma 33 produk. Metrik LOOCV:

- R² = 0.166 (artinya model menjelaskan 16% variansi harga)
- MAE = Rp 176.621 (rata-rata selisih prediksi vs aktual)
- MAPE = 17.8% (rata-rata selisih dalam persentase)

Prediksi harus dianggap sebagai **starting point untuk kalibrasi**, bukan harga final. Rekomendasi untuk versi berikutnya: dataset 100+ produk + fitur kontekstual (musim rilis, biaya produksi, kolaborasi designer).

## Cara Install & Test Lokal

```bash
# Dari folder backend/
pip install -r requirements.txt

# Jalankan server
uvicorn app.main:app --reload --port 8000

# Test endpoint (butuh curl atau httpie)
curl -X POST http://localhost:8000/admin/predict-price \
  -H "Content-Type: application/json" \
  -d '{
    "kategori": "Atasan Batik",
    "teknik_pembuatan": "Batik Cap",
    "jenis_pewarna": "Alami",
    "jumlah_size": 4,
    "jumlah_warna": 3
  }'

# Test metadata endpoint
curl http://localhost:8000/admin/predict-price/metadata
```

## Yang TIDAK Disentuh

Untuk jaga stabilitas production, file-file ini sengaja **tidak diubah sama sekali**:

- `app/services/chatbot_engine.py` - chatbot engine
- `app/services/rag_service.py` - RAG service
- `app/services/catalog_service.py` - catalog loader
- `app/services/order_store.py` - order storage layer
- `app/models/schemas.py` - Pydantic schemas untuk chat & product
- `app/core/config.py` - env & settings
- `chroma_db/` - vector database chatbot
- Semua endpoint publik existing (`/health`, `/chat`, `/products/similar`, `/orders` family)

## Rollback Plan

Kalau admin dashboard React bermasalah dan perlu rollback:

1. Revert `app/main.py` ke commit sebelum PR Admin Dashboard (endpoint `/admin/*` hilang)
2. Revert `requirements.txt` ke commit sebelumnya (joblib, scikit-learn, threadpoolctl dihapus)
3. (Opsional) Hapus `app/services/price_predictor.py` dan `app/models/model_harga.pkl`
4. Admin tetap bisa akses Streamlit Dashboard (backup) di `https://bta-studio.streamlit.app`

Rollback ini tidak akan mempengaruhi chatbot, order management, atau halaman publik frontend karena semua perubahan terisolasi di endpoint `/admin/*`.

## Deployment

Backend di-deploy di platform yang sama dengan sebelumnya (tidak ada perubahan infrastruktur). Pastikan:

1. Build container baru pakai `requirements.txt` yang sudah updated
2. File `app/models/model_harga.pkl` ter-include dalam image/deployment artifact
3. Tidak perlu env variable baru

Admin Dashboard frontend akan meng-consume endpoint `/admin/predict-price` lewat `VITE_API_BASE_URL` yang sama dengan endpoint publik lainnya.
