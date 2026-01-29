import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Plus, Pencil, Trash2, Clock, IndianRupee } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface SupportTariff {
  id: number;
  name: string;
  category: string;
  description: string | null;
  durationMinutes: number;
  price: string;
  isActive: boolean;
  createdAt: string;
}

const CATEGORIES = [
  "Installation",
  "Configuration",
  "Cloud Setup",
  "Password Reset",
  "Network",
  "Recording",
  "Mobile Setup",
  "General",
];

export default function AdminSupportTariffs() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTariff, setEditingTariff] = useState<SupportTariff | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    category: "General",
    description: "",
    durationMinutes: 30,
    price: "",
    isActive: true,
  });

  const { data: tariffs = [], isLoading } = useQuery<SupportTariff[]>({
    queryKey: ["/api/admin/support/tariffs"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/admin/support/tariffs", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tariffs"] });
      toast({ title: "Tariff created successfully" });
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create tariff", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const res = await apiRequest("PATCH", `/api/admin/support/tariffs/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tariffs"] });
      toast({ title: "Tariff updated successfully" });
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to update tariff", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/support/tariffs/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tariffs"] });
      toast({ title: "Tariff deactivated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to deactivate tariff", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      category: "General",
      description: "",
      durationMinutes: 30,
      price: "",
      isActive: true,
    });
    setEditingTariff(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (tariff: SupportTariff) => {
    setEditingTariff(tariff);
    setFormData({
      name: tariff.name,
      category: tariff.category,
      description: tariff.description || "",
      durationMinutes: tariff.durationMinutes,
      price: tariff.price,
      isActive: tariff.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.price) {
      toast({ title: "Please fill in required fields", variant: "destructive" });
      return;
    }

    if (editingTariff) {
      updateMutation.mutate({ id: editingTariff.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const groupedTariffs = CATEGORIES.reduce((acc, category) => {
    acc[category] = tariffs.filter(t => t.category === category);
    return acc;
  }, {} as Record<string, SupportTariff[]>);

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold">Support Tariffs</h2>
          <p className="text-muted-foreground text-sm md:text-base">Manage pricing for support services</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => !open && resetForm()}>
          <DialogTrigger asChild>
            <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-tariff" className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Tariff
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTariff ? "Edit Tariff" : "Add New Tariff"}</DialogTitle>
              <DialogDescription>
                {editingTariff ? "Update the tariff details" : "Create a new support service tariff"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Service Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., NVR Configuration"
                  data-testid="input-tariff-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(val) => setFormData({ ...formData, category: val })}
                >
                  <SelectTrigger data-testid="select-tariff-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the service..."
                  data-testid="input-tariff-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.durationMinutes}
                    onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 30 })}
                    min={5}
                    max={240}
                    data-testid="input-tariff-duration"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price (₹) *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    min={0}
                    step="0.01"
                    data-testid="input-tariff-price"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="active"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  data-testid="switch-tariff-active"
                />
                <Label htmlFor="active">Active</Label>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={resetForm} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-save-tariff"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  {editingTariff ? "Update" : "Create"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {CATEGORIES.filter(cat => groupedTariffs[cat]?.length > 0).map((category) => (
        <Card key={category}>
          <CardHeader>
            <CardTitle className="capitalize">{category}</CardTitle>
            <CardDescription>{groupedTariffs[category].length} service(s)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service Name</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groupedTariffs[category].map((tariff) => (
                  <TableRow key={tariff.id} data-testid={`tariff-row-${tariff.id}`}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{tariff.name}</p>
                        {tariff.description && (
                          <p className="text-sm text-muted-foreground">{tariff.description}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        <Clock className="h-3 w-3 mr-1" />
                        {tariff.durationMinutes} min
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium flex items-center gap-1">
                        <IndianRupee className="h-3 w-3" />
                        {parseFloat(tariff.price).toFixed(0)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={tariff.isActive ? "default" : "secondary"}>
                        {tariff.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(tariff)}
                          data-testid={`button-edit-tariff-${tariff.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(tariff.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-tariff-${tariff.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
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
      ))}

      {tariffs.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No tariffs configured yet.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Click "Add Tariff" to create your first support service.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
    </AppShell>
  );
}
