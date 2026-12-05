"use client";

import { createContext, useContext, useMemo } from "react";
import usePersistentState from "./usePersistentState";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = usePersistentState("ispot-cart", []);
  const value = useMemo(() => ({ cart, setCart }), [cart, setCart]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
