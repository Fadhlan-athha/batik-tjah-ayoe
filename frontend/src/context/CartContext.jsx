import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';

const CartContext = createContext(null);

const STORAGE_KEY = 'tjah_ayoe_cart_v2';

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
  },
];

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_CART;
    } catch {
      return INITIAL_CART;
    }
  });

  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, [cart]);

  const addToCart = (product, options = {}) => {
    const color = options.color || product.color.split(',')[0].trim();
    const size = options.size || (product.size.includes(',') ? product.size.split(',')[0].trim() : product.size);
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
        },
      ];
    });
  };

  const updateQuantity = (key, newQuantity) => {
    const qty = Number(newQuantity);
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: qty } : item))
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCart([]);
  };

  const summary = useMemo(() => {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const shipping = totalItems > 0 ? 0 : 0;
    const total = subtotal + shipping;
    return { totalItems, subtotal, shipping, total };
  }, [cart]);

  const value = {
    cart,
    items: cart,
    summary,
    lastOrder,
    setLastOrder,
    addToCart,
    updateQuantity,
    removeFromCart,
    removeItem: removeFromCart,
    clearCart,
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