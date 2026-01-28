import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Search, Users, Loader2, Plus, Pencil, Phone, MapPin, Star, CheckCircle, XCircle, Power, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Provider } from "@shared/schema";
import { districtsList, getCitiesForDistrict } from "@/lib/tamilnadu-locations";

type PaginatedResponse = {
  data: Provider[];
  total: number;
};

const ITEMS_PER_PAGE = 20;

type PartnerForm = {
  shopName: string;
  ownerName: string;
  shopContact: string;
  shopCity: string;
  shopDistrict: string;
  shopAddress: string;
  isVerified: boolean;
};

const emptyForm: PartnerForm = {
  shopName: "",
  ownerName: "",
  shopContact: "",
  shopCity: "",
  shopDistrict: "",
  shopAddress: "",
  isVerified: false,
};

export default function AdminPartners() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Provider | null>(null);
  const [form, setForm] = useState<PartnerForm>(emptyForm);

  const cities = district ? getCitiesForDistrict(district) : [];

  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, district, city]);

  useEffect(() => {
    setCity("");
  }, [district]);

  const { data: response, isLoading } = useQuery<PaginatedResponse>({
    queryKey: ["/api/admin/partners", searchTerm, statusFilter, district, city, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (district) params.append("district", district);
      if (city) params.append("city", city);
      params.append("page", page.toString());
      params.append("limit", ITEMS_PER_PAGE.toString());
      const res = await fetch(`/api/admin/partners?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch partners");
      return res.json();
    },
  });

  const partners = response?.data || [];
  const totalItems = response?.total || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const handleSearch = () => {
    setSearchTerm(searchInput);
  };

  const createMutation = useMutation({
    mutationFn: async (data: PartnerForm) => {
      return apiRequest("POST", "/api/admin/partners", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners"] });
      toast({ title: "Partner added successfully" });
      closeDialog();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add partner", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<PartnerForm> }) => {
      return apiRequest("PATCH", `/api/admin/partners/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners"] });
      toast({ title: "Partner updated successfully" });
      closeDialog();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update partner", description: error.message, variant: "destructive" });
    },
  });

  const toggleVerifyMutation = useMutation({
    mutationFn: async ({ id, isVerified }: { id: number; isVerified: boolean }) => {
      return apiRequest("PATCH", `/api/admin/partners/${id}`, { isVerified });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners"] });
      toast({ title: "Partner verification updated" });
    },
    onError: () => {
      toast({ title: "Failed to update verification", variant: "destructive" });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isAvailable }: { id: number; isAvailable: boolean }) => {
      return apiRequest("PATCH", `/api/admin/partners/${id}`, { isAvailable });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners"] });
      toast({ title: "Partner status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update status", variant: "destructive" });
    },
  });

  const hasFilters = searchTerm || statusFilter !== "all" || district || city;

  const clearFilters = () => {
    setSearchTerm("");
    setSearchInput("");
    setStatusFilter("all");
    setDistrict("");
    setCity("");
    setPage(1);
  };

  const openAddDialog = () => {
    setEditingPartner(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (partner: Provider) => {
    setEditingPartner(partner);
    setForm({
      shopName: partner.shopName || "",
      ownerName: partner.ownerName || "",
      shopContact: partner.shopContact || "",
      shopCity: partner.shopCity || "",
      shopDistrict: partner.shopDistrict || "",
      shopAddress: partner.shopAddress || "",
      isVerified: partner.isVerified || false,
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingPartner(null);
    setForm(emptyForm);
  };

  const handleSubmit = () => {
    if (!form.shopName.trim() || !form.shopContact.trim()) {
      toast({ title: "Shop name and contact are required", variant: "destructive" });
      return;
    }
    if (editingPartner) {
      updateMutation.mutate({ id: Number(editingPartner.id), data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold" data-testid="text-page-title">Partner Management</h1>
            <p className="text-muted-foreground text-sm">Manage service providers</p>
          </div>
          <Button onClick={openAddDialog} data-testid="button-add-partner" className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Add Partner
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                data-testid="input-search-partners"
                placeholder="Name, mobile..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-10"
              />
            </div>
            <Button variant="outline" onClick={handleSearch} data-testid="button-search">
              Search
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Select value={district || "_all_"} onValueChange={(v) => setDistrict(v === "_all_" ? "" : v)}>
              <SelectTrigger className="w-full sm:w-[150px]" data-testid="select-district-filter">
                <SelectValue placeholder="District" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_all_">All Districts</SelectItem>
                {districtsList.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={city || "_all_"} onValueChange={(v) => setCity(v === "_all_" ? "" : v)} disabled={!district}>
              <SelectTrigger className="w-full sm:w-[150px]" data-testid="select-city-filter">
                <SelectValue placeholder="City" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_all_">All Cities</SelectItem>
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[130px]" data-testid="select-status-filter">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                <X className="w-4 h-4 mr-1" />
                Clear
              </Button>
            )}
            <Badge variant="secondary" data-testid="text-partner-count">{totalItems} partners</Badge>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : !partners?.length ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {hasFilters ? "No partners match your filters" : "No partners registered yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shop Name</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Active</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {partners.map((partner) => (
                    <TableRow key={partner.id} data-testid={`row-partner-${partner.id}`}>
                      <TableCell className="font-medium" data-testid={`text-partner-name-${partner.id}`}>
                        {partner.shopName || "—"}
                      </TableCell>
                      <TableCell>{partner.ownerName || "—"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-muted-foreground" />
                          <span data-testid={`text-partner-phone-${partner.id}`}>{partner.shopContact || "—"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {(partner.shopCity || partner.shopDistrict) ? (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-muted-foreground" />
                            <span data-testid={`text-partner-location-${partner.id}`}>
                              {[partner.shopCity, partner.shopDistrict].filter(Boolean).join(", ")}
                            </span>
                          </div>
                        ) : "—"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-1"
                          onClick={() => toggleActiveMutation.mutate({ id: partner.id, isAvailable: !(partner.isAvailable !== false) })}
                          disabled={toggleActiveMutation.isPending}
                          data-testid={`button-toggle-active-${partner.id}`}
                        >
                          {partner.isAvailable !== false ? (
                            <Badge variant="default" className="bg-green-600">
                              <Power className="w-3 h-3 mr-1" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="destructive">
                              <Power className="w-3 h-3 mr-1" />
                              Inactive
                            </Badge>
                          )}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-1"
                          onClick={() => toggleVerifyMutation.mutate({ id: partner.id, isVerified: !partner.isVerified })}
                          disabled={toggleVerifyMutation.isPending}
                          data-testid={`button-toggle-verify-${partner.id}`}
                        >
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
                        </Button>
                      </TableCell>
                      <TableCell>
                        {partner.rating ? (
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span>{Number(partner.rating).toFixed(1)}</span>
                          </div>
                        ) : "—"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(partner)}
                          data-testid={`button-edit-partner-${partner.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t" data-testid="pagination">
                  <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
                    Showing {(page - 1) * ITEMS_PER_PAGE + 1}-{Math.min(page * ITEMS_PER_PAGE, totalItems)} of {totalItems} partners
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
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{editingPartner ? "Edit Partner" : "Add Partner"}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto pr-2">
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="shopName">Shop Name *</Label>
                <Input
                  id="shopName"
                  data-testid="input-partner-shop-name"
                  value={form.shopName}
                  onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                  placeholder="Enter shop name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ownerName">Owner Name</Label>
                <Input
                  id="ownerName"
                  data-testid="input-partner-owner-name"
                  value={form.ownerName}
                  onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                  placeholder="Enter owner name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="shopContact">Phone *</Label>
                <Input
                  id="shopContact"
                  data-testid="input-partner-phone"
                  value={form.shopContact}
                  onChange={(e) => setForm({ ...form, shopContact: e.target.value })}
                  placeholder="Enter phone number"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="shopCity">City</Label>
                  <Input
                    id="shopCity"
                    data-testid="input-partner-city"
                    value={form.shopCity}
                    onChange={(e) => setForm({ ...form, shopCity: e.target.value })}
                    placeholder="City"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="shopDistrict">District</Label>
                  <Input
                    id="shopDistrict"
                    data-testid="input-partner-district"
                    value={form.shopDistrict}
                    onChange={(e) => setForm({ ...form, shopDistrict: e.target.value })}
                    placeholder="District"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="shopAddress">Address</Label>
                <Input
                  id="shopAddress"
                  data-testid="input-partner-address"
                  value={form.shopAddress}
                  onChange={(e) => setForm({ ...form, shopAddress: e.target.value })}
                  placeholder="Enter full address"
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isVerified"
                  checked={form.isVerified}
                  onCheckedChange={(checked) => setForm({ ...form, isVerified: checked === true })}
                  data-testid="checkbox-verified"
                />
                <Label htmlFor="isVerified" className="cursor-pointer">Verified Partner</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isPending} data-testid="button-save-partner">
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {editingPartner ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
