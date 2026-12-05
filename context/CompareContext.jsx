"use client";

import { createContext, useContext, useMemo } from "react";
import usePersistentState from "./usePersistentState";

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [compare, setCompare] = usePersistentState("ispot-compare", []);
  const value = useMemo(() => ({ compare, setCompare }), [compare, setCompare]);
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) throw new Error("useCompare must be used within CompareProvider");
  return context;
}
