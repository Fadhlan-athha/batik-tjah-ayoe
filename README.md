# Batik Tjah Ayoe

Batik Tjah Ayoe adalah proyek Capstone ASAH 2026 tim A26-CS280 untuk lini batik kontemporer Batik Riana Kesuma. Aplikasi ini membantu pelanggan menemukan batik sesuai anggaran, ukuran, atau acara, mendapatkan jawaban dari katalog dan FAQ, serta membuat pesanan melalui toko web. Admin dapat memantau pesanan, menganalisis katalog, dan memperkirakan harga produk baru.

## Fitur

| Pengguna | Halaman | Kegunaan |
| --- | --- | --- |
| Pelanggan | `/katalog`, `/koleksi`, `/produk/:slug` | Menjelajahi koleksi dan melihat detail produk. |
| Pelanggan | `/asisten` | Mencari produk berdasarkan kriteria, menemukan alternatif serupa, dan menanyakan pemesanan, perawatan, atau retur. |
| Pelanggan | `/keranjang`, `/checkout`, `/sukses` | Meninjau keranjang dan mengirim pesanan untuk verifikasi admin. |
| Admin | `/admin`, `/admin/katalog`, `/admin/analisis`, `/admin/faq` | Melihat ringkasan, menelusuri katalog, menganalisis produk, dan mencari FAQ. |
| Admin | `/admin/stok` | Memantau pesanan dari API dan memperbarui statusnya. |
| Admin | `/admin/prediksi`, `/admin/rekomendasi` | Memperkirakan harga produk baru dan membandingkan produk dengan kemiripan TF-IDF. |

Halaman masuk dashboard React ada di `/admin`. [Dashboard Streamlit](dashboard/README.md) masih tersedia sebagai cadangan.

## Arsitektur dan data

- **Frontend** menggunakan React, Vite, React Router, Tailwind CSS, dan Recharts. Situs pelanggan dan dashboard admin berjalan dalam aplikasi yang sama. Katalog, FAQ, dan matriks kemiripan untuk dashboard dibundel sebagai data statis.
- **API** menggunakan FastAPI dan Uvicorn. Checkout mengirim pesanan ke API, lalu halaman stok mengambil pembaruan secara berkala. Backend menyimpan pesanan dalam berkas lokal `backend/data/orders.json`.
- **Asisten** menggunakan Hybrid RAG. Gemini membantu mengekstrak maksud serta atribut pencarian. Pandas menangani filter terstruktur seperti batas harga dan ukuran. ChromaDB menyimpan indeks vektor katalog dan FAQ. Rekomendasi produk di API menggunakan skor kemiripan berbobot. Mesin asisten mengenali 16 *business questions* (`BQ-01`–`BQ-16`) dan dapat mengarahkan pertanyaan di luar cakupan ke WhatsApp admin.
- **Prediksi harga** menggunakan model Ridge Regression (`alpha=10`) dari [artefak model](backend/app/models/model_harga.pkl). Masukannya adalah kategori, teknik pembuatan, jenis pewarna, jumlah ukuran, dan jumlah warna. Evaluasi *leave-one-out* pada 33 produk menghasilkan R² sekitar 0,166 dan MAE sekitar Rp176.621. Gunakan estimasi ini sebagai acuan awal penetapan harga. Rentang yang ditampilkan berdasarkan prediksi ± MAE.

Dataset chatbot yang diproses berisi **33 produk dan 35 FAQ**. Data mentah disiapkan oleh tim Capstone dan bersumber dari katalog Batik Tjah Ayoe serta materi FAQ. Preprocessing menyeragamkan kategori, format ukuran, warna, motif, dan nilai numerik agar pencarian bisa menggunakan atribut produk. Stok, jumlah terjual, dan rating pada katalog demo menggunakan data simulasi. Konfirmasi ketersediaan aktual melalui admin.

## Menjalankan secara lokal

Siapkan Python 3.10 atau lebih baru, Node.js 22.13 atau lebih baru dalam seri 22, npm, dan kunci Gemini API. Jalankan perintah dari root repo yang sudah diklon.

### 1. Backend FastAPI

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Di Windows PowerShell, gunakan `py -m venv .venv`, aktifkan dengan `.\.venv\Scripts\Activate.ps1`, lalu salin konfigurasi dengan `Copy-Item .env.example .env`. Isi `GEMINI_API_KEY` di `backend/.env`. Konfigurasi model ekstraksi, percakapan, fallback, dan embedding tersedia di [contoh konfigurasi backend](backend/.env.example).

`main` menyertakan CSV yang sudah diproses dan penyimpanan ChromaDB. Jika data mentah berubah, buat ulang CSV dan indeks dari direktori `backend/`. Jika hanya indeks vektor yang perlu dibangun ulang, jalankan skrip ingestion saja. Ingestion menggunakan Gemini API.

```bash
python scripts/prepare_data.py
python scripts/ingest_chromadb.py
```

Jalankan API dari direktori `backend/`.

```bash
python -m uvicorn app.main:app --reload --port 8000
curl http://localhost:8000/health
```

Respons health check yang diharapkan adalah `{"status":"ok"}`. Buka [Swagger UI lokal](http://localhost:8000/docs) untuk memeriksa skema dan mencoba endpoint.

### 2. Frontend React

Di terminal kedua, jalankan dari root repo.

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Di PowerShell, gunakan `Copy-Item .env.example .env`. [Contoh konfigurasi frontend](frontend/.env.example) mengatur `VITE_API_BASE_URL` ke `http://localhost:8000`. Sesuaikan URL jika API berjalan di alamat lain. `VITE_ADMIN_WHATSAPP` mengatur tujuan tautan WhatsApp asisten.

Buka URL yang ditampilkan Vite, biasanya `http://localhost:5173`. Coba pencarian di `/asisten` dan buka dashboard di `/admin`. Dari direktori `frontend/`, gunakan `npm run build` untuk build produksi dan `npm run lint` untuk pemeriksaan lint.

## Endpoint API

| Metode | Rute | Fungsi |
| --- | --- | --- |
| GET | `/health` | Memeriksa status API. |
| POST | `/chat` | Menjawab pertanyaan pelanggan dan mengembalikan produk yang relevan. |
| GET | `/products/similar/{product_id}` | Mencari alternatif dengan opsi `max_price` dan `cheaper_only`. |
| GET, POST | `/orders` | Melihat daftar pesanan atau membuat pesanan. |
| PATCH | `/orders/{order_number}/status` | Memperbarui status pesanan. |
| DELETE | `/orders/{order_number}` | Menghapus pesanan. |
| POST | `/admin/predict-price` | Memperkirakan harga dari atribut produk. |
| GET | `/admin/predict-price/metadata` | Mengambil nama model, metrik, dan opsi atribut. |

Contoh permintaan ke `POST /chat` dengan header `Content-Type: application/json`. `history` dan `active_product_id` bersifat opsional.

```json
{
  "message": "Ada atasan batik di bawah Rp700.000?",
  "history": []
}
```

Respons mencakup `reply`, `detected_bq`, `intent`, `products`, dan `is_abstain`. Lihat [panduan backend admin](backend/README_ADMIN.md) untuk contoh permintaan prediksi harga.

## Evaluasi asisten

Dari direktori `backend/`, jalankan skrip berikut setelah mengisi `.env` dan memastikan indeks ChromaDB tersedia. Evaluasi menggunakan Gemini API dan hasil latensi dapat berubah menurut model, kuota, dan koneksi.

```bash
python scripts/evaluate_models.py
python scripts/evaluate_oos.py
```

| Pengujian capstone sebelumnya | Hasil tercatat | Rata-rata latensi |
| --- | --- | --- |
| Semantic RAG pada 16 pertanyaan bisnis | 4/16 jawaban lulus | 5,61 detik |
| Hybrid RAG pada 16 pertanyaan bisnis | 16/16 jawaban lulus dan 16/16 BQ terdeteksi | 3,31 detik |
| Pertanyaan di luar cakupan | 12/12 ditangani dengan penolakan | 1,48 detik |

Angka di atas berasal dari evaluasi capstone yang dicatat dalam dokumentasi sebelumnya. Gunakan skrip tersebut untuk mengukur ulang konfigurasi yang sedang dijalankan.

## Struktur repo

| Direktori | Isi |
| --- | --- |
| [`frontend/`](frontend/) | Toko web, asisten pelanggan, dashboard admin React, dan aset publik. |
| [`backend/`](backend/) | FastAPI, layanan pencarian, data evaluasi, pengelolaan pesanan, dan model harga. |
| [`dashboard/`](dashboard/) | Dashboard cadangan Streamlit, dataset dashboard, dan artefak model. |
| [`scripts/`](scripts/) | Generator modul data statis dashboard React. |

Jika data dashboard berubah, gunakan [skrip generator](scripts/generate_admin_data.py) dari root repo dengan virtual environment backend aktif.

```bash
python scripts/generate_admin_data.py --dashboard-data ./dashboard/data --model-pkl ./dashboard/models/model_harga.pkl --out-dir ./frontend/src/data
```

## Batasan MVP

Login admin React berjalan di sisi klien dan menyimpan sesi di `sessionStorage`. Pembatasan akses API pesanan dan prediksi perlu diterapkan di server sebelum deployment publik. Gunakan data pesanan uji saat menjalankan demo. Penyimpanan pesanan lokal memerlukan disk persisten jika API dijalankan di hosting yang mengganti filesystem saat redeploy.
