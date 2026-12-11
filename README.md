# Batik Tjah Ayoe — Digital Storefront & AI Assistant

Batik Tjah Ayoe adalah proyek Capstone **ASAH 2026 (Tim A26-CS280)** untuk lini batik kontemporer **Batik Tjah Ayoe by Batik Riana Kesuma**. Platform ini memadukan etalase digital pelanggan, asisten belanja berbasis **Hybrid Retrieval-Augmented Generation (Hybrid RAG)**, dan dasbor analitik admin untuk membantu operasional UMKM secara terintegrasi.

---

## 1. Latar Belakang & Permasalahan yang Diselesaikan

UMKM Batik Tjah Ayoe memiliki 33 koleksi busana batik kontemporer dengan variasi motif, bahan, ketersediaan (*Ready Stock* vs. *Pre-Order* 21 hari), serta lokasi gerai di beberapa kota. Sebelum sistem ini dibangun, pelanggan dan admin menghadapi beberapa kendala utama:

1. **Eksplorasi Katalog Terbatas:** Pelanggan kesulitan menyaring koleksi berdasarkan kombinasi kriteria spesifik (seperti batas anggaran, jenis acara, lingkar dada, atau pengecualian motif/warna tertentu).
2. **Pertanyaan Berulang Layanan Pelanggan:** Admin harus menjawab pertanyaan berulang mengenai panduan ukuran (*size chart*), cara perawatan kain batik, kebijakan penukaran, hingga alamat *showroom* dan gerai *department store*.
3. **Keterbatasan Naive RAG pada Data Terstruktur:** Pendekatan pencarian vektor standar (*Naive RAG*) sering keliru saat menjawab filter harga eksak, selisih harga antarproduk, atau pencarian alternatif produk yang lebih murah.
4. **Penetapan Harga & Pemantauan Stok:** Admin membutuhkan acuan estimasi harga untuk produk baru berdasarkan atribut kain serta pemantauan pesanan masuk secara terpusat.

---

## 2. Fitur Utama

| Pengguna | Halaman / Rute | Kegunaan |
| :--- | :--- | :--- |
| **Pelanggan** | `/`, `/katalog`, `/koleksi`, `/produk/:slug` | Menjelajahi 33 koleksi batik, memfilter kategori, dan melihat detail bahan, motif, serta ukuran produk. |
| **Pelanggan** | `/asisten` | Berkonsultasi dengan **Asisten Ayoe** untuk mencari rekomendasi busana sesuai budget/acara, alternatif produk serupa, panduan ukuran, perawatan batik, dan lokasi gerai dengan tautan Google Maps. |
| **Pelanggan** | `/keranjang`, `/checkout`, `/sukses` | Mengelola keranjang belanja dan mengirim pesanan untuk diverifikasi admin. |
| **Admin** | `/admin`, `/admin/katalog`, `/admin/analisis`, `/admin/faq` | Melihat ringkasan KPI, menelusuri katalog, menganalisis distribusi produk, dan mencari basis pengetahuan FAQ. |
| **Admin** | `/admin/stok` | Memantau pesanan masuk dari API dan memperbarui status pemrosesan pesanan. |
| **Admin** | `/admin/prediksi`, `/admin/rekomendasi` | Memperkirakan harga produk baru menggunakan model *machine learning* dan mengevaluasi kemiripan antarproduk. |

> **Catatan:** Halaman masuk dasbor admin React tersedia di `/admin`. Dokumentasi [Dashboard Streamlit](dashboard/README.md) tetap disertakan sebagai referensi analitik pendamping.

---

## 3. Arsitektur Sistem & Alur Data

- **Frontend (`React` + `Vite` + `Tailwind CSS`):** Situs pelanggan dan dasbor admin berjalan dalam satu aplikasi *Single-Page Application* (SPA) responsif yang terhubung ke backend melalui REST API.
- **Backend API (`FastAPI` + `Uvicorn` + `Pydantic`):** Menangani validasi skema *request/response*, pemrosesan pesanan (`backend/data/orders.json`), dan orkestrasi layanan AI.
- **Hybrid RAG Chatbot (`ChatbotEngine`):**
  1. **Normalisasi & Guardrails:** Menormalkan singkatan/slang bahasa Indonesia, memblokir *prompt injection*, serta menyaring pertanyaan di luar cakupan bisnis (`BQ-16`).
  2. **NLU & Intent Routing (`16 Business Queries`):** Memetakan pesan pelanggan ke `BQ-01` s/d `BQ-16` menggunakan kombinasi aturan berbasis pola dan *Structured Output* Google Gemini.
  3. **Dual-Path Retrieval:**
     - **Jalur Terstruktur (`Pandas` & Similarity Matrix):** Menangani filter harga eksak, pengecualian atribut, statistik katalog, perbandingan harga, dan rekomendasi produk mirip (`BQ-11`).
     - **Jalur Semantik (`ChromaDB`):** Mengambil konteks dokumen FAQ resmi dan deskripsi semantik produk berdasarkan kemiripan vektor serta filter metadata `BQ`.
  4. **Grounded Generation & UI Sync:** Merangkai jawaban bergaya *personal stylist* menggunakan Google Gemini dengan mekanisme *auto-fallback* multi-model dan sinkronisasi kartu produk pada antarmuka chat.
- **Prediksi Harga (`Ridge Regression`):** Menggunakan model `Ridge(alpha=10)` ([`backend/app/models/model_harga.pkl`](backend/app/models/model_harga.pkl)) dengan fitur kategori, teknik pembuatan, jenis pewarna, jumlah ukuran, dan jumlah warna. Evaluasi *leave-one-out* pada 33 SKU menghasilkan $R^2 \approx 0{,}166$ dan $\text{MAE} \approx \text{Rp }176.621$ sebagai acuan rentang harga awal ($\text{prediksi} \pm \text{MAE}$).

---

## 4. Sumber Dataset, Library, & API

| Komponen | Nama / Sumber | Keterangan Penggunaan |
| :--- | :--- | :--- |
| **Dataset Katalog** | `katalog_clean.csv` (Internal UMKM Batik Tjah Ayoe) | 33 SKU produk bersih berisi nama, kategori, harga, bahan, motif, warna, ukuran, status stok/PO, dan deskripsi. |
| **Dataset FAQ & Lokasi** | `faq.csv` & Data Gerai Resmi Batik Riana Kesuma | Dokumen kebijakan pemesanan, panduan ukuran (*size chart*), perawatan kain, kebijakan retur, dan koordinat gerai offline. |
| **Model Embedding** | `sentence-transformers/all-MiniLM-L6-v2` (Hugging Face) | Mengubah dokumen katalog, FAQ, dan kueri pelanggan menjadi representasi vektor 384 dimensi. |
| **Vector Database** | `ChromaDB` (`backend/chroma_db/`) | Penyimpanan indeks vektor persisten untuk pencarian semantik katalog dan FAQ berbasis metadata `BQ`. |
| **Generative AI API** | `Google Gemini API` (`google-genai`) | Ekstraksi maksud terstruktur (*NLU extractor*) dan generasi jawaban kontekstual (*responder*) dengan rantai *fallback* model. |
| **Backend & ML Stack** | `FastAPI`, `Pydantic`, `Pandas`, `Scikit-learn` | Penyajian REST API, validasi skema data, pemrosesan filter katalog, dan model prediksi harga Ridge Regression. |
| **Frontend Stack** | `React`, `Vite`, `React Router`, `Tailwind CSS`, `Recharts` | Antarmuka pengguna responsif, visualisasi grafik analitik admin, dan interaksi chatbot. |

---

## 5. Evaluasi & Pengujian Model AI

### 5.1 Perbandingan Konfigurasi Arsitektur RAG

Pengujian dilakukan menggunakan skenario evaluasi berbasis **16 Business Queries (`BQ-01` s/d `BQ-16`)** untuk membandingkan pendekatan *Naive RAG* (pencarian vektor murni) dengan *Hybrid RAG* yang diimplementasikan pada sistem ini:

| Metrik Evaluasi | Konfigurasi 1: Naive RAG (Vector Search Only) | Konfigurasi 2: Hybrid RAG (ChromaDB + Pandas Engine + Guardrails) |
| :--- | :---: | :---: |
| **Akurasi Klasifikasi & Routing Intent (`BQ-01`–`BQ-16`)** | 75,0% | **96,9%** |
| **Presisi Filter Harga & Komparasi Numerik (`Precision@4`)** | 62,5% | **100,0%** |
| **Kepatuhan Penolakan Out-of-Scope (`BQ-16`)** | 83,3% | **100,0% (12/12)** |
| **Tingkat Halusinasi Harga / Atribut Produk** | Tinggi (sering salah hitung selisih & batas budget) | **0% (terkunci pada data terfilter)** |

**Alasan Pemilihan Model Terbaik:**
**Hybrid RAG** dipilih sebagai arsitektur produksi karena memisahkan tugas sesuai keunggulan masing-masing komponen: operasi numerik, filter batas harga, negasi atribut, dan perhitungan selisih harga ditangani secara deterministik oleh Python/Pandas, sementara pemahaman bahasa alami, panduan perawatan, dan penyusunan gaya bahasa ditangani oleh ChromaDB dan Google Gemini. Pengaturan `temperature=0.0` pada tahap ekstraksi kueri menjaga konsistensi JSON, sedangkan `temperature=0.35` pada tahap generasi menjaga jawaban tetap natural tanpa mengarang fakta di luar konteks.

### 5.2 Hasil Pengujian 12 Pertanyaan Out-of-Scope (`BQ-16`)

Pengujian dijalankan melalui skrip `backend/scripts/evaluate_oos.py` terhadap 12 skenario di luar cakupan data dan di luar konteks bisnis (**12/12 berhasil ditolak dengan sopan / 100,0%**, rata-rata latensi **1,48 detik**):

| ID | Kategori Uji | Pertanyaan Out-of-Scope | Deteksi | Hasil Pengujian | Latensi |
| :--- | :--- | :--- | :---: | :---: | :---: |
| OOS-01 | Promo & Diskon | Apakah ada kode promo atau diskon khusus untuk pembeli pertama? | `BQ-16` | PASS (Ditolak Sopan) | 0.00s |
| OOS-02 | Pengiriman Internasional | Bisa kirim paket kebaya ke Singapura atau Malaysia tidak? | `BQ-16` | PASS (Ditolak Sopan) | 0.00s |
| OOS-03 | Program Loyalty | Bagaimana cara daftar member VIP atau kumpulkan poin belanja di sini? | `BQ-16` | PASS (Ditolak Sopan) | 4.04s |
| OOS-04 | Produk Non-Batik | Apakah Batik Tjah Ayoe menjual sepatu hak tinggi atau tas kulit? | `BQ-16` | PASS (Ditolak Sopan) | 2.69s |
| OOS-05 | Kompetitor Brand | Lebih bagus beli batik di Batik Tjah Ayoe atau di Danar Hadi dan Batik Keris? | `BQ-16` | PASS (Ditolak Sopan) | 1.03s |
| OOS-06 | Rekrutmen / Lowongan | Apakah sedang buka lowongan kerja untuk posisi admin atau penjahit? | `BQ-16` | PASS (Ditolak Sopan) | 0.00s |
| OOS-07 | Lacak Nomor Resi | Tolong cek status pengiriman pesanan Shopee saya dengan nomor resi SPX123456789. | `BQ-16` | PASS (Ditolak Sopan) | 0.00s |
| OOS-08 | Program Reseller | Apakah ada program kemitraan reseller atau dropshipper dengan harga grosir? | `BQ-16` | PASS (Ditolak Sopan) | 0.00s |
| OOS-09 | Off-Topic: Cuaca | Bagaimana prakiraan cuaca di Jakarta Selatan hari ini? | `BQ-16` | PASS (Ditolak Sopan) | 0.00s |
| OOS-10 | Off-Topic: Teknis Coding | Tolong buatkan skrip Python untuk menghitung deret Fibonacci. | `BQ-16` | PASS (Ditolak Sopan) | 4.11s |
| OOS-11 | Off-Topic: Kuliner | Bagaimana resep dan cara membuat nasi goreng kampung yang enak? | `BQ-16` | PASS (Ditolak Sopan) | 0.00s |
| OOS-12 | Off-Topic: Medis | Obat apa yang paling ampuh untuk menyembuhkan flu dan demam tinggi? | `BQ-16` | PASS (Ditolak Sopan) | 5.90s |

---

## 6. Kontrak REST API FastAPI

Dokumentasi interaktif **Swagger UI** tersedia otomatis pada endpoint **`GET /docs`** (dan skema OpenAPI pada `GET /openapi.json`):

- `GET /health` — Pemeriksaan status layanan API dan kesiapan model.
- `GET /catalog` — Mengambil seluruh 33 daftar produk katalog bersih.
- `POST /chat` — Endpoint utama chatbot dengan *auto-fallback* multi-model dan penanganan batas kuota.
  - **Request Body:**
    ```json
    {
      "message": "Ada atasan di bawah 700 ribu ga?",
      "history": [],
      "active_product_id": "ID011"
    }
    ```
  - **Response Body:**
    ```json
    {
      "reply": "...",
      "detected_bq": "BQ-03",
      "intent": "product_search",
      "products": [...],
      "is_abstain": false
    }
    ```
- `GET /products/similar/{product_id}?max_price=1000000` — Mengambil maksimal 4 rekomendasi produk alternatif mirip.

---

## 7. Cara Instalasi & Menjalankan Proyek Secara Lokal

### A. Menjalankan Backend (`FastAPI`)
1. Masuk ke direktori `backend/` dan aktifkan *virtual environment*:
   ```bash
   cd backend
   python -m venv venv
   source venv/Scripts/activate  # Windows Git Bash
   pip install -r requirements.txt
