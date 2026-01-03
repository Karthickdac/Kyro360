import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Pencil, Trash2, Package, Loader2 } from "lucide-react";
import type { Product } from "@shared/schema";

export default function AdminProducts() {
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    brand: "",
    category: "",
    customerPrice: "",
    partnerPrice: "",
    imageUrl: "",
    inStock: true,
  });

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/admin/products", {
        name: data.name,
        description: data.description || null,
        brand: data.brand || null,
        category: data.category || null,
        customerPrice: Number(data.customerPrice),
        partnerPrice: Number(data.partnerPrice),
        imageUrl: data.imageUrl || null,
        inStock: data.inStock,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setIsAddOpen(false);
      resetForm();
      toast({ title: "Product added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add product", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      return apiRequest("PATCH", `/api/admin/products/${id}`, {
        name: data.name,
        description: data.description || null,
        brand: data.brand || null,
        category: data.category || null,
        customerPrice: Number(data.customerPrice),
        partnerPrice: Number(data.partnerPrice),
        imageUrl: data.imageUrl || null,
        inStock: data.inStock,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setEditingProduct(null);
      resetForm();
      toast({ title: "Product updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update product", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete product", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      brand: "",
      category: "",
      customerPrice: "",
      partnerPrice: "",
      imageUrl: "",
      inStock: true,
    });
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      brand: product.brand || "",
      category: product.category || "",
      customerPrice: String(product.customerPrice),
      partnerPrice: String(product.partnerPrice),
      imageUrl: product.imageUrl || "",
      inStock: product.inStock ?? true,
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.customerPrice || !formData.partnerPrice) {
      toast({ title: "Please fill in required fields", variant: "destructive" });
      return;
    }
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const brands = Array.from(new Set(products?.map(p => p.brand).filter(Boolean) || []));
  const categories = Array.from(new Set(products?.map(p => p.category).filter(Boolean) || []));

  const ProductForm = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Product Name *</Label>
        <Input
          id="name"
          data-testid="input-product-name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter product name"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          data-testid="input-product-description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter product description"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="brand">Brand</Label>
          <Input
            id="brand"
            data-testid="input-product-brand"
            value={formData.brand}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            placeholder="e.g., Hikvision"
            list="brand-list"
          />
          <datalist id="brand-list">
            {brands.map(b => <option key={b} value={b!} />)}
          </datalist>
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            data-testid="input-product-category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            placeholder="e.g., Dome Cameras"
            list="category-list"
          />
          <datalist id="category-list">
            {categories.map(c => <option key={c} value={c!} />)}
          </datalist>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="customerPrice">Customer Price (INR) *</Label>
          <Input
            id="customerPrice"
            data-testid="input-customer-price"
            type="number"
            value={formData.customerPrice}
            onChange={(e) => setFormData({ ...formData, customerPrice: e.target.value })}
            placeholder="e.g., 2500"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="partnerPrice">Partner Price (INR) *</Label>
          <Input
            id="partnerPrice"
            data-testid="input-partner-price"
            type="number"
            value={formData.partnerPrice}
            onChange={(e) => setFormData({ ...formData, partnerPrice: e.target.value })}
            placeholder="e.g., 2000"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL</Label>
        <Input
          id="imageUrl"
          data-testid="input-product-image"
          value={formData.imageUrl}
          onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          placeholder="https://example.com/image.jpg"
        />
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="inStock"
          data-testid="switch-in-stock"
          checked={formData.inStock}
          onCheckedChange={(checked) => setFormData({ ...formData, inStock: checked })}
        />
        <Label htmlFor="inStock">In Stock</Label>
      </div>
      <div className="flex gap-2 justify-end pt-4">
        <Button
          variant="outline"
          data-testid="button-cancel"
          onClick={() => {
            setIsAddOpen(false);
            setEditingProduct(null);
            resetForm();
          }}
        >
          Cancel
        </Button>
        <Button
          data-testid="button-save-product"
          onClick={handleSubmit}
          disabled={createMutation.isPending || updateMutation.isPending}
        >
          {(createMutation.isPending || updateMutation.isPending) && (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          )}
          {editingProduct ? "Update Product" : "Add Product"}
        </Button>
      </div>
    </div>
  );

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Product Management</h1>
            <p className="text-muted-foreground">Add, edit, and manage your product catalog</p>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-product" onClick={resetForm}>
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
              </DialogHeader>
              <ProductForm />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : !products?.length ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No products yet. Add your first product to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {products.map((product) => (
              <Card key={product.id} data-testid={`card-product-${product.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold" data-testid={`text-product-name-${product.id}`}>
                          {product.name}
                        </h3>
                        {product.brand && (
                          <Badge variant="secondary" data-testid={`badge-brand-${product.id}`}>
                            {product.brand}
                          </Badge>
                        )}
                        {product.category && (
                          <Badge variant="outline" data-testid={`badge-category-${product.id}`}>
                            {product.category}
                          </Badge>
                        )}
                        {!product.inStock && (
                          <Badge variant="destructive">Out of Stock</Badge>
                        )}
                      </div>
                      {product.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {product.description}
                        </p>
                      )}
                      <div className="flex gap-4 mt-2 text-sm">
                        <span data-testid={`text-customer-price-${product.id}`}>
                          Customer: <strong>Rs. {product.customerPrice?.toLocaleString()}</strong>
                        </span>
                        <span data-testid={`text-partner-price-${product.id}`}>
                          Partner: <strong className="text-green-600">Rs. {product.partnerPrice?.toLocaleString()}</strong>
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Dialog open={editingProduct?.id === product.id} onOpenChange={(open) => !open && setEditingProduct(null)}>
                        <DialogTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-edit-${product.id}`}
                            onClick={() => openEditDialog(product)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                          <DialogHeader>
                            <DialogTitle>Edit Product</DialogTitle>
                          </DialogHeader>
                          <ProductForm />
                        </DialogContent>
                      </Dialog>
                      <Button
                        size="icon"
                        variant="ghost"
                        data-testid={`button-delete-${product.id}`}
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this product?")) {
                            deleteMutation.mutate(product.id);
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
