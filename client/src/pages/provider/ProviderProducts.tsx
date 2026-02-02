import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Search, Package, Loader2, ShoppingCart, Minus, Plus, Star, Percent, TrendingUp, X, Check, ChevronLeft, ChevronRight, GitCompareArrows } from "lucide-react";
import type { Product, ProductCategory, ProductBrand } from "@shared/schema";
import { useLocation } from "wouter";
import { Checkbox } from "@/components/ui/checkbox";
import { useCompareProducts } from "@/hooks/use-compare-products";
import { CompareProductsDialog } from "@/components/CompareProductsDialog";

interface PaginatedProducts {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface CartItem {
  id: number;
  userId: string;
  productId: number;
  quantity: number;
  product: Product;
}

export default function ProviderProducts() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;
  const { compareProducts, toggleCompare, isInCompare, clearCompare, removeFromCompare, canAddMore, maxProducts } = useCompareProducts();
  const [compareDialogOpen, setCompareDialogOpen] = useState(false);

  // Debounce search with proper cleanup
  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const { data: paginatedData, isLoading } = useQuery<PaginatedProducts>({
    queryKey: ["/api/products", { page: currentPage, limit: ITEMS_PER_PAGE, search: debouncedSearch, category: selectedCategory !== "all" ? selectedCategory : undefined }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: ITEMS_PER_PAGE.toString(),
      });
      if (debouncedSearch) params.append("search", debouncedSearch);
      if (selectedCategory !== "all") params.append("category", selectedCategory);
      const res = await fetch(`/api/products?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch products");
      return res.json();
    },
  });

  const products = paginatedData?.products;
  const totalPages = paginatedData?.totalPages || 1;
  const totalProducts = paginatedData?.total || 0;

  const { data: cartItems = [] } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
  });

  // Fetch brands and categories from dedicated endpoints for complete filter lists
  const { data: brandsList } = useQuery<ProductBrand[]>({
    queryKey: ["/api/product-brands"],
  });
  const { data: categoriesList } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  const brands = brandsList?.map(b => b.name) || [];
  const categories = categoriesList?.map(c => c.name) || [];

  const filteredProducts = selectedBrand !== "all" 
    ? products?.filter(product => product.brand === selectedBrand)
    : products;

  const addToCartMutation = useMutation({
    mutationFn: async (productId: number) => {
      await apiRequest("POST", "/api/cart", { productId, quantity: 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ description: "Added to cart" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to add to cart" });
    },
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: number; quantity: number }) => {
      if (quantity < 1) {
        await apiRequest("DELETE", `/api/cart/${id}`);
      } else {
        await apiRequest("PATCH", `/api/cart/${id}`, { quantity });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
  });

  const getCartItem = (productId: number) => cartItems.find(item => item.productId === productId);

  const cartTotal = cartItems.reduce((sum, item) => {
    return sum + Number(item.product.partnerPrice) * item.quantity;
  }, 0);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  const getDiscount = (product: Product) => {
    const customerPrice = Number(product.customerPrice);
    const partnerPrice = Number(product.partnerPrice);
    return Math.round(((customerPrice - partnerPrice) / customerPrice) * 100);
  };

  const ProductCard = ({ product }: { product: Product }) => {
    const cartItem = getCartItem(product.id);
    const inCart = cartItem?.quantity || 0;
    const discount = getDiscount(product);
    const productInCompare = isInCompare(product.id);

    return (
      <Card className="group overflow-visible border bg-card hover:shadow-lg transition-shadow duration-200" data-testid={`product-card-${product.id}`}>
        <div className="relative">
          {product.imageUrl ? (
            <div className="relative overflow-hidden">
              <img 
                src={product.imageUrl} 
                alt={product.name}
                className="w-full h-48 object-contain p-4 bg-white dark:bg-gray-100 transition-transform duration-200 group-hover:scale-105"
              />
            </div>
          ) : (
            <div className="w-full h-48 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
              <Package className="w-16 h-16 text-muted-foreground/50" />
            </div>
          )}
          
          {discount > 0 && (
            <Badge className="absolute top-2 left-2 bg-orange-500 text-white">
              <Percent className="w-3 h-3 mr-1" />
              {discount}% Partner Discount
            </Badge>
          )}

          <div className="absolute bottom-2 left-2">
            <label className="flex items-center gap-1.5 cursor-pointer bg-background/90 backdrop-blur-sm rounded px-2 py-1 border">
              <Checkbox
                checked={productInCompare}
                onCheckedChange={() => {
                  if (!productInCompare && !canAddMore) {
                    toast({ description: `You can compare up to ${maxProducts} products` });
                    return;
                  }
                  toggleCompare(product);
                }}
                data-testid={`checkbox-compare-${product.id}`}
              />
              <span className="text-xs font-medium">Compare</span>
            </label>
          </div>
        </div>

        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            {product.brand && (
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {product.brand}
              </span>
            )}
          </div>
          
          <h3 className="font-medium line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-green-600 dark:bg-green-700 text-white px-1.5 py-0.5 rounded text-xs font-medium">
              <span>4.2</span>
              <Star className="w-3 h-3 ml-0.5 fill-current" />
            </div>
            <span className="text-xs text-muted-foreground">(128)</span>
            {product.category && (
              <Badge variant="outline" className="text-xs">
                {product.category}
              </Badge>
            )}
          </div>

          <div className="space-y-1 pt-2 border-t">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-xl font-bold text-green-600 dark:text-green-400" data-testid={`partner-price-${product.id}`}>
                Rs.{formatPrice(Number(product.partnerPrice))}
              </span>
              <span className="text-sm text-muted-foreground line-through">
                Rs.{formatPrice(Number(product.customerPrice))}
              </span>
            </div>
            <p className="text-xs text-green-600 dark:text-green-400 font-medium">
              You save Rs.{formatPrice(Number(product.customerPrice) - Number(product.partnerPrice))}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            {product.inStock ? (
              <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                <Check className="w-3 h-3" />
                In Stock
              </span>
            ) : (
              <span className="text-xs text-destructive">Out of Stock</span>
            )}
          </div>

          {product.inStock && (
            <div className="pt-2">
              {inCart > 0 && cartItem ? (
                <div className="flex items-center justify-between gap-2 bg-muted/50 rounded-md p-2">
                  <Button 
                    size="icon" 
                    variant="outline"
                    onClick={() => updateQuantityMutation.mutate({ id: cartItem.id, quantity: inCart - 1 })}
                    disabled={updateQuantityMutation.isPending}
                    data-testid={`button-decrease-${product.id}`}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="font-semibold text-lg">{inCart}</span>
                  <Button 
                    size="icon" 
                    variant="outline"
                    onClick={() => updateQuantityMutation.mutate({ id: cartItem.id, quantity: inCart + 1 })}
                    disabled={updateQuantityMutation.isPending}
                    data-testid={`button-increase-${product.id}`}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button 
                  className="w-full"
                  onClick={() => addToCartMutation.mutate(product.id)}
                  disabled={addToCartMutation.isPending}
                  data-testid={`button-add-${product.id}`}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-orange-500/10 via-orange-500/5 to-transparent rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge className="bg-orange-500 text-white">Partner Store</Badge>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold">CCTV Products</h1>
              <p className="text-muted-foreground mt-1">Exclusive partner pricing on all products</p>
            </div>
            <Button
              onClick={() => setLocation("/cart")}
              size="lg"
              className="relative"
              data-testid="button-go-to-cart"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Cart
              {cartCount > 0 && (
                <>
                  <span className="mx-2">|</span>
                  <span>Rs.{formatPrice(cartTotal)}</span>
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-destructive">
                    {cartCount}
                  </Badge>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-64 space-y-4">
            <Card className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Filters
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Brand</label>
                  <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                    <SelectTrigger data-testid="select-brand">
                      <SelectValue placeholder="All Brands" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Brands</SelectItem>
                      {brands.map(brand => (
                        <SelectItem key={brand} value={brand!}>{brand}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat!}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {(selectedBrand !== "all" || selectedCategory !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setSelectedBrand("all");
                      setSelectedCategory("all");
                      setCurrentPage(1);
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear Filters
                  </Button>
                )}
              </div>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
              <div className="flex items-center gap-2 mb-2">
                <Percent className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <span className="font-semibold text-orange-900 dark:text-orange-100">Partner Benefits</span>
              </div>
              <ul className="text-sm text-orange-800 dark:text-orange-200 space-y-1">
                <li>Up to 25% off on all products</li>
                <li>Priority delivery</li>
                <li>Bulk order discounts</li>
              </ul>
            </Card>
          </aside>

          <div className="flex-1 space-y-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search for CCTV cameras, DVRs, accessories..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="pl-12 h-12 text-base"
                data-testid="input-search-products"
              />
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-sm text-muted-foreground">
                Showing {filteredProducts?.length || 0} of {totalProducts} products
                {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
              </p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="text-center space-y-4">
                  <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
                  <p className="text-muted-foreground">Loading products...</p>
                </div>
              </div>
            ) : filteredProducts && filteredProducts.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-muted/30 rounded-lg">
                <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-medium mb-2">No products found</h3>
                <p className="text-sm text-muted-foreground mb-4">Try adjusting your search or filters</p>
                <Button variant="outline" onClick={() => {
                  setSearchTerm("");
                  setDebouncedSearch("");
                  setSelectedBrand("all");
                  setSelectedCategory("all");
                  setCurrentPage(1);
                }}>
                  Clear all filters
                </Button>
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6" data-testid="pagination-controls">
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
          </div>
        </div>
      </div>

      <CompareProductsDialog
        open={compareDialogOpen}
        onOpenChange={setCompareDialogOpen}
        products={compareProducts}
        onRemove={removeFromCompare}
        onClear={clearCompare}
        onAddToCart={(productId) => addToCartMutation.mutate(productId)}
        cartProductIds={cartItems.map(item => item.productId)}
        priceType="partner"
      />

      {compareProducts.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50" data-testid="compare-floating-bar">
          <Card className="shadow-lg border-2 border-primary/20">
            <CardContent className="flex items-center gap-3 p-3">
              <div className="flex items-center gap-2">
                <GitCompareArrows className="w-5 h-5 text-primary" />
                <span className="font-medium text-sm">
                  {compareProducts.length} product{compareProducts.length !== 1 ? "s" : ""} selected
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => setCompareDialogOpen(true)}
                  disabled={compareProducts.length < 2}
                  data-testid="button-compare-now"
                >
                  <GitCompareArrows className="w-4 h-4 mr-1" />
                  Compare Now
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearCompare}
                  data-testid="button-clear-compare-bar"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
