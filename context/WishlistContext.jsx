"use client";

import { createContext, useContext, useMemo } from "react";
import usePersistentState from "./usePersistentState";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = usePersistentState("ispot-wishlist", []);
  const value = useMemo(() => ({ wishlist, setWishlist }), [wishlist, setWishlist]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used within WishlistProvider");
  return context;
}
