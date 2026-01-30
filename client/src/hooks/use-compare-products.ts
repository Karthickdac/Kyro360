import { useState, useCallback, useEffect } from "react";
import type { Product } from "@shared/schema";

const MAX_COMPARE_PRODUCTS = 4;
const STORAGE_KEY = "compareProducts";

export function useCompareProducts() {
  const [compareProducts, setCompareProducts] = useState<Product[]>([]);

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (stored) {
          setCompareProducts(JSON.parse(stored));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const saveToStorage = useCallback((products: Product[]) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const addToCompare = useCallback((product: Product) => {
    setCompareProducts(prev => {
      if (prev.length >= MAX_COMPARE_PRODUCTS) {
        return prev;
      }
      if (prev.find(p => p.id === product.id)) {
        return prev;
      }
      const updated = [...prev, product];
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const removeFromCompare = useCallback((productId: number) => {
    setCompareProducts(prev => {
      const updated = prev.filter(p => p.id !== productId);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const clearCompare = useCallback(() => {
    setCompareProducts([]);
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  const isInCompare = useCallback((productId: number) => {
    return compareProducts.some(p => p.id === productId);
  }, [compareProducts]);

  const toggleCompare = useCallback((product: Product) => {
    if (isInCompare(product.id)) {
      removeFromCompare(product.id);
    } else {
      addToCompare(product);
    }
  }, [isInCompare, removeFromCompare, addToCompare]);

  const canAddMore = compareProducts.length < MAX_COMPARE_PRODUCTS;

  return {
    compareProducts,
    addToCompare,
    removeFromCompare,
    clearCompare,
    isInCompare,
    toggleCompare,
    canAddMore,
    maxProducts: MAX_COMPARE_PRODUCTS,
  };
}
