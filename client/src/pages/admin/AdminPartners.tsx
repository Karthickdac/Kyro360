import { useState } from "react";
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
import { Search, Users, Loader2, Plus, Pencil, Phone, MapPin, Star, CheckCircle, XCircle, Power } from "lucide-react";
import type { Provider } from "@shared/schema";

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
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Provider | null>(null);
  const [form, setForm] = useState<PartnerForm>(emptyForm);

  const { data: partners, isLoading } = useQuery<Provider[]>({
    queryKey: ["/api/admin/partners"],
  });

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
    if (statusFilter === "active") return matchesSearch && partner.isAvailable !== false;
    if (statusFilter === "inactive") return matchesSearch && partner.isAvailable === false;
    return matchesSearch;
  });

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
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Partner Management</h1>
            <p className="text-muted-foreground text-sm">Manage service providers</p>
          </div>
          <Button onClick={openAddDialog} data-testid="button-add-partner">
            <Plus className="w-4 h-4 mr-2" />
            Add Partner
          </Button>
        </div>

        <div className="flex gap-4 items-center flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-search-partners"
              placeholder="Search partners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="secondary">{filteredPartners?.length || 0} partners</Badge>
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
                  {filteredPartners.map((partner) => (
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
