import { useLocation } from "wouter";

export function usePortal() {
  const [location] = useLocation();
  
  const isSupportPortal = location.startsWith("/support");

  return {
    isSupportPortal,
    isLoading: false,
  };
}
