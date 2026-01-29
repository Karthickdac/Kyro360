import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  HardDrive, 
  Search, 
  Plus, 
  Loader2, 
  RefreshCw,
  Edit,
  Trash2,
  Calendar,
  User,
  Building2,
  FileText
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AppShell } from "@/components/AppShell";
import type { Nvr, Provider, User as UserType } from "@shared/schema";

type NvrWithDetails = Nvr & { 
  customerName: string; 
  customerPhone: string; 
  providerName: string;
};

export default function AdminNvrs() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedNvr, setSelectedNvr] = useState<NvrWithDetails | null>(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [formData, setFormData] = useState({
    serialNumber: "",
    brand: "",
    nvrName: "",
    customerId: "",
    providerId: "",
    installedAt: "",
    notes: "",
  });

  const { data: nvrs = [], isLoading, refetch } = useQuery<NvrWithDetails[]>({
    queryKey: ["/api/admin/nvrs"],
  });

  const { data: providersResponse } = useQuery<{ data: Provider[]; total: number }>({
    queryKey: ["/api/providers"],
  });
  const providers = providersResponse?.data || [];

  const { data: customersResponse } = useQuery<{ data: UserType[]; total: number }>({
    queryKey: ["/api/admin/customers"],
  });
  const customers = customersResponse?.data || [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/admin/nvrs", {
        serialNumber: data.serialNumber,
        brand: data.brand,
        model: data.nvrName,
        customerId: data.customerId,
        providerId: Number(data.providerId),
        installedAt: data.installedAt,
        notes: data.notes,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/nvrs"] });
      setShowAddDialog(false);
      resetForm();
      toast({ description: "NVR added successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to add NVR" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const res = await apiRequest("PATCH", `/api/admin/nvrs/${id}`, {
        serialNumber: data.serialNumber,
        brand: data.brand,
        model: data.nvrName,
        customerId: data.customerId,
        providerId: Number(data.providerId),
        installedAt: data.installedAt,
        notes: data.notes,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/nvrs"] });
      setShowEditDialog(false);
      resetForm();
      toast({ description: "NVR updated successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to update NVR" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/nvrs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/nvrs"] });
      setShowDeleteDialog(false);
      toast({ description: "NVR deleted successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to delete NVR" });
    },
  });

  const resetForm = () => {
    setFormData({
      serialNumber: "",
      brand: "",
      nvrName: "",
      customerId: "",
      providerId: "",
      installedAt: "",
      notes: "",
    });
    setCustomerSearch("");
    setSelectedNvr(null);
  };

  const filteredCustomers = customers.filter((customer) => {
    if (!customerSearch) return true;
    const search = customerSearch.toLowerCase();
    return (
      customer.phoneNumber?.includes(customerSearch) ||
      customer.firstName?.toLowerCase().includes(search) ||
      customer.lastName?.toLowerCase().includes(search)
    );
  });

  const handleEdit = (nvr: NvrWithDetails) => {
    setSelectedNvr(nvr);
    setFormData({
      serialNumber: nvr.serialNumber,
      brand: nvr.brand,
      nvrName: nvr.model || "",
      customerId: nvr.customerId,
      providerId: String(nvr.providerId),
      installedAt: nvr.installedAt ? format(new Date(nvr.installedAt), "yyyy-MM-dd") : "",
      notes: nvr.notes || "",
    });
    setCustomerSearch(nvr.customerPhone || "");
    setShowEditDialog(true);
  };

  const handleDelete = (nvr: NvrWithDetails) => {
    setSelectedNvr(nvr);
    setShowDeleteDialog(true);
  };

  const filteredNvrs = nvrs.filter((nvr) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      nvr.serialNumber.toLowerCase().includes(searchLower) ||
      nvr.brand.toLowerCase().includes(searchLower) ||
      nvr.model?.toLowerCase().includes(searchLower) ||
      nvr.customerName.toLowerCase().includes(searchLower) ||
      nvr.customerPhone.includes(searchQuery) ||
      nvr.providerName.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="container mx-auto py-4 md:py-6 px-4">
      <div className="mb-4 md:mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
            <HardDrive className="h-5 w-5 md:h-6 md:w-6" />
            NVR Management
          </h1>
          <p className="text-muted-foreground text-sm md:text-base mt-1">Manage NVR registrations</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-nvrs" className="flex-1 sm:flex-none">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-nvr" className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 mr-2" />
            Add NVR
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by serial number, brand, customer, provider..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-nvrs"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Registered NVRs ({filteredNvrs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredNvrs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <HardDrive className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No NVRs found</p>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Serial Number</TableHead>
                      <TableHead>Brand / Model</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Installed</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredNvrs.map((nvr) => (
                      <TableRow key={nvr.id} data-testid={`row-nvr-${nvr.id}`}>
                        <TableCell className="font-mono font-medium">{nvr.serialNumber}</TableCell>
                        <TableCell>
                          <div>{nvr.brand}</div>
                          {nvr.model && <div className="text-sm text-muted-foreground">{nvr.model}</div>}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <div>{nvr.customerName}</div>
                              <div className="text-sm text-muted-foreground">{nvr.customerPhone}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            <div>{nvr.providerName}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {nvr.installedAt ? (
                            <div className="flex items-center gap-1 text-sm">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(nvr.installedAt), "dd MMM yyyy")}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">Not set</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleEdit(nvr)}
                              data-testid={`button-edit-nvr-${nvr.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(nvr)}
                              data-testid={`button-delete-nvr-${nvr.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="md:hidden space-y-3">
                {filteredNvrs.map((nvr) => (
                  <Card key={nvr.id} className="hover-elevate" data-testid={`card-nvr-${nvr.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div>
                          <p className="font-mono font-medium text-sm">{nvr.serialNumber}</p>
                          <p className="text-xs text-muted-foreground">{nvr.brand}{nvr.model ? ` / ${nvr.model}` : ""}</p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(nvr)}
                            data-testid={`button-edit-nvr-mobile-${nvr.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(nvr)}
                            data-testid={`button-delete-nvr-mobile-${nvr.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground shrink-0" />
                          <div>
                            <span className="font-medium">{nvr.customerName}</span>
                            <span className="text-muted-foreground ml-2">{nvr.customerPhone}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span>{nvr.providerName}</span>
                        </div>
                        {nvr.installedAt && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-muted-foreground">{format(new Date(nvr.installedAt), "dd MMM yyyy")}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New NVR</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="serialNumber">Serial Number *</Label>
              <Input
                id="serialNumber"
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                placeholder="Enter NVR serial number"
                data-testid="input-nvr-serial"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brand">Brand *</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="e.g., Hikvision"
                  data-testid="input-nvr-brand"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nvrName">NVR Name</Label>
                <Input
                  id="nvrName"
                  value={formData.nvrName}
                  onChange={(e) => setFormData({ ...formData, nvrName: e.target.value })}
                  placeholder="e.g., Office Main NVR"
                  data-testid="input-nvr-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerId">Customer * (search by mobile)</Label>
              <Input
                placeholder="Type mobile number to search..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                className="mb-2"
                data-testid="input-customer-search"
              />
              <Select value={formData.customerId} onValueChange={(val) => setFormData({ ...formData, customerId: val })}>
                <SelectTrigger data-testid="select-nvr-customer">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {filteredCustomers.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">No customers found</div>
                  ) : (
                    filteredCustomers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.fullName || customer.firstName || customer.username || "Unknown"} - {customer.phoneNumber}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="providerId">Provider *</Label>
              <Select value={formData.providerId} onValueChange={(val) => setFormData({ ...formData, providerId: val })}>
                <SelectTrigger data-testid="select-nvr-provider">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((provider) => (
                    <SelectItem key={provider.id} value={String(provider.id)}>
                      {provider.shopName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="installedAt">Installation Date</Label>
              <Input
                id="installedAt"
                type="date"
                value={formData.installedAt}
                onChange={(e) => setFormData({ ...formData, installedAt: e.target.value })}
                data-testid="input-nvr-installed"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes..."
                data-testid="input-nvr-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }}>
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={createMutation.isPending || !formData.serialNumber || !formData.brand || !formData.customerId || !formData.providerId}
              data-testid="button-save-nvr"
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add NVR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit NVR</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-serialNumber">Serial Number *</Label>
              <Input
                id="edit-serialNumber"
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                data-testid="input-edit-nvr-serial"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-brand">Brand *</Label>
                <Input
                  id="edit-brand"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  data-testid="input-edit-nvr-brand"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-nvrName">NVR Name</Label>
                <Input
                  id="edit-nvrName"
                  value={formData.nvrName}
                  onChange={(e) => setFormData({ ...formData, nvrName: e.target.value })}
                  data-testid="input-edit-nvr-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-customerId">Customer * (search by mobile)</Label>
              <Input
                placeholder="Type mobile number to search..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                className="mb-2"
                data-testid="input-edit-customer-search"
              />
              <Select value={formData.customerId} onValueChange={(val) => setFormData({ ...formData, customerId: val })}>
                <SelectTrigger data-testid="select-edit-nvr-customer">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {filteredCustomers.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">No customers found</div>
                  ) : (
                    filteredCustomers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.fullName || customer.firstName || customer.username || "Unknown"} - {customer.phoneNumber}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-providerId">Provider *</Label>
              <Select value={formData.providerId} onValueChange={(val) => setFormData({ ...formData, providerId: val })}>
                <SelectTrigger data-testid="select-edit-nvr-provider">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((provider) => (
                    <SelectItem key={provider.id} value={String(provider.id)}>
                      {provider.shopName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-installedAt">Installation Date</Label>
              <Input
                id="edit-installedAt"
                type="date"
                value={formData.installedAt}
                onChange={(e) => setFormData({ ...formData, installedAt: e.target.value })}
                data-testid="input-edit-nvr-installed"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                data-testid="input-edit-nvr-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowEditDialog(false); resetForm(); }}>
              Cancel
            </Button>
            <Button
              onClick={() => selectedNvr && updateMutation.mutate({ id: selectedNvr.id, data: formData })}
              disabled={updateMutation.isPending || !formData.serialNumber || !formData.brand || !formData.customerId || !formData.providerId}
              data-testid="button-update-nvr"
            >
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Update NVR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete NVR</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete NVR with serial number "{selectedNvr?.serialNumber}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedNvr && deleteMutation.mutate(selectedNvr.id)}
              className="bg-destructive text-destructive-foreground hover-elevate"
              data-testid="button-confirm-delete-nvr"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
    </AppShell>
  );
}