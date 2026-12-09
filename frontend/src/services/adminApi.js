// src/services/adminApi.js
//
// Thin fetch wrapper untuk endpoint backend yang dipakai dashboard admin.
// Pakai VITE_API_BASE_URL dari .env, fallback ke http://localhost:8000.
//
// Semua function selalu return {ok, data/error} agar caller tidak perlu
// try/catch berulang.

const API_BASE_URL =
  (import.meta.env && import.meta.env.VITE_API_BASE_URL) || 'http://localhost:8000';

// Helper umum
async function fetchJson(url, opts = {}) {
  const controller = new AbortController();
  const timeoutMs = opts.timeoutMs || 8000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...opts,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(opts.headers || {}),
      },
    });
    const body = response.headers.get('content-type')?.includes('application/json')
      ? await response.json()
      : await response.text();
    if (!response.ok) {
      return { ok: false, status: response.status, error: body };
    }
    return { ok: true, status: response.status, data: body };
  } catch (err) {
    return { ok: false, error: err };
  } finally {
    clearTimeout(timeoutId);
  }
}

// =============================================================================
// ORDERS (REAL-TIME) - Endpoint existing di backend
// =============================================================================

/**
 * Ambil daftar pesanan + metrics (total_revenue, total_orders, total_items, pending_orders).
 */
export async function fetchOrders() {
  return fetchJson(`${API_BASE_URL}/orders`, { method: 'GET', timeoutMs: 5000 });
}

/**
 * Update status pesanan tertentu.
 * @param {string} orderNumber - No. pesanan unik
 * @param {string} newStatus - "Menunggu Verifikasi" | "Diproses" | "Dikirim" | "Selesai" | "Dibatalkan"
 */
export async function updateOrderStatus(orderNumber, newStatus) {
  return fetchJson(`${API_BASE_URL}/orders/${encodeURIComponent(orderNumber)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: newStatus }),
  });
}

/**
 * Hapus pesanan uji coba.
 */
export async function deleteOrder(orderNumber) {
  return fetchJson(`${API_BASE_URL}/orders/${encodeURIComponent(orderNumber)}`, {
    method: 'DELETE',
  });
}

// =============================================================================
// PREDIKSI HARGA - Endpoint BARU di backend
// =============================================================================

/**
 * Prediksi harga retail untuk SKU baru.
 *
 * Expected payload backend:
 * {
 *   kategori: str (one of Kategori values),
 *   teknik_pembuatan: str,
 *   jenis_pewarna: str,
 *   jumlah_size: int (1-6),
 *   jumlah_warna: int (1-5)
 * }
 *
 * Expected response:
 * {
 *   predicted_price: int,
 *   predicted_price_lower: int,
 *   predicted_price_upper: int,
 *   mae: float,
 *   r2: float,
 *   model_name: str,
 *   feature_contribution: { [feature_name]: float_pct }
 * }
 */
export async function predictPrice(payload) {
  return fetchJson(`${API_BASE_URL}/admin/predict-price`, {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: 10000,
  });
}

/**
 * Health check sederhana ke backend.
 */
export async function checkBackendHealth() {
  return fetchJson(`${API_BASE_URL}/health`, { method: 'GET', timeoutMs: 3000 });
}
