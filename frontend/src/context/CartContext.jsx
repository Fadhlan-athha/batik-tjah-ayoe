// src/context/CartContext.jsx
//
// Context global untuk state keranjang belanja Batik Tjah Ayoe.
// Menyediakan:
// - Daftar item di keranjang (dengan image path per item)
// - Action add/update/remove dengan konfirmasi untuk destructive action
// - Summary lengkap: subtotal, memberDiscount, promoDiscount, shipping, total
// - Promo code system (kode: BATIKJAWA10 = 10% diskon)
// - Toast notification system (untuk feedback aksi cepat)
// - ConfirmDialog system (untuk konfirmasi aksi destructive)
// - localStorage persistence

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getProductImagePath, getProductVariants, PRODUCTS } from '../data/products';

const CartContext = createContext(null);

const STORAGE_KEY = 'tjah_ayoe_cart_v2';

// ============================================================
// KONSTANTA PROMO & DISKON
// Member discount: diskon tetap 5% untuk member BTA (demo)
// Promo BATIKJAWA10: diskon 10% dari subtotal (max Rp 150.000)
// Free shipping threshold: pembelian 500K+ gratis ongkir
// ============================================================
const MEMBER_DISCOUNT_RATE = 0.05;
const DEFAULT_SHIPPING_FEE = 20000;
const FREE_SHIPPING_THRESHOLD = 500000;

const PROMO_CODES = {
  BATIKJAWA10: { discountRate: 0.1, maxDiscount: 150000, label: 'Diskon 10% hingga Rp 150.000' },
  BTAWELCOME: { discountRate: 0.15, maxDiscount: 100000, label: 'Welcome diskon 15% hingga Rp 100.000' },
};

// ============================================================
// Helper untuk resolve image saat item ditambahkan ke keranjang
// Kalau produk punya image variants (ID001/ID011), pick yang color-nya match
// Kalau tidak, pakai default getProductImagePath
// ============================================================
function resolveItemImage(product, color) {
  const variants = getProductVariants(product);
  if (variants) {
    const matched = variants.find((v) => v.color === color);
    if (matched) return matched.image;
  }
  return getProductImagePath(product);
}

// Isi awal keranjang untuk demo (2 item sampel supaya halaman keranjang
// tidak kosong saat pertama kali dibuka pengguna)
const INITIAL_CART = [
  {
    key: 'ID011__Merah__M',
    productId: 'ID011',
    slug: PRODUCTS[10].slug,
    name: PRODUCTS[10].name,
    category: PRODUCTS[10].category,
    collection: PRODUCTS[10].collection,
    motif: PRODUCTS[10].motif,
    technique: PRODUCTS[10].technique,
    material: PRODUCTS[10].material,
    color: 'Merah',
    size: 'M',
    price: PRODUCTS[10].price,
    quantity: 1,
    isPreOrder: PRODUCTS[10].isPreOrder,
    bgTone: PRODUCTS[10].bgTone,
    image: resolveItemImage(PRODUCTS[10], 'Merah'),
  },
  {
    key: 'ID001__Navy__S',
    productId: 'ID001',
    slug: PRODUCTS[0].slug,
    name: PRODUCTS[0].name,
    category: PRODUCTS[0].category,
    collection: PRODUCTS[0].collection,
    motif: PRODUCTS[0].motif,
    technique: PRODUCTS[0].technique,
    material: PRODUCTS[0].material,
    color: 'Navy',
    size: 'S',
    price: PRODUCTS[0].price,
    quantity: 1,
    isPreOrder: PRODUCTS[0].isPreOrder,
    bgTone: PRODUCTS[0].bgTone,
    image: resolveItemImage(PRODUCTS[0], 'Navy'),
  },
];

export function CartProvider({ children }) {
  // State keranjang dengan localStorage recovery
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return INITIAL_CART;
      const parsed = JSON.parse(saved);
      // Backfill image field untuk item lama yang belum punya image path
      return parsed.map((item) => {
        if (item.image) return item;
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return item;
        return { ...item, image: resolveItemImage(product, item.color) };
      });
    } catch {
      return INITIAL_CART;
    }
  });

  const [lastOrder, setLastOrder] = useState(null);

  // State promo code aktif
  const [activePromo, setActivePromo] = useState(null);

  // ============================================================
  // TOAST STATE - notifikasi floating untuk feedback cepat
  // ============================================================
  const [toast, setToast] = useState({ visible: false, title: '', message: '', product: null });
  const toastTimerRef = useRef(null);

  const hideToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  const showToast = useCallback(({ title, message, product }) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ visible: true, title, message, product });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  // ============================================================
  // CONFIRM DIALOG STATE - modal konfirmasi untuk destructive action
  // ============================================================
  const [confirmDialog, setConfirmDialog] = useState({ visible: false });

  const openConfirm = useCallback((options) => {
    setConfirmDialog({ visible: true, ...options });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog({ visible: false });
  }, []);

  // Cleanup toast timer saat unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist cart ke localStorage setiap kali berubah
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, [cart]);

  // ============================================================
  // CART ACTIONS
  // ============================================================

  const addToCart = (product, options = {}) => {
    const color = options.color || product.color.split(',')[0].trim();
    const size =
      options.size ||
      (product.size.includes(',') ? product.size.split(',')[0].trim() : product.size);
    const qtyToAdd = Math.max(1, Number(options.quantity) || 1);
    const key = `${product.id}__${color}__${size}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + qtyToAdd } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          collection: product.collection,
          motif: product.motif,
          technique: product.technique,
          material: product.material,
          color,
          size,
          price: product.price,
          quantity: qtyToAdd,
          isPreOrder: product.isPreOrder,
          bgTone: product.bgTone,
          image: resolveItemImage(product, color),
        },
      ];
    });
  };

  // Set quantity absolute (dipakai dari input field atau +/- buttons)
  const updateQuantity = (key, newQuantity) => {
    const qty = Number(newQuantity);
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) => prev.map((item) => (item.key === key ? { ...item, quantity: qty } : item)));
  };

  // Increment quantity by delta (dipakai dari + / - button)
  const incrementQuantity = (key, delta = 1) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCart([]);
    setActivePromo(null);
  };

  // Apply promo code, return {ok, message}
  const applyPromo = (code) => {
    const normalized = (code || '').trim().toUpperCase();
    if (!normalized) {
      return { ok: false, message: 'Masukkan kode promo terlebih dahulu.' };
    }
    const promo = PROMO_CODES[normalized];
    if (!promo) {
      setActivePromo(null);
      return { ok: false, message: 'Kode promo tidak ditemukan.' };
    }
    setActivePromo({ code: normalized, ...promo });
    return { ok: true, message: `Promo ${normalized} aktif: ${promo.label}` };
  };

  // ============================================================
  // SUMMARY (dihitung otomatis setiap cart / promo berubah)
  // ============================================================
  const summary = useMemo(() => {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

    // Member discount: 5% dari subtotal (demo, member level default)
    const memberDiscount = Math.round(subtotal * MEMBER_DISCOUNT_RATE);

    // Promo discount: dari activePromo, dibatasi maxDiscount
    let promoDiscount = 0;
    if (activePromo && subtotal > 0) {
      const rawPromo = Math.round(subtotal * activePromo.discountRate);
      promoDiscount = Math.min(rawPromo, activePromo.maxDiscount);
    }

    // Free shipping kalau subtotal >= threshold
    const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
    const shipping = totalItems > 0 && !freeShipping ? DEFAULT_SHIPPING_FEE : 0;

    const total = Math.max(0, subtotal - memberDiscount - promoDiscount + shipping);

    return {
      totalItems,
      subtotal,
      memberDiscount,
      promoDiscount,
      shipping,
      freeShipping,
      total,
    };
  }, [cart, activePromo]);

  const value = {
    cart,
    items: cart,
    summary,
    lastOrder,
    setLastOrder,
    addToCart,
    updateQuantity,
    incrementQuantity,
    removeFromCart,
    removeItem: removeFromCart,
    clearCart,
    // Promo
    activePromo,
    applyPromo,
    // Toast system
    toast,
    showToast,
    hideToast,
    // Confirm dialog
    confirmDialog,
    openConfirm,
    closeConfirm,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart harus digunakan di dalam CartProvider');
  }
  return context;
}

export default CartContext;
