import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppShell } from "@/components/AppShell";
import { Star, Loader2 } from "lucide-react";
import type { Provider, User } from "@shared/schema";

type ProviderWithUser = Provider & { user?: User };

export default function AdminProviders() {
  const { data: providers, isLoading } = useQuery<ProviderWithUser[]>({
    queryKey: ["/api/providers"],
  });

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Service Providers</h1>
          <p className="text-muted-foreground">Manage registered providers</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {providers?.map((provider) => (
            <Card key={provider.id} data-testid={`card-provider-${provider.id}`}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">
                      {provider.user?.firstName} {provider.user?.lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{provider.user?.phoneNumber}</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{provider.rating || "New"}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge variant={provider.isAvailable ? "default" : "secondary"}>
                    {provider.isAvailable ? "Available" : "Busy"}
                  </Badge>
                  <Badge variant={provider.subscriptionActive ? "default" : "outline"}>
                    {provider.subscriptionActive ? "Subscribed" : "Free"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
          {providers?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No providers registered yet.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
