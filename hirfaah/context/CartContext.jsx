"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const CartContext = createContext(null);

// A cart line is identified by the product *and* the options picked on it,
// so a Medium and a Large of the same mug stay two separate lines instead of
// merging into one and losing a choice the vendor needs to fulfill.
export function cartKeyFor(productId, selectedOptions) {
  const suffix = (selectedOptions || [])
    .map((o) => `${o.name}:${o.value}`)
    .sort()
    .join("|");

  return suffix ? `${productId}__${suffix}` : String(productId);
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const router = useRouter();

  useEffect(() => {
    try {
      const stored = localStorage.getItem("hirfaah_cart");
      if (!stored) return;

      // Carts saved before options existed have no cartKey; derive one so
      // those lines stay removable and their quantity stays editable
      setItems(
        JSON.parse(stored).map((item) => ({
          ...item,
          selectedOptions: item.selectedOptions || [],
          cartKey: item.cartKey || cartKeyFor(item._id, item.selectedOptions),
        }))
      );
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem("hirfaah_cart", JSON.stringify(items));
  }, [items]);

  function addToCart(product, selectedOptions = []) {
    const cartKey = cartKeyFor(product._id, selectedOptions);

    setItems((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, cartKey, selectedOptions, qty: 1 }];
    });
  }

  function removeFromCart(cartKey) {
    setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
  }

  function updateQty(cartKey, qty) {
    if (qty < 1) return removeFromCart(cartKey);
    setItems((prev) =>
      prev.map((i) =>
        i.cartKey === cartKey ? { ...i, qty: Math.min(qty, i.stock) } : i
      )
    );
  }

  function clearCart() {
    setItems([]);
  }

  function buyNow(product, selectedOptions = []) {
    addToCart(product, selectedOptions);
    router.push("/cart");
  }

  const cartCount = items.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, cartCount, cartTotal, addToCart, removeFromCart, updateQty, clearCart, buyNow }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
