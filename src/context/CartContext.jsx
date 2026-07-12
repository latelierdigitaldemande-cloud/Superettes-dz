import React, { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // items = { [productId]: { ...product, quantity } }
  const [items, setItems] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addItem = (product) => {
    setItems((prev) => {
      const existing = prev[product.id];
      return {
        ...prev,
        [product.id]: {
          ...product,
          quantity: existing ? existing.quantity + 1 : 1,
        },
      };
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId, quantity) => {
    setItems((prev) => {
      if (quantity <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return {
        ...prev,
        [productId]: { ...prev[productId], quantity },
      };
    });
  };

  const removeItem = (productId) => {
    setItems((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  const clearCart = () => setItems({});

  const cartArray = useMemo(() => Object.values(items), [items]);

  const totalCount = useMemo(
    () => cartArray.reduce((sum, it) => sum + it.quantity, 0),
    [cartArray]
  );

  const totalAmount = useMemo(
    () => cartArray.reduce((sum, it) => sum + it.quantity * it.price, 0),
    [cartArray]
  );

  const value = {
    items: cartArray,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalCount,
    totalAmount,
    isCartOpen,
    setIsCartOpen,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit être utilisé dans un CartProvider");
  return ctx;
}
