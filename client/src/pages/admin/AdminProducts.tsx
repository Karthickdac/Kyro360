import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Plus, Pencil, Trash2, Package, Loader2, Tag, Building2, ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { Product, ProductCategory, ProductBrand } from "@shared/schema";

interface PaginatedProducts {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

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

  const [categoryName, setCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null);
  const [brandName, setBrandName] = useState("");
  const [editingBrand, setEditingBrand] = useState<ProductBrand | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Debounce search with proper cleanup
  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const { data: paginatedData, isLoading } = useQuery<PaginatedProducts>({
    queryKey: ["/api/products", { page: currentPage, limit: ITEMS_PER_PAGE, search: debouncedSearch }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: ITEMS_PER_PAGE.toString(),
      });
      if (debouncedSearch) params.append("search", debouncedSearch);
      const res = await fetch(`/api/products?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch products");
      return res.json();
    },
  });

  const products = paginatedData?.products;
  const totalPages = paginatedData?.totalPages || 1;
  const totalProducts = paginatedData?.total || 0;

  const { data: categories } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  const { data: brands } = useQuery<ProductBrand[]>({
    queryKey: ["/api/product-brands"],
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

  const createCategoryMutation = useMutation({
    mutationFn: async (name: string) => apiRequest("POST", "/api/admin/product-categories", { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-categories"] });
      setCategoryName("");
      toast({ title: "Category added" });
    },
    onError: () => toast({ title: "Failed to add category", variant: "destructive" }),
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, name, isActive }: { id: number; name: string; isActive: boolean }) =>
      apiRequest("PATCH", `/api/admin/product-categories/${id}`, { name, isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-categories"] });
      setEditingCategory(null);
      toast({ title: "Category updated" });
    },
    onError: () => toast({ title: "Failed to update category", variant: "destructive" }),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/admin/product-categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-categories"] });
      toast({ title: "Category deleted" });
    },
    onError: () => toast({ title: "Failed to delete category", variant: "destructive" }),
  });

  const createBrandMutation = useMutation({
    mutationFn: async (name: string) => apiRequest("POST", "/api/admin/product-brands", { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-brands"] });
      setBrandName("");
      toast({ title: "Brand added" });
    },
    onError: () => toast({ title: "Failed to add brand", variant: "destructive" }),
  });

  const updateBrandMutation = useMutation({
    mutationFn: async ({ id, name, isActive }: { id: number; name: string; isActive: boolean }) =>
      apiRequest("PATCH", `/api/admin/product-brands/${id}`, { name, isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-brands"] });
      setEditingBrand(null);
      toast({ title: "Brand updated" });
    },
    onError: () => toast({ title: "Failed to update brand", variant: "destructive" }),
  });

  const deleteBrandMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/admin/product-brands/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-brands"] });
      toast({ title: "Brand deleted" });
    },
    onError: () => toast({ title: "Failed to delete brand", variant: "destructive" }),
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

  const activeCategories = categories?.filter(c => c.isActive) || [];
  const activeBrands = brands?.filter(b => b.isActive) || [];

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
          <Label>Category</Label>
          <Select
            value={formData.category}
            onValueChange={(value) => setFormData({ ...formData, category: value })}
          >
            <SelectTrigger data-testid="select-product-category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {activeCategories.map((c) => (
                <SelectItem key={c.id} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Brand</Label>
          <Select
            value={formData.brand}
            onValueChange={(value) => setFormData({ ...formData, brand: value })}
          >
            <SelectTrigger data-testid="select-product-brand">
              <SelectValue placeholder="Select brand" />
            </SelectTrigger>
            <SelectContent>
              {activeBrands.map((b) => (
                <SelectItem key={b.id} value={b.name}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold" data-testid="text-page-title">Product Management</h1>
          <p className="text-muted-foreground text-sm md:text-base">Manage products, categories, and brands</p>
        </div>

        <Tabs defaultValue="products" className="space-y-4">
          <TabsList>
            <TabsTrigger value="products" data-testid="tab-products">
              <Package className="w-4 h-4 mr-2" />
              Products
            </TabsTrigger>
            <TabsTrigger value="categories" data-testid="tab-categories">
              <Tag className="w-4 h-4 mr-2" />
              Categories
            </TabsTrigger>
            <TabsTrigger value="brands" data-testid="tab-brands">
              <Building2 className="w-4 h-4 mr-2" />
              Brands
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="pl-10"
                  data-testid="input-search-products"
                />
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

            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">
                Showing {products?.length || 0} of {totalProducts} products
                {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
              </p>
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
                              Customer: <strong>Rs. {product.customerPrice}</strong>
                            </span>
                            <span data-testid={`text-partner-price-${product.id}`}>
                              Partner: <strong className="text-green-600 dark:text-green-400">Rs. {product.partnerPrice}</strong>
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

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4" data-testid="pagination-controls">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1 || isLoading}
                  data-testid="button-prev-page"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        disabled={isLoading}
                        data-testid={`button-page-${pageNum}`}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages || isLoading}
                  data-testid="button-next-page"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="categories" className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Label htmlFor="newCategory">Add New Category</Label>
                    <Input
                      id="newCategory"
                      data-testid="input-new-category"
                      value={categoryName}
                      onChange={(e) => setCategoryName(e.target.value)}
                      placeholder="Enter category name"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && categoryName.trim()) {
                          createCategoryMutation.mutate(categoryName.trim());
                        }
                      }}
                    />
                  </div>
                  <Button
                    data-testid="button-add-category"
                    onClick={() => categoryName.trim() && createCategoryMutation.mutate(categoryName.trim())}
                    disabled={!categoryName.trim() || createCategoryMutation.isPending}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-2">
              {categories?.map((category) => (
                <Card key={category.id} data-testid={`card-category-${category.id}`}>
                  <CardContent className="p-3">
                    {editingCategory?.id === category.id ? (
                      <div className="flex gap-2 items-center">
                        <Input
                          value={editingCategory.name}
                          onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                          data-testid={`input-edit-category-${category.id}`}
                        />
                        <Switch
                          checked={editingCategory.isActive ?? true}
                          onCheckedChange={(checked) => setEditingCategory({ ...editingCategory, isActive: checked })}
                          data-testid={`switch-category-active-${category.id}`}
                        />
                        <Button
                          size="sm"
                          data-testid={`button-save-category-${category.id}`}
                          onClick={() => updateCategoryMutation.mutate({ id: category.id, name: editingCategory.name, isActive: editingCategory.isActive ?? true })}
                          disabled={updateCategoryMutation.isPending}
                        >
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingCategory(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4 text-muted-foreground" />
                          <span data-testid={`text-category-name-${category.id}`}>{category.name}</span>
                          {!category.isActive && <Badge variant="secondary">Inactive</Badge>}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-edit-category-${category.id}`}
                            onClick={() => setEditingCategory(category)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-delete-category-${category.id}`}
                            onClick={() => {
                              if (confirm("Delete this category?")) {
                                deleteCategoryMutation.mutate(category.id);
                              }
                            }}
                            disabled={deleteCategoryMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
              {!categories?.length && (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No categories yet. Add your first category above.
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="brands" className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Label htmlFor="newBrand">Add New Brand</Label>
                    <Input
                      id="newBrand"
                      data-testid="input-new-brand"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="Enter brand name"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && brandName.trim()) {
                          createBrandMutation.mutate(brandName.trim());
                        }
                      }}
                    />
                  </div>
                  <Button
                    data-testid="button-add-brand"
                    onClick={() => brandName.trim() && createBrandMutation.mutate(brandName.trim())}
                    disabled={!brandName.trim() || createBrandMutation.isPending}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-2">
              {brands?.map((brand) => (
                <Card key={brand.id} data-testid={`card-brand-${brand.id}`}>
                  <CardContent className="p-3">
                    {editingBrand?.id === brand.id ? (
                      <div className="flex gap-2 items-center">
                        <Input
                          value={editingBrand.name}
                          onChange={(e) => setEditingBrand({ ...editingBrand, name: e.target.value })}
                          data-testid={`input-edit-brand-${brand.id}`}
                        />
                        <Switch
                          checked={editingBrand.isActive ?? true}
                          onCheckedChange={(checked) => setEditingBrand({ ...editingBrand, isActive: checked })}
                          data-testid={`switch-brand-active-${brand.id}`}
                        />
                        <Button
                          size="sm"
                          data-testid={`button-save-brand-${brand.id}`}
                          onClick={() => updateBrandMutation.mutate({ id: brand.id, name: editingBrand.name, isActive: editingBrand.isActive ?? true })}
                          disabled={updateBrandMutation.isPending}
                        >
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingBrand(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-muted-foreground" />
                          <span data-testid={`text-brand-name-${brand.id}`}>{brand.name}</span>
                          {!brand.isActive && <Badge variant="secondary">Inactive</Badge>}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-edit-brand-${brand.id}`}
                            onClick={() => setEditingBrand(brand)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-delete-brand-${brand.id}`}
                            onClick={() => {
                              if (confirm("Delete this brand?")) {
                                deleteBrandMutation.mutate(brand.id);
                              }
                            }}
                            disabled={deleteBrandMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
              {!brands?.length && (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No brands yet. Add your first brand above.
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
