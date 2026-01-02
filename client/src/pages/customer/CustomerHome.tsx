import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppShell } from "@/components/AppShell";
import { Search, MapPin, Star, Phone } from "lucide-react";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { Provider, User } from "@shared/schema";

type ProviderWithUser = Provider & { user?: User };

export default function CustomerHome() {
  const [search, setSearch] = useState("");
  const { data: providers, isLoading } = useQuery<ProviderWithUser[]>({
    queryKey: ["/api/providers", search],
  });

  const filtered = providers?.filter((p) =>
    p.user?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    p.user?.lastName?.toLowerCase().includes(search.toLowerCase()) ||
    p.bio?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Find CCTV Service Providers</h1>
          <p className="text-muted-foreground">Connect with trusted security professionals near you</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search providers by name or service..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-providers"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered?.map((provider) => (
              <Card key={provider.id} data-testid={`card-provider-${provider.id}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">
                        {provider.user?.firstName} {provider.user?.lastName}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{provider.bio || "CCTV Service Provider"}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>{provider.rating || "New"}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className={`flex items-center gap-1 ${provider.isAvailable ? "text-green-600" : "text-red-500"}`}>
                      <MapPin className="w-3 h-3" />
                      {provider.isAvailable ? "Available" : "Busy"}
                    </span>
                  </div>
                  <Button className="w-full" size="sm" data-testid={`button-contact-${provider.id}`}>
                    <Phone className="w-4 h-4 mr-2" />
                    Contact Provider
                  </Button>
                </CardContent>
              </Card>
            ))}
            {filtered?.length === 0 && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No providers found. Try a different search.
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
