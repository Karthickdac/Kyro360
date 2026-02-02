import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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
import { Search, Users, Loader2, Plus, Pencil, Phone, Mail, MapPin, ChevronLeft, ChevronRight, X, Trash2, UserPlus, LogIn, Copy, ExternalLink } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { User } from "@shared/schema";
import { districtsList, getCitiesForDistrict } from "@/lib/tamilnadu-locations";

type PaginatedResponse = {
  data: User[];
  total: number;
};

const ITEMS_PER_PAGE = 20;

type CustomerForm = {
  fullName: string;
  phoneNumber: string;
  email: string;
  city: string;
  district: string;
  address: string;
};

const emptyForm: CustomerForm = {
  fullName: "",
  phoneNumber: "",
  email: "",
  city: "",
  district: "",
  address: "",
};

export default function AdminCustomers() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<User | null>(null);
  const [form, setForm] = useState<CustomerForm>(emptyForm);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  const [impersonateDialogOpen, setImpersonateDialogOpen] = useState(false);
  const [impersonateLink, setImpersonateLink] = useState("");

  const cities = district ? getCitiesForDistrict(district) : [];

  useEffect(() => {
    setPage(1);
  }, [searchTerm, district, city]);

  useEffect(() => {
    setCity("");
  }, [district]);

  const { data: response, isLoading } = useQuery<PaginatedResponse>({
    queryKey: ["/api/admin/customers", searchTerm, district, city, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (district) params.append("district", district);
      if (city) params.append("city", city);
      params.append("page", page.toString());
      params.append("limit", ITEMS_PER_PAGE.toString());
      const res = await fetch(`/api/admin/customers?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch customers");
      return res.json();
    },
  });

  const customers = response?.data || [];
  const total = response?.total || 0;
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  const createMutation = useMutation({
    mutationFn: async (data: CustomerForm) => {
      return apiRequest("POST", "/api/admin/customers", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/customers"] });
      toast({ title: "Customer added successfully" });
      closeDialog();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add customer", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: CustomerForm }) => {
      return apiRequest("PATCH", `/api/admin/customers/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/customers"] });
      toast({ title: "Customer updated successfully" });
      closeDialog();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update customer", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/customers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/customers"] });
      toast({ title: "Customer deleted successfully" });
      setDeleteDialogOpen(false);
      setSelectedCustomer(null);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete customer", description: error.message, variant: "destructive" });
    },
  });

  const upgradeMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/admin/customers/${id}/upgrade-to-partner`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/customers"] });
      toast({ title: "Customer upgraded to partner successfully" });
      setUpgradeDialogOpen(false);
      setSelectedCustomer(null);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to upgrade customer", description: error.message, variant: "destructive" });
    },
  });

  const impersonateMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("POST", "/api/admin/impersonate", { userId });
      return res.json();
    },
    onSuccess: (data: { token: string; user: User }) => {
      const baseUrl = window.location.origin;
      const link = `${baseUrl}/api/auth/impersonate-login/${data.token}`;
      setImpersonateLink(link);
      setSelectedCustomer(data.user);
      setImpersonateDialogOpen(true);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to generate login link", description: error.message, variant: "destructive" });
    },
  });

  const copyImpersonateLink = () => {
    navigator.clipboard.writeText(impersonateLink);
    toast({ title: "Link copied!", description: "Open this link in an incognito window" });
  };

  const handleSearch = () => {
    setSearchTerm(searchInput);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchTerm("");
    setDistrict("");
    setCity("");
    setPage(1);
  };

  const hasActiveFilters = searchTerm || district || city;

  const openAddDialog = () => {
    setEditingCustomer(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (customer: User) => {
    setEditingCustomer(customer);
    setForm({
      fullName: customer.fullName || "",
      phoneNumber: customer.phoneNumber || "",
      email: customer.email || "",
      city: customer.city || "",
      district: customer.district || "",
      address: customer.address || "",
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingCustomer(null);
    setForm(emptyForm);
  };

  const handleSubmit = () => {
    if (!form.fullName.trim() || !form.phoneNumber.trim()) {
      toast({ title: "Name and phone are required", variant: "destructive" });
      return;
    }
    if (editingCustomer) {
      updateMutation.mutate({ id: Number(editingCustomer.id), data: form });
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
            <h1 className="text-xl md:text-2xl font-bold" data-testid="text-page-title">Customer Management</h1>
            <p className="text-muted-foreground text-sm">Manage all registered customers</p>
          </div>
          <Button onClick={openAddDialog} data-testid="button-add-customer" className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Add Customer
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px] max-w-sm">
            <Label className="text-xs text-muted-foreground mb-1 block">Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                data-testid="input-search-customers"
                placeholder="Name, phone, email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-10"
              />
            </div>
          </div>
          <div className="min-w-[150px]">
            <Label className="text-xs text-muted-foreground mb-1 block">District</Label>
            <Select value={district || "_all_"} onValueChange={(v) => setDistrict(v === "_all_" ? "" : v)}>
              <SelectTrigger data-testid="select-district">
                <SelectValue placeholder="All Districts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_all_">All Districts</SelectItem>
                {districtsList.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-[150px]">
            <Label className="text-xs text-muted-foreground mb-1 block">City</Label>
            <Select value={city || "_all_"} onValueChange={(v) => setCity(v === "_all_" ? "" : v)} disabled={!district}>
              <SelectTrigger data-testid="select-city">
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_all_">All Cities</SelectItem>
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSearch} data-testid="button-search">
            <Search className="w-4 h-4 mr-2" />
            Search
          </Button>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearFilters} data-testid="button-clear-filters">
              <X className="w-4 h-4 mr-2" />
              Clear
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between">
          <Badge variant="secondary">{total} customers</Badge>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                data-testid="button-next-page"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : !customers?.length ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {hasActiveFilters ? "No customers match your filters" : "No customers registered yet"}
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
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="w-[140px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id} data-testid={`row-customer-${customer.id}`}>
                      <TableCell className="font-medium" data-testid={`text-customer-name-${customer.id}`}>
                        {customer.fullName || "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-muted-foreground" />
                          <span data-testid={`text-customer-phone-${customer.id}`}>{customer.phoneNumber || "—"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {customer.email ? (
                          <div className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-muted-foreground" />
                            <span className="truncate max-w-[150px]" data-testid={`text-customer-email-${customer.id}`}>{customer.email}</span>
                          </div>
                        ) : "—"}
                      </TableCell>
                      <TableCell>
                        {(customer.city || customer.district) ? (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-muted-foreground" />
                            <span data-testid={`text-customer-location-${customer.id}`}>
                              {[customer.city, customer.district].filter(Boolean).join(", ")}
                            </span>
                          </div>
                        ) : "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => impersonateMutation.mutate(customer.id)}
                            disabled={impersonateMutation.isPending}
                            title="Login as customer"
                            data-testid={`button-login-as-customer-${customer.id}`}
                          >
                            <LogIn className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(customer)}
                            title="Edit customer"
                            data-testid={`button-edit-customer-${customer.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setUpgradeDialogOpen(true);
                            }}
                            title="Upgrade to partner"
                            data-testid={`button-upgrade-customer-${customer.id}`}
                          >
                            <UserPlus className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setDeleteDialogOpen(true);
                            }}
                            title="Delete customer"
                            data-testid={`button-delete-customer-${customer.id}`}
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
            </CardContent>
          </Card>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                data-testid="button-prev-page-bottom"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground px-4">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                data-testid="button-next-page-bottom"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{editingCustomer ? "Edit Customer" : "Add Customer"}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto pr-2">
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  data-testid="input-customer-name"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phoneNumber">Phone Number *</Label>
                <Input
                  id="phoneNumber"
                  data-testid="input-customer-phone"
                  value={form.phoneNumber}
                  onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                  placeholder="Enter phone number"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  data-testid="input-customer-email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Enter email address"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>District</Label>
                  <Select
                    value={form.district}
                    onValueChange={(value) => setForm({ 
                      ...form, 
                      district: value,
                      city: "" 
                    })}
                  >
                    <SelectTrigger data-testid="select-form-district">
                      <SelectValue placeholder="Select district" />
                    </SelectTrigger>
                    <SelectContent>
                      {districtsList.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>City</Label>
                  <Select
                    value={form.city}
                    onValueChange={(value) => setForm({ ...form, city: value })}
                    disabled={!form.district}
                  >
                    <SelectTrigger data-testid="select-form-city">
                      <SelectValue placeholder={form.district ? "Select city" : "Select district first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {getCitiesForDistrict(form.district).map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  data-testid="input-customer-address"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Enter full address"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isPending} data-testid="button-save-customer">
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {editingCustomer ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedCustomer?.fullName || "this customer"}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedCustomer && deleteMutation.mutate(selectedCustomer.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Upgrade to Partner</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to upgrade {selectedCustomer?.fullName || "this customer"} to a partner? They will be able to access the partner dashboard and receive service requests.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-upgrade">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedCustomer && upgradeMutation.mutate(selectedCustomer.id)}
              disabled={upgradeMutation.isPending}
              data-testid="button-confirm-upgrade"
            >
              {upgradeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Upgrade
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={impersonateDialogOpen} onOpenChange={setImpersonateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Login as {selectedCustomer?.fullName || "Customer"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Copy this link and open it in an <strong>incognito/private window</strong> to login as this customer without affecting your admin session.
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
    </AppShell>
  );
}
