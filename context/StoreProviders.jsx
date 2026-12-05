"use client";

import { CartProvider } from "./CartContext";
import { CompareProvider } from "./CompareContext";
import { WishlistProvider } from "./WishlistContext";

export default function StoreProviders({ children }) {
  return (
    <CartProvider>
      <WishlistProvider>
        <CompareProvider>{children}</CompareProvider>
      </WishlistProvider>
    </CartProvider>
  );
}
