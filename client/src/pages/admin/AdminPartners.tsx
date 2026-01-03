import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Search, Users, Loader2, Phone, MapPin, Star, Store, CheckCircle, XCircle } from "lucide-react";
import type { Provider } from "@shared/schema";

export default function AdminPartners() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: partners, isLoading } = useQuery<Provider[]>({
    queryKey: ["/api/admin/partners"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, isVerified }: { id: number; isVerified: boolean }) => {
      return apiRequest("PATCH", `/api/admin/partners/${id}`, { isVerified });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners"] });
      toast({ title: "Partner status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update status", variant: "destructive" });
    },
  });

  const filteredPartners = partners?.filter(partner => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = (
      partner.shopName?.toLowerCase().includes(searchLower) ||
      partner.ownerName?.toLowerCase().includes(searchLower) ||
      partner.shopContact?.toLowerCase().includes(searchLower) ||
      partner.shopCity?.toLowerCase().includes(searchLower)
    );
    
    if (statusFilter === "all") return matchesSearch;
    if (statusFilter === "verified") return matchesSearch && partner.isVerified;
    if (statusFilter === "pending") return matchesSearch && !partner.isVerified;
    return matchesSearch;
  });

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Partner Management</h1>
          <p className="text-muted-foreground">View and manage service providers</p>
        </div>

        <div className="flex gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-search-partners"
              placeholder="Search by shop name, owner, phone, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Partners</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : !filteredPartners?.length ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all" ? "No partners match your filters" : "No partners registered yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredPartners.map((partner) => (
              <Card key={partner.id} data-testid={`card-partner-${partner.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback>
                          {partner.shopName?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "P"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold" data-testid={`text-partner-name-${partner.id}`}>
                            {partner.shopName || "Unnamed Partner"}
                          </h3>
                          {partner.isVerified ? (
                            <Badge variant="default" className="bg-green-600">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Verified
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              <XCircle className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          )}
                          {partner.rating && (
                            <Badge variant="outline">
                              <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                              {Number(partner.rating).toFixed(1)}
                            </Badge>
                          )}
                        </div>
                        {partner.ownerName && (
                          <p className="text-sm text-muted-foreground mt-1">
                            Owner: {partner.ownerName}
                          </p>
                        )}
                        <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                          {partner.shopContact && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-3 h-3" />
                              <span data-testid={`text-partner-phone-${partner.id}`}>{partner.shopContact}</span>
                            </div>
                          )}
                          {(partner.shopCity || partner.shopDistrict) && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3 h-3" />
                              <span data-testid={`text-partner-location-${partner.id}`}>
                                {[partner.shopCity, partner.shopDistrict].filter(Boolean).join(", ")}
                              </span>
                            </div>
                          )}
                          {partner.shopAddress && (
                            <div className="flex items-center gap-2">
                              <Store className="w-3 h-3" />
                              <span className="truncate">{partner.shopAddress}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {partner.isVerified ? (
                        <Button
                          variant="outline"
                          size="sm"
                          data-testid={`button-unverify-${partner.id}`}
                          onClick={() => updateStatusMutation.mutate({ id: partner.id, isVerified: false })}
                          disabled={updateStatusMutation.isPending}
                        >
                          Revoke Verification
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          data-testid={`button-verify-${partner.id}`}
                          onClick={() => updateStatusMutation.mutate({ id: partner.id, isVerified: true })}
                          disabled={updateStatusMutation.isPending}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Verify Partner
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-sm text-muted-foreground">
          Total: {filteredPartners?.length || 0} partner{(filteredPartners?.length || 0) !== 1 ? "s" : ""}
        </div>
      </div>
    </AppShell>
  );
}
