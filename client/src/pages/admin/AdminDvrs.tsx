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
import type { Dvr, Provider, User as UserType } from "@shared/schema";

type DvrWithDetails = Dvr & { 
  customerName: string; 
  customerPhone: string; 
  providerName: string;
};

export default function AdminDvrs() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedDvr, setSelectedDvr] = useState<DvrWithDetails | null>(null);
  const [formData, setFormData] = useState({
    serialNumber: "",
    brand: "",
    model: "",
    customerId: "",
    providerId: "",
    installedAt: "",
    notes: "",
  });

  const { data: dvrs = [], isLoading, refetch } = useQuery<DvrWithDetails[]>({
    queryKey: ["/api/admin/dvrs"],
  });

  const { data: providers = [] } = useQuery<Provider[]>({
    queryKey: ["/api/providers"],
  });

  const { data: customers = [] } = useQuery<UserType[]>({
    queryKey: ["/api/admin/customers"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/admin/dvrs", {
        ...data,
        providerId: Number(data.providerId),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dvrs"] });
      setShowAddDialog(false);
      resetForm();
      toast({ description: "DVR added successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to add DVR" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const res = await apiRequest("PATCH", `/api/admin/dvrs/${id}`, {
        ...data,
        providerId: Number(data.providerId),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dvrs"] });
      setShowEditDialog(false);
      resetForm();
      toast({ description: "DVR updated successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to update DVR" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/dvrs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dvrs"] });
      setShowDeleteDialog(false);
      toast({ description: "DVR deleted successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to delete DVR" });
    },
  });

  const resetForm = () => {
    setFormData({
      serialNumber: "",
      brand: "",
      model: "",
      customerId: "",
      providerId: "",
      installedAt: "",
      notes: "",
    });
    setSelectedDvr(null);
  };

  const handleEdit = (dvr: DvrWithDetails) => {
    setSelectedDvr(dvr);
    setFormData({
      serialNumber: dvr.serialNumber,
      brand: dvr.brand,
      model: dvr.model || "",
      customerId: dvr.customerId,
      providerId: String(dvr.providerId),
      installedAt: dvr.installedAt ? format(new Date(dvr.installedAt), "yyyy-MM-dd") : "",
      notes: dvr.notes || "",
    });
    setShowEditDialog(true);
  };

  const handleDelete = (dvr: DvrWithDetails) => {
    setSelectedDvr(dvr);
    setShowDeleteDialog(true);
  };

  const filteredDvrs = dvrs.filter((dvr) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      dvr.serialNumber.toLowerCase().includes(searchLower) ||
      dvr.brand.toLowerCase().includes(searchLower) ||
      dvr.model?.toLowerCase().includes(searchLower) ||
      dvr.customerName.toLowerCase().includes(searchLower) ||
      dvr.customerPhone.includes(searchQuery) ||
      dvr.providerName.toLowerCase().includes(searchLower)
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
      <div className="container mx-auto py-6 px-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <HardDrive className="h-6 w-6" />
            DVR Management
          </h1>
          <p className="text-muted-foreground mt-1">Manage DVR registrations and customer assignments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-dvrs">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-dvr">
            <Plus className="h-4 w-4 mr-2" />
            Add DVR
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
              data-testid="input-search-dvrs"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Registered DVRs ({filteredDvrs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredDvrs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <HardDrive className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No DVRs found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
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
                  {filteredDvrs.map((dvr) => (
                    <TableRow key={dvr.id} data-testid={`row-dvr-${dvr.id}`}>
                      <TableCell className="font-mono font-medium">{dvr.serialNumber}</TableCell>
                      <TableCell>
                        <div>{dvr.brand}</div>
                        {dvr.model && <div className="text-sm text-muted-foreground">{dvr.model}</div>}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div>{dvr.customerName}</div>
                            <div className="text-sm text-muted-foreground">{dvr.customerPhone}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <div>{dvr.providerName}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {dvr.installedAt ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(dvr.installedAt), "dd MMM yyyy")}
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
                            onClick={() => handleEdit(dvr)}
                            data-testid={`button-edit-dvr-${dvr.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(dvr)}
                            data-testid={`button-delete-dvr-${dvr.id}`}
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
          )}
        </CardContent>
      </Card>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New DVR</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="serialNumber">Serial Number *</Label>
              <Input
                id="serialNumber"
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                placeholder="Enter DVR serial number"
                data-testid="input-dvr-serial"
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
                  data-testid="input-dvr-brand"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="e.g., DS-7208HGHI"
                  data-testid="input-dvr-model"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerId">Customer *</Label>
              <Select value={formData.customerId} onValueChange={(val) => setFormData({ ...formData, customerId: val })}>
                <SelectTrigger data-testid="select-dvr-customer">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.firstName || customer.phoneNumber} ({customer.phoneNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="providerId">Provider *</Label>
              <Select value={formData.providerId} onValueChange={(val) => setFormData({ ...formData, providerId: val })}>
                <SelectTrigger data-testid="select-dvr-provider">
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
                data-testid="input-dvr-installed"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes..."
                data-testid="input-dvr-notes"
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
              data-testid="button-save-dvr"
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add DVR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit DVR</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-serialNumber">Serial Number *</Label>
              <Input
                id="edit-serialNumber"
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                data-testid="input-edit-dvr-serial"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-brand">Brand *</Label>
                <Input
                  id="edit-brand"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  data-testid="input-edit-dvr-brand"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-model">Model</Label>
                <Input
                  id="edit-model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  data-testid="input-edit-dvr-model"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-customerId">Customer *</Label>
              <Select value={formData.customerId} onValueChange={(val) => setFormData({ ...formData, customerId: val })}>
                <SelectTrigger data-testid="select-edit-dvr-customer">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.firstName || customer.phoneNumber} ({customer.phoneNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-providerId">Provider *</Label>
              <Select value={formData.providerId} onValueChange={(val) => setFormData({ ...formData, providerId: val })}>
                <SelectTrigger data-testid="select-edit-dvr-provider">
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
                data-testid="input-edit-dvr-installed"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                data-testid="input-edit-dvr-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowEditDialog(false); resetForm(); }}>
              Cancel
            </Button>
            <Button
              onClick={() => selectedDvr && updateMutation.mutate({ id: selectedDvr.id, data: formData })}
              disabled={updateMutation.isPending || !formData.serialNumber || !formData.brand || !formData.customerId || !formData.providerId}
              data-testid="button-update-dvr"
            >
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Update DVR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete DVR</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete DVR with serial number "{selectedDvr?.serialNumber}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedDvr && deleteMutation.mutate(selectedDvr.id)}
              className="bg-destructive text-destructive-foreground hover-elevate"
              data-testid="button-confirm-delete-dvr"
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