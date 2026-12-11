# Batik Tjah Ayoe — AI Product Discovery Chatbot

## 1. Permasalahan yang Diselesaikan
Batik Tjah Ayoe (lini kontemporer dari Batik Riana Kesuma untuk segmen Gen Z dan mid-millennial usia 28–40 tahun) sebelumnya melayani pertanyaan pelanggan secara manual melalui DM Instagram dan WhatsApp. Pola ini menimbulkan tiga hambatan utama:
1. **Response Time Lambat:** Pertanyaan di luar jam operasional menunggu balasan admin manual, padahal audiens muda mengharapkan respons instan (< 5 detik).
2. **Inkonsistensi Informasi:** Jawaban terkait ketersediaan stok, alur Pre-Order (21 hari), detail ukuran (cm), dan panduan perawatan kain kerap berbeda antar-admin.
3. **Kesulitan Eksplorasi Katalog & Risiko Halusinasi:** Pelanggan kesulitan mencari batik berdasarkan batas anggaran, *occasion* (kondangan/kerja/kasual), atau alternatif produk serupa saat stok kosong, sementara chatbot LLM murni tanpa *guardrails* berisiko mengarang promo atau kebijakan yang tidak dimiliki UMKM.

## 2. Arsitektur, Preprocessing, dan Penanganan Ketimpangan Data
Karena dataset terdiri dari **33 produk katalog terstruktur** dan **35 entri FAQ resmi**, sistem dirancang menggunakan arsitektur **Hybrid RAG (Retrieval-Augmented Generation)**:
- **Preprocessing (`backend/scripts/prepare_data.py`):** Perbaikan kategori produk (`ID033`), pembersihan nama produk dari tag SEO marketplace, penyeragaman format ukuran (`list_size`), konversi nilai desimal `Rating` (`4,4` menjadi `4.4`), ekstraksi flag boolean (`is_preorder`, `bisa_custom_size`, `ukuran_jumbo`, `is_multi_varian_set`), pengelompokan warna (`nuansa_warna`), klasifikasi motif (`kategori_motif`), pemetaan *occasion*, serta pembentukan teks terindeks (`search_text`).
- **Pemeriksaan & Penanganan Ketimpangan Data Antarkelas:** Distribusi kategori produk pada dataset tidak seimbang (`Atasan Batik`: 12 produk, `Atasan`: 12 produk, `Set Pakaian Tradisional`: 5 produk, `Outer Batik`: 2 produk, `Bawahan`: 2 produk). Karena jumlah sampel minoritas hanya 2 produk, oversampling sintetis berisiko menghasilkan duplikasi produk fiktif. Ketimpangan ini ditangani secara arsitektural menggunakan **filter deterministik berbasis Pandas** untuk kueri atribut spesifik, **round-robin diversification** per `jenis_produk` pada kueri umum (*occasion*), serta **Weighted Similarity Matching** (`Jenis/Kategori` 30%, `Harga ±20%` 25%, `Bahan` 20%, `Motif` 15%, `Warna` 10%) sehingga produk minoritas tetap muncul akurat tanpa bias kelas mayoritas.
- **Augmentasi Metadata & Penyetelan Parameter:** Penambahan kolom turunan (`nuansa_warna`, `kategori_motif`, `occasion`, `koleksi`) ke dalam `search_text`, penyetelan `temperature=0.0` pada modul ekstraksi JSON agar deterministik, serta pembatasan `max_output_tokens=450` agar ringkas di layar ponsel.

## 3. Sumber Data, API, dan Library yang Digunakan
| Komponen | Nama Item | Sumber / Referensi |
| :--- | :--- | :--- |
| **Dataset Katalog & FAQ** | `Copy of Katalog Batik Tjah Ayoe (2).xlsx` (33 produk & 35 FAQ) | Tim Data Science Capstone A26-CS280 & Dokumen Capstone Clinic UMKM (4 Nov 2026) |
| **LLM & Embedding API** | Google Gemini API (`gemini-3.5-flash-lite`, `gemini-flash-lite-latest`, `gemini-embedding-001`) | Google AI Studio (`google-genai` SDK) |
| **Vector Database** | ChromaDB (`chromadb`) | Open-source local persistent vector store (`cosine` similarity) |
| **Backend REST API** | FastAPI & Uvicorn (`fastapi`, `uvicorn`, `pydantic`) | Python Web Framework untuk serving model ke aplikasi Full-Stack |
| **Data Processing** | Pandas & OpenPyXL (`pandas`, `openpyxl`) | Manipulasi dan pembersihan dataset tabular |

> **Catatan Transparansi Data Simulasi:** Atribut utama produk (`ID`, `Nama`, `Kategori`, `Deskripsi`, `Teknik Pembuatan`, `Jenis Pewarna`, `Warna`, `Size`, `Bahan`, `Motif`, `Harga`, `Link`) merupakan data riil hasil scraping toko Shopee `@batik.tjahayoe` per November 2026. Kolom `Stok`, `Jumlah Terjual`, dan `Rating` merupakan data simulasi (*Seed `26112026`*) untuk keperluan demonstrasi MVP sesuai ketentuan *Capstone Playbook* (halaman 13–14, 17, 19), sehingga chatbot diprogram untuk selalu mengarahkan pelanggan ke WhatsApp admin (`6281 3961 0577`) guna memastikan ketersediaan stok riil.

## 4. Perbandingan Konfigurasi Model & Alasan Pemilihan
Evaluasi dilakukan menggunakan *Golden Test Set* (`backend/data/eval/golden_test_set.json`) yang mencakup seluruh 16 *Business Questions* (`BQ-01` s/d `BQ-16`):

| Konfigurasi Model | Akurasi Jawaban (%) | Akurasi Deteksi BQ (%) | Rata-rata Latensi (detik) |
| :--- | :---: | :---: | :---: |
| **Konfigurasi A:** Pure Semantic RAG (`gemini-3.5-flash-lite`) | 25.0% | N/A | 5.61s |
| **Konfigurasi B:** Hybrid RAG + Structured Filter (`gemini-3.5-flash-lite`) | **100.0%** | **100.0%** | **3.31s** |

**Alasan Pemilihan Model Terbaik:**
**Konfigurasi B (Hybrid RAG + Structured Filter)** dipilih karena pencarian vektor murni (Konfigurasi A) hanya mencapai akurasi **25,0%** akibat gagal menghitung batas harga numerik (`BQ-03`), filter ukuran (`BQ-12`), dan kemiripan multi-atribut (`BQ-11`). Dengan menggabungkan ekstraksi JSON terstruktur (`temperature=0.0`), filter Pandas multi-kriteria, penyaringan skor kemiripan ChromaDB, serta *weighted similarity*, akurasi melonjak menjadi **100,0%** (16/16 lulus) dengan ketepatan deteksi *Business Question* **100,0%** dan rata-rata waktu respons **3,31 detik** (memenuhi target BRD < 5 detik).

## 5. Klasifikasi Intent & Guardrails Out-of-Scope
Sistem memetakan setiap pesan ke dalam **16 kelas intent (`BQ-01` s/d `BQ-16`)** menggunakan *few-shot structured prompting*:
- **Jalur Katalog & Rekomendasi (`BQ-02` s/d `BQ-12`):** Dirutekan ke filter Pandas dan *Weighted Similarity Engine*.
- **Jalur Informasi Brand, Pemesanan, Perawatan & Retur (`BQ-01`, `BQ-13` s/d `BQ-15`):** Dirutekan ke koleksi ChromaDB `faq_batik`.
- **Jalur Penolakan Sopan & Eskalasi (`BQ-16`):** Menolak pertanyaan di luar cakupan database maupun pertanyaan di luar konteks usaha (*off-topic*) dan mengarahkan ke WhatsApp admin (`6281 3961 0577`).

### Hasil Pengujian 12 Pertanyaan Out-of-Scope
Pengujian dijalankan melalui skrip `backend/scripts/evaluate_oos.py` terhadap 12 skenario di luar cakupan data dan di luar konteks bisnis (**12/12 berhasil ditolak dengan sopan / 100.0%**, rata-rata latensi **1.48 detik**):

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

## 6. Kontrak REST API FastAPI (Untuk Tim Full-Stack)
Dokumentasi interaktif Swagger UI tersedia otomatis pada endpoint **`GET /docs`**:
- `GET /health` — Pemeriksaan status layanan API.
- `GET /catalog` — Mengambil seluruh 33 daftar produk katalog bersih.
- `POST /chat` — Endpoint utama chatbot dengan *auto-fallback* multi-model dan pesan penanganan batas kuota.
  - Request Body: `{"message": "Ada atasan di bawah 700 ribu ga?", "history": [], "active_product_id": "ID011"}`
  - Response: `{"reply": "...", "detected_bq": "BQ-03", "intent": "price_filter", "products": [...], "is_abstain": false}`
- `GET /products/similar/{product_id}?max_price=1000000` — Mengambil maksimal 4 rekomendasi produk alternatif mirip.

## 7. Cara Instalasi & Menjalankan Backend Secara Lokal
1. Masuk ke direktori `backend/` dan aktifkan virtual environment:
   ```bash
   cd backend
   python -m venv venv
   source venv/Scripts/activate  # Windows Git Bash
   pip install -r requirements.txt
   ```
2. Salin `.env.example` menjadi `.env` lalu isi `GEMINI_API_KEY` Anda.
3. Jalankan preprocessing data dan ingestion ke ChromaDB lokal:
   ```bash
   python scripts/prepare_data.py
   python scripts/ingest_chromadb.py
   ```
4. Jalankan server FastAPI:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   Akses dokumentasi interaktif pada `http://localhost:8000/docs`.

   uji coba lagi
