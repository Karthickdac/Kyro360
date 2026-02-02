import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/AppShell";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Star, Phone, Filter, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Link } from "wouter";
import type { Provider, User } from "@shared/schema";
import { districtsList, getCitiesForDistrict } from "@/lib/tamilnadu-locations";
import { useAuth } from "@/hooks/use-auth";

type PaginatedResponse = {
  data: ProviderWithUser[];
  total: number;
};

type ProviderWithUser = Provider & { user?: User };

const REQUEST_TYPES = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industry", label: "Industry" },
];

const SERVICE_TYPES = [
  { value: "repairing", label: "Repairing Service" },
  { value: "new_installation", label: "New Installation" },
  { value: "quotation", label: "Quotation Request" },
];

const ITEMS_PER_PAGE = 20;

export default function CustomerHome() {
  const { user } = useAuth();
  const [requestType, setRequestType] = useState<string>("");
  const [serviceType, setServiceType] = useState<string>("");
  const [district, setDistrict] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [page, setPage] = useState(1);
  const [initialDistrictSet, setInitialDistrictSet] = useState(false);

  useEffect(() => {
    if (user?.district && !initialDistrictSet) {
      setDistrict(user.district);
      setInitialDistrictSet(true);
    }
  }, [user?.district, initialDistrictSet]);

  useEffect(() => {
    setPage(1);
  }, [district, requestType, serviceType, city]);

  const { data: response, isLoading } = useQuery<PaginatedResponse>({
    queryKey: ["/api/providers", district, city, requestType, serviceType, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (district) params.append("district", district);
      if (city) params.append("city", city);
      if (requestType) params.append("requestType", requestType);
      if (serviceType) params.append("serviceType", serviceType);
      params.append("page", page.toString());
      params.append("limit", ITEMS_PER_PAGE.toString());
      const res = await fetch(`/api/providers?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch providers");
      return res.json();
    },
    enabled: initialDistrictSet || !user,
  });

  const providers = response?.data || [];
  const totalItems = response?.total || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const cities = useMemo(() => {
    return district ? getCitiesForDistrict(district) : [];
  }, [district]);

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setCity("");
  };

  const clearFilters = () => {
    setRequestType("");
    setServiceType("");
    setDistrict("");
    setCity("");
  };

  const hasFilters = requestType || serviceType || district || city;

  const filtered = useMemo(() => {
    if (!providers) return [];
    return [...providers].sort((a, b) => {
      const ratingA = parseFloat(a.rating || "0");
      const ratingB = parseFloat(b.rating || "0");
      return ratingB - ratingA;
    });
  }, [providers]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Find CCTV Service Providers</h1>
          <p className="text-muted-foreground">Connect with trusted security professionals near you</p>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Search Filters</span>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="ml-auto">
                  <X className="w-3 h-3 mr-1" />
                  Clear All
                </Button>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">Request Type</label>
                <Select value={requestType} onValueChange={setRequestType}>
                  <SelectTrigger data-testid="select-request-type" className="w-full">
                    <SelectValue placeholder="All Types" className="truncate" />
                  </SelectTrigger>
                  <SelectContent>
                    {REQUEST_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">Service Type</label>
                <Select value={serviceType} onValueChange={setServiceType}>
                  <SelectTrigger data-testid="select-service-type" className="w-full">
                    <SelectValue placeholder="All Services" className="truncate" />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">District</label>
                <Select value={district} onValueChange={handleDistrictChange}>
                  <SelectTrigger data-testid="select-district" className="w-full">
                    <SelectValue placeholder="All Districts" className="truncate" />
                  </SelectTrigger>
                  <SelectContent>
                    {districtsList.map((d: string) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">City</label>
                <Select value={city} onValueChange={setCity} disabled={!district}>
                  <SelectTrigger data-testid="select-city" className="w-full">
                    <SelectValue placeholder={district ? "Select City" : "Select District First"} className="truncate" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c: string) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="text-sm text-muted-foreground">
              {totalItems} provider{totalItems !== 1 ? "s" : ""} found
              {hasFilters && " (filtered)"}
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((provider) => (
                <Link 
                  key={provider.id} 
                  href={`/customer/provider/${provider.id}`}
                  className="block"
                >
                  <Card 
                    className="hover-elevate cursor-pointer h-full"
                    data-testid={`card-provider-${provider.id}`}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold">
                            {provider.shopName || provider.user?.fullName || `${provider.user?.firstName || ""} ${provider.user?.lastName || ""}`.trim() || "Provider"}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{provider.bio || "CCTV Service Provider"}</p>
                        </div>
                        <div className="flex items-center gap-1 text-sm shrink-0">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span>{provider.rating && parseFloat(provider.rating) > 0 ? provider.rating : "New"}</span>
                        </div>
                      </div>
                      
                      {(provider.shopDistrict || provider.shopCity) && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          <span>{[provider.shopCity, provider.shopDistrict].filter(Boolean).join(", ")}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1">
                        {provider.requestTypes?.map((type) => (
                          <span key={type} className="text-xs bg-muted px-2 py-0.5 rounded">
                            {REQUEST_TYPES.find(t => t.value === type)?.label || type}
                          </span>
                        ))}
                        {provider.serviceTypes?.map((type) => (
                          <span key={type} className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">
                            {SERVICE_TYPES.find(t => t.value === type)?.label || type}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <span className={`flex items-center gap-1 ${provider.isAvailable ? "text-green-600" : "text-red-500"}`}>
                          {provider.isAvailable ? "Available" : "Busy"}
                        </span>
                      </div>
                      
                      <Button className="w-full" size="sm" data-testid={`button-contact-${provider.id}`}>
                        <Phone className="w-4 h-4 mr-2" />
                        Contact Provider
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No providers found matching your filters. Try adjusting your search criteria.
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4" data-testid="pagination">
                <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
                  Showing {(page - 1) * ITEMS_PER_PAGE + 1}-{Math.min(page * ITEMS_PER_PAGE, totalItems)} of {totalItems} providers
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    data-testid="button-pagination-prev"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <span className="text-sm px-2" data-testid="text-current-page">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    data-testid="button-pagination-next"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
