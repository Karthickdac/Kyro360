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
import { Textarea } from "@/components/ui/textarea";
import { Search, Users, Loader2, Plus, Pencil, Phone, MapPin, Star, CheckCircle, XCircle, Power, ChevronLeft, ChevronRight, X, Wallet, IndianRupee, ArrowDownCircle, ArrowUpCircle, LogIn, Copy, ExternalLink, Trash2 } from "lucide-react";
import type { Provider, Wallet as WalletType, WalletTransaction } from "@shared/schema";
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
  const [walletDialogOpen, setWalletDialogOpen] = useState(false);
  const [selectedPartnerForWallet, setSelectedPartnerForWallet] = useState<Provider | null>(null);
  const [rechargeAmount, setRechargeAmount] = useState("");
  const [rechargeReason, setRechargeReason] = useState("");
  const [impersonateDialogOpen, setImpersonateDialogOpen] = useState(false);
  const [impersonateLink, setImpersonateLink] = useState("");
  const [impersonatePartner, setImpersonatePartner] = useState<Provider | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Provider | null>(null);
  const [deleteReason, setDeleteReason] = useState("");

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

  const { data: walletData, isLoading: walletLoading } = useQuery<{
    wallet: WalletType;
    transactions: WalletTransaction[];
    provider: { id: number; shopName: string };
  }>({
    queryKey: ["/api/admin/partners", selectedPartnerForWallet?.id, "wallet"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/partners/${selectedPartnerForWallet!.id}/wallet`);
      if (!res.ok) throw new Error("Failed to fetch wallet");
      return res.json();
    },
    enabled: !!selectedPartnerForWallet && walletDialogOpen,
  });

  const addBalanceMutation = useMutation({
    mutationFn: async ({ partnerId, amount, reason }: { partnerId: number; amount: number; reason: string }) => {
      return apiRequest("POST", `/api/admin/partners/${partnerId}/add-balance`, { amount, reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners", selectedPartnerForWallet?.id, "wallet"] });
      toast({ title: "Balance added successfully" });
      setRechargeAmount("");
      setRechargeReason("");
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add balance", description: error.message, variant: "destructive" });
    },
  });

  const impersonateMutation = useMutation({
    mutationFn: async ({ userId, partner }: { userId: string; partner: Provider }) => {
      const res = await apiRequest("POST", "/api/admin/impersonate", { userId });
      const data = await res.json();
      return { ...data, partner };
    },
    onSuccess: (data: { token: string; partner: Provider }) => {
      const baseUrl = window.location.origin;
      const link = `${baseUrl}/api/auth/impersonate-login/${data.token}`;
      setImpersonateLink(link);
      setImpersonatePartner(data.partner);
      setImpersonateDialogOpen(true);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to generate login link", description: error.message, variant: "destructive" });
    },
  });

  const deletePartnerMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      await apiRequest("DELETE", `/api/admin/partners/${id}`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners"] });
      toast({ title: "Partner deleted successfully" });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      setDeleteReason("");
    },
    onError: (error: Error) => {
      toast({ variant: "destructive", title: "Failed to delete partner", description: error?.message || "Please try again" });
    },
  });

  const openDeleteDialog = (partner: Provider) => {
    setDeleteTarget(partner);
    setDeleteReason("");
    setDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget || !deleteReason.trim()) return;
    deletePartnerMutation.mutate({ id: deleteTarget.id, reason: deleteReason.trim() });
  };

  const copyImpersonateLink = () => {
    navigator.clipboard.writeText(impersonateLink);
    toast({ title: "Link copied!", description: "Open this link in an incognito window" });
  };

  const openWalletDialog = (partner: Provider) => {
    setSelectedPartnerForWallet(partner);
    setRechargeAmount("");
    setRechargeReason("");
    setWalletDialogOpen(true);
  };

  const closeWalletDialog = () => {
    setWalletDialogOpen(false);
    setSelectedPartnerForWallet(null);
    setRechargeAmount("");
    setRechargeReason("");
  };

  const handleAddBalance = () => {
    const amount = parseFloat(rechargeAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "Please enter a valid amount", variant: "destructive" });
      return;
    }
    if (!rechargeReason.trim()) {
      toast({ title: "Please enter a reason", variant: "destructive" });
      return;
    }
    if (selectedPartnerForWallet) {
      addBalanceMutation.mutate({ partnerId: selectedPartnerForWallet.id, amount, reason: rechargeReason.trim() });
    }
  };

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
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => partner.userId && impersonateMutation.mutate({ userId: partner.userId, partner })}
                            disabled={impersonateMutation.isPending || !partner.userId}
                            title="Login as partner"
                            data-testid={`button-login-as-partner-${partner.id}`}
                          >
                            <LogIn className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openWalletDialog(partner)}
                            title="Manage Wallet"
                            data-testid={`button-wallet-${partner.id}`}
                          >
                            <Wallet className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(partner)}
                            data-testid={`button-edit-partner-${partner.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(partner)}
                            data-testid={`button-delete-partner-${partner.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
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
                  <Label>District</Label>
                  <Select
                    value={form.shopDistrict}
                    onValueChange={(value) => setForm({ 
                      ...form, 
                      shopDistrict: value,
                      shopCity: "" 
                    })}
                  >
                    <SelectTrigger data-testid="select-partner-district">
                      <SelectValue placeholder="Select district" />
                    </SelectTrigger>
                    <SelectContent>
                      {districtsList.map((district) => (
                        <SelectItem key={district} value={district}>
                          {district}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>City</Label>
                  <Select
                    value={form.shopCity}
                    onValueChange={(value) => setForm({ ...form, shopCity: value })}
                    disabled={!form.shopDistrict}
                  >
                    <SelectTrigger data-testid="select-partner-city">
                      <SelectValue placeholder={form.shopDistrict ? "Select city" : "Select district first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {getCitiesForDistrict(form.shopDistrict).map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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

      <Dialog open={walletDialogOpen} onOpenChange={setWalletDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              Wallet - {selectedPartnerForWallet?.shopName}
            </DialogTitle>
          </DialogHeader>

          {walletLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : walletData ? (
            <div className="flex-1 overflow-y-auto space-y-4">
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <p className="text-sm text-muted-foreground">Available Balance</p>
                      <p className="text-xl font-bold text-green-600 dark:text-green-400" data-testid="text-wallet-balance">
                        ₹{parseFloat(walletData.wallet.balance || "0").toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Earnings</p>
                      <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                        ₹{parseFloat(walletData.wallet.totalEarnings || "0").toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Withdrawn</p>
                      <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                        ₹{parseFloat(walletData.wallet.totalWithdrawn || "0").toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <IndianRupee className="w-4 h-4" />
                    Manual Recharge
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="rechargeAmount">Amount</Label>
                      <Input
                        id="rechargeAmount"
                        type="number"
                        min="1"
                        placeholder="Enter amount"
                        value={rechargeAmount}
                        onChange={(e) => setRechargeAmount(e.target.value)}
                        data-testid="input-recharge-amount"
                      />
                    </div>
                    <div>
                      <Label htmlFor="rechargeReason">Reason</Label>
                      <Textarea
                        id="rechargeReason"
                        placeholder="e.g., Refund, Bonus, Adjustment"
                        value={rechargeReason}
                        onChange={(e) => setRechargeReason(e.target.value)}
                        rows={1}
                        data-testid="input-recharge-reason"
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleAddBalance}
                    disabled={addBalanceMutation.isPending || !rechargeAmount || !rechargeReason}
                    className="w-full sm:w-auto"
                    data-testid="button-add-balance"
                  >
                    {addBalanceMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <IndianRupee className="w-4 h-4 mr-2" />
                    )}
                    Add Balance
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-3">
                  <h4 className="font-medium">Recent Transactions</h4>
                  {walletData.transactions.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No transactions yet</p>
                  ) : (
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {walletData.transactions.slice(0, 20).map((tx) => (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between p-2 border rounded-lg text-sm"
                          data-testid={`transaction-${tx.id}`}
                        >
                          <div className="flex items-center gap-2">
                            {tx.type === "credit" ? (
                              <ArrowDownCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <ArrowUpCircle className="w-4 h-4 text-red-500" />
                            )}
                            <div>
                              <p className="font-medium">{tx.description}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(tx.createdAt!).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <span className={tx.type === "credit" ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                            {tx.type === "credit" ? "+" : "-"}₹{parseFloat(tx.amount).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <p className="text-center py-8 text-muted-foreground">Failed to load wallet data</p>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeWalletDialog} data-testid="button-close-wallet">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={impersonateDialogOpen} onOpenChange={setImpersonateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Login as {impersonatePartner?.shopName || "Partner"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Copy this link and open it in an <strong>incognito/private window</strong> to login as this partner without affecting your admin session.
            </p>
            <div className="flex items-center gap-2">
              <Input 
                value={impersonateLink} 
                readOnly 
                className="text-xs"
                data-testid="input-impersonate-link"
              />
              <Button size="icon" variant="outline" onClick={copyImpersonateLink} data-testid="button-copy-link">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              This link expires in 5 minutes and can only be used once.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setImpersonateDialogOpen(false)}>
              Close
            </Button>
            <Button onClick={() => window.open(impersonateLink, '_blank')} data-testid="button-open-link">
              <ExternalLink className="h-4 w-4 mr-2" />
              Open in New Tab
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Partner</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete <span className="font-semibold">{deleteTarget?.shopName || `Partner #${deleteTarget?.id}`}</span>? This action cannot be undone. All associated data will be removed.
          </p>
          <div className="space-y-2">
            <Label htmlFor="delete-reason">Reason for deletion *</Label>
            <Textarea
              id="delete-reason"
              placeholder="Enter the reason for deleting this partner..."
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              data-testid="input-delete-partner-reason"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              data-testid="button-cancel-delete-partner"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={!deleteReason.trim() || deletePartnerMutation.isPending}
              data-testid="button-confirm-delete-partner"
            >
              {deletePartnerMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete Partner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
