import { useQuery } from "@tanstack/react-query";

interface PortalInfo {
  subdomain: string;
  isSupportPortal: boolean;
}

export function usePortal() {
  const { data, isLoading } = useQuery<PortalInfo>({
    queryKey: ["/api/portal"],
    staleTime: Infinity,
  });

  return {
    subdomain: data?.subdomain || "main",
    isSupportPortal: data?.isSupportPortal || false,
    isLoading,
  };
}
