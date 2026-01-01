import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertService } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useServices(providerId?: number, category?: string) {
  return useQuery({
    queryKey: [api.services.list.path, providerId, category],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (providerId) params.append("providerId", String(providerId));
      if (category) params.append("category", category);
      
      const url = `${api.services.list.path}?${params.toString()}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch services");
      return api.services.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertService) => {
      const res = await fetch(api.services.create.path, {
        method: api.services.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to create service");
      return api.services.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.services.list.path] });
      toast({ title: "Success", description: "Service created successfully" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Error", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });
}
