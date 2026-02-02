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
  Phone,
  AlertTriangle,
  Lock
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Nvr, User as UserType } from "@shared/schema";

type NvrWithCustomer = Nvr & { 
  customerName: string; 
  customerPhone: string;
};

export default function ProviderNvrs() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedNvr, setSelectedNvr] = useState<NvrWithCustomer | null>(null);
  const [formData, setFormData] = useState({
    serialNumber: "",
    brand: "",
    model: "",
    customerId: "",
    installedAt: "",
    notes: "",
  });

  const { data: nvrs = [], isLoading, refetch } = useQuery<NvrWithCustomer[]>({
    queryKey: ["/api/provider/nvrs"],
  });

  const { data: customers = [], error: customersError } = useQuery<{ id: string; name: string; phone: string }[]>({
    queryKey: ["/api/provider/customers"],
    retry: false,
  });

  const { data: subscriptionStatus } = useQuery<{ hasActiveSubscription: boolean }>({
    queryKey: ["/api/provider/subscription/status"],
  });

  const subscriptionRequired = !subscriptionStatus?.hasActiveSubscription;

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/provider/nvrs", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/nvrs"] });
      setShowAddDialog(false);
      resetForm();
      toast({ description: "NVR registered successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to register NVR" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const res = await apiRequest("PATCH", `/api/provider/nvrs/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/nvrs"] });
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
      await apiRequest("DELETE", `/api/provider/nvrs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/nvrs"] });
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
      model: "",
      customerId: "",
      installedAt: "",
      notes: "",
    });
    setSelectedNvr(null);
  };

  const handleEdit = (nvr: NvrWithCustomer) => {
    setSelectedNvr(nvr);
    setFormData({
      serialNumber: nvr.serialNumber,
      brand: nvr.brand,
      model: nvr.model || "",
      customerId: nvr.customerId,
      installedAt: nvr.installedAt ? format(new Date(nvr.installedAt), "yyyy-MM-dd") : "",
      notes: nvr.notes || "",
    });
    setShowEditDialog(true);
  };

  const handleDelete = (nvr: NvrWithCustomer) => {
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
      nvr.customerPhone.includes(searchQuery)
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
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <HardDrive className="h-5 w-5 md:h-6 md:w-6" />
              My NVR Installations
            </h1>
            <p className="text-muted-foreground mt-1">Manage NVRs installed for your customers</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-nvrs">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => setShowAddDialog(true)} disabled={subscriptionRequired} data-testid="button-add-nvr">
              <Plus className="h-4 w-4 mr-2" />
              Register NVR
            </Button>
          </div>
        </div>

        {subscriptionRequired && (
          <Alert className="mb-6 bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-900" data-testid="alert-subscription-required">
            <Lock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            <AlertTitle className="text-yellow-800 dark:text-yellow-400">Subscription Required</AlertTitle>
            <AlertDescription className="text-yellow-700 dark:text-yellow-500">
              You need an active subscription to manage NVR installations. Contact admin to activate your subscription.
            </AlertDescription>
          </Alert>
        )}

        <Card className="mb-6">
          <CardContent className="pt-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by serial number, brand, customer..."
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
                <p>No NVRs registered yet</p>
                <p className="text-sm">Register NVRs you install for your customers</p>
              </div>
            ) : (
              <>
                {/* Mobile card view */}
                <div className="md:hidden space-y-3">
                  {filteredNvrs.map((nvr) => (
                    <div key={nvr.id} data-testid={`card-nvr-${nvr.id}`} className="border rounded-md p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-mono font-medium text-sm">{nvr.serialNumber}</p>
                          <p className="text-sm text-muted-foreground">{nvr.brand}{nvr.model ? ` - ${nvr.model}` : ''}</p>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(nvr)} disabled={subscriptionRequired} data-testid={`button-edit-nvr-${nvr.id}`}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => handleDelete(nvr)} disabled={subscriptionRequired} data-testid={`button-delete-nvr-${nvr.id}`}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span>{nvr.customerName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-4 w-4 flex-shrink-0" />
                          <span>{nvr.customerPhone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 flex-shrink-0" />
                          <span>{nvr.installedAt ? format(new Date(nvr.installedAt), "dd MMM yyyy") : "Not set"}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop table view */}
                <div className="hidden md:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Serial Number</TableHead>
                        <TableHead>Brand / NVR Name</TableHead>
                        <TableHead>Customer</TableHead>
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
                                <div className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {nvr.customerPhone}
                                </div>
                              </div>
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
                                disabled={subscriptionRequired}
                                data-testid={`button-edit-nvr-${nvr.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleDelete(nvr)}
                                disabled={subscriptionRequired}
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
              </>
            )}
          </CardContent>
        </Card>

        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Register New NVR</DialogTitle>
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
                  <Label htmlFor="model">NVR Name</Label>
                  <Input
                    id="model"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    placeholder="e.g., Shop Camera"
                    data-testid="input-nvr-model"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerId">Customer *</Label>
                {subscriptionRequired ? (
                  <p className="text-sm text-destructive">Active subscription required to access customer data</p>
                ) : (
                  <>
                    <Select value={formData.customerId} onValueChange={(val) => setFormData({ ...formData, customerId: val })}>
                      <SelectTrigger data-testid="select-nvr-customer">
                        <SelectValue placeholder="Select customer from your leads or referrals" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name} ({customer.phone})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {customers.length === 0 && (
                      <p className="text-xs text-muted-foreground">No customers found from your leads or referrals</p>
                    )}
                  </>
                )}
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
                disabled={createMutation.isPending || !formData.serialNumber || !formData.brand || !formData.customerId}
                data-testid="button-save-nvr"
              >
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Register NVR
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
                  <Label htmlFor="edit-model">NVR Name</Label>
                  <Input
                    id="edit-model"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    data-testid="input-edit-nvr-model"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-customerId">Customer *</Label>
                {subscriptionRequired ? (
                  <p className="text-sm text-destructive">Active subscription required to access customer data</p>
                ) : (
                  <Select value={formData.customerId} onValueChange={(val) => setFormData({ ...formData, customerId: val })}>
                    <SelectTrigger data-testid="select-edit-nvr-customer">
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} ({customer.phone})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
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
                disabled={updateMutation.isPending || !formData.serialNumber || !formData.brand || !formData.customerId}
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