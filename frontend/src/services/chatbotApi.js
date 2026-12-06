import { PRODUCTS } from '../data/products';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const ADMIN_WHATSAPP = import.meta.env.VITE_ADMIN_WHATSAPP || '628139610577';

export function buildWhatsAppUrl(customText = '') {
  const text =
    customText ||
    'Halo Admin Batik Tjah Ayoe, saya tertarik dengan koleksi batiknya dan ingin menanyakan ketersediaan stok serta detail ukurannya.';
  return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export async function checkBackendHealth() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

function mergeWithLocalCatalog(apiProducts = []) {
  return apiProducts.map((item) => {
    const localMatch = PRODUCTS.find(
      (p) => String(p.id).toUpperCase() === String(item.id).toUpperCase()
    );

    const isPreOrder =
      typeof item.status_stok === 'string'
        ? item.status_stok.toLowerCase().includes('pre-order')
        : Boolean(localMatch?.isPreOrder);

    return {
      ...(localMatch || {}),
      id: item.id,
      slug: localMatch?.slug || item.id.toLowerCase(),
      name: item.nama || localMatch?.name || 'Produk Batik Tjah Ayoe',
      price: item.harga ?? localMatch?.price ?? 0,
      category: item.kategori || localMatch?.category,
      color: item.warna || localMatch?.color,
      material: item.bahan || localMatch?.material,
      motif: item.motif || localMatch?.motif,
      size: item.size || localMatch?.size,
      isPreOrder,
      statusStok: item.status_stok || (isPreOrder ? 'Pre-Order (21 hari)' : 'Ready Stock'),
      rating: localMatch?.rating ?? '4.8',
      shopeeLink: item.link || localMatch?.shopeeLink,
      alasanRekomendasi: item.alasan_rekomendasi || null,
    };
  });
}

export async function fetchSimilarProducts(productId, maxPrice = null) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const url = new URL(`${API_BASE_URL}/products/similar/${encodeURIComponent(productId)}`);
    if (maxPrice) {
      url.searchParams.set('max_price', String(maxPrice));
    }

    const response = await fetch(url.toString(), { signal: controller.signal });
    if (!response.ok) {
      return { ok: false, products: [] };
    }

    const data = await response.json();
    return {
      ok: true,
      products: mergeWithLocalCatalog(data),
    };
  } catch {
    return { ok: false, products: [] };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function askChatbotApi({ message, messages = [], activeProductId = null }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  const historyPayload = messages
    .filter((m) => m.id !== 'welcome' && m.text)
    .slice(-6)
    .map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text,
    }));

  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history: historyPayload,
        active_product_id: activeProductId,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Server merespons dengan status ${response.status}`);
    }

    const data = await response.json();
    const mappedProducts = mergeWithLocalCatalog(data.products || []);

    return {
      ok: true,
      intent: `${data.detected_bq} · ${data.intent}`,
      detectedBq: data.detected_bq,
      text: data.reply,
      recommendations: mappedProducts,
      isAbstain: Boolean(data.is_abstain),
      note:
        mappedProducts.length > 0
          ? 'Catatan: Ketersediaan stok dan estimasi PO 21 hari dapat dikonfirmasi langsung melalui WhatsApp Admin 6281 3961 0577.'
          : null,
    };
  } catch (error) {
    return {
      ok: false,
      error,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function submitOrderApi(orderPayload) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        order_number: orderPayload.orderNumber,
        customer: orderPayload.customer,
        items: orderPayload.items.map((item) => ({
          id: item.id,
          name: item.name,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
        })),
        payment_method: orderPayload.paymentMethod,
        shipping_option: orderPayload.shippingOption,
        summary: orderPayload.summary,
        grand_total: orderPayload.grandTotal,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false };
    }
    const data = await response.json();
    return { ok: true, order: data.order };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timeoutId);
  }
}