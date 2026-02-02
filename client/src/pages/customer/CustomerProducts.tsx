import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Search, Package, Loader2, Clock, X, ShoppingCart, Star, Zap, TrendingUp, Check, ChevronLeft, ChevronRight, GitCompareArrows } from "lucide-react";
import type { Product, ProductCategory, ProductBrand } from "@shared/schema";
import { useRecentlyViewed } from "@/hooks/use-recently-viewed";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useCompareProducts } from "@/hooks/use-compare-products";
import { CompareProductsDialog } from "@/components/CompareProductsDialog";

interface PaginatedProducts {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function CustomerProducts() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { recentlyViewed, addToRecentlyViewed, clearRecentlyViewed } = useRecentlyViewed();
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

  const { data: cartItems = [] } = useQuery<{ id: number; productId: number; quantity: number }[]>({
    queryKey: ["/api/cart"],
  });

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

  const cartCount = cartItems.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);

  // Fetch brands and categories from dedicated endpoints for complete filter lists
  const { data: brandsList } = useQuery<ProductBrand[]>({
    queryKey: ["/api/product-brands"],
  });
  const { data: categoriesList } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  const brands = brandsList?.map(b => b.name) || [];
  const categories = categoriesList?.map(c => c.name) || [];

  // Client-side brand filtering since server handles category and search
  const filteredProducts = selectedBrand !== "all" 
    ? products?.filter(product => product.brand === selectedBrand)
    : products;

  const recentProducts = recentlyViewed
    .map(id => products?.find(p => p.id === id))
    .filter(Boolean) as Product[];

  const handleProductClick = (product: Product) => {
    addToRecentlyViewed(product.id);
    setSelectedProduct(product);
  };

  const getDiscountPercent = (product: Product) => {
    const customerPrice = Number(product.customerPrice);
    const partnerPrice = Number(product.partnerPrice);
    if (partnerPrice < customerPrice) {
      return Math.round(((customerPrice - partnerPrice) / customerPrice) * 100);
    }
    return 0;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  const ProductCard = ({ product, compact = false }: { product: Product; compact?: boolean }) => {
    const discount = getDiscountPercent(product);
    const isInCart = cartItems.some(item => item.productId === product.id);
    const productInCompare = isInCompare(product.id);
    
    return (
      <Card 
        className="group cursor-pointer overflow-visible border bg-card hover:shadow-lg transition-shadow duration-200 h-full flex flex-col" 
        data-testid={`product-card-${product.id}`}
      >
        <div onClick={() => handleProductClick(product)} className="relative">
          {product.imageUrl ? (
            <div className="relative overflow-hidden rounded-t-lg">
              <img 
                src={product.imageUrl} 
                alt={product.name}
                className={`w-full ${compact ? "h-28 sm:h-32" : "h-36 sm:h-44"} object-contain p-2 sm:p-4 bg-white dark:bg-gray-100 transition-transform duration-200 group-hover:scale-105`}
              />
            </div>
          ) : (
            <div className={`w-full ${compact ? "h-28 sm:h-32" : "h-36 sm:h-44"} bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center rounded-t-lg`}>
              <Package className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground/50" />
            </div>
          )}
          
          {discount > 0 && (
            <Badge className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 bg-green-600 dark:bg-green-700 text-white text-xs">
              {discount}% off
            </Badge>
          )}
          
          {product.inStock && !compact && (
            <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 hidden sm:block">
              <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs">
                <Zap className="w-3 h-3 mr-1" />
                Fast Delivery
              </Badge>
            </div>
          )}

          {!compact && (
            <div
              className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2"
              onClick={(e) => e.stopPropagation()}
            >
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
          )}
        </div>

        <CardContent className="p-2 sm:p-4 flex-1 flex flex-col">
          <div onClick={() => handleProductClick(product)} className="flex-1">
            {product.brand && (
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {product.brand}
              </span>
            )}
            
            <h3 className={`font-medium ${compact ? "text-xs sm:text-sm line-clamp-1" : "text-sm sm:text-base line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem]"} group-hover:text-primary transition-colors mt-0.5`}>
              {product.name}
            </h3>

            {!compact && (
              <div className="flex items-center gap-1 sm:gap-2 mt-1.5 sm:mt-2 flex-wrap">
                <div className="flex items-center gap-1">
                  <div className="flex items-center bg-green-600 dark:bg-green-700 text-white px-1 sm:px-1.5 py-0.5 rounded text-xs font-medium">
                    <span>4.2</span>
                    <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 ml-0.5 fill-current" />
                  </div>
                  <span className="text-xs text-muted-foreground hidden sm:inline">(128)</span>
                </div>
                {product.category && (
                  <Badge variant="outline" className="text-xs hidden md:inline-flex">
                    {product.category}
                  </Badge>
                )}
              </div>
            )}

            <div className="mt-2 sm:mt-3 space-y-1">
              <div className="flex items-baseline gap-1 sm:gap-2 flex-wrap">
                <span className={`${compact ? "text-sm sm:text-lg" : "text-base sm:text-xl"} font-bold`} data-testid={`price-${product.id}`}>
                  Rs.{formatPrice(Number(product.customerPrice))}
                </span>
                {discount > 0 && !compact && (
                  <span className="text-xs sm:text-sm text-muted-foreground line-through hidden sm:inline">
                    Rs.{formatPrice(Math.round(Number(product.customerPrice) * 1.2))}
                  </span>
                )}
              </div>
              
              {!compact && (
                <p className="text-xs text-muted-foreground hidden sm:block">
                  {product.inStock ? "Free delivery available" : "Currently unavailable"}
                </p>
              )}
            </div>
          </div>

          <Button
            size="sm"
            className="w-full mt-2 sm:mt-3 text-xs sm:text-sm"
            variant={isInCart ? "secondary" : "default"}
            onClick={(e) => {
              e.stopPropagation();
              if (!isInCart) {
                addToCartMutation.mutate(product.id);
              } else {
                setLocation("/cart");
              }
            }}
            disabled={!product.inStock || addToCartMutation.isPending}
            data-testid={`button-add-cart-${product.id}`}
          >
            {isInCart ? (
              <>
                <Check className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Go to Cart</span>
                <span className="sm:hidden">Cart</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Add to Cart</span>
                <span className="sm:hidden">Add</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">CCTV Products</h1>
              <p className="text-muted-foreground mt-1">Shop from top brands with fast delivery</p>
            </div>
            <Button
              onClick={() => setLocation("/cart")}
              className="relative"
              data-testid="button-go-to-cart"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Cart
              {cartCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-destructive">
                  {cartCount}
                </Badge>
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
                  <Select value={selectedBrand} onValueChange={(val) => { setSelectedBrand(val); setCurrentPage(1); }}>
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
                  <Select value={selectedCategory} onValueChange={(val) => { setSelectedCategory(val); setCurrentPage(1); }}>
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
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear Filters
                  </Button>
                )}
              </div>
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

            {recentProducts.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <h2 className="font-semibold">Recently Viewed</h2>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={clearRecentlyViewed}
                    data-testid="button-clear-recent"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Clear
                  </Button>
                </div>
                <ScrollArea className="w-full whitespace-nowrap">
                  <div className="flex gap-4 pb-4">
                    {recentProducts.map(product => (
                      <div key={product.id} className="w-[220px] flex-shrink-0">
                        <ProductCard product={product} compact />
                      </div>
                    ))}
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </div>
            )}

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
              <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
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

      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">{selectedProduct?.name}</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                {selectedProduct.imageUrl ? (
                  <img 
                    src={selectedProduct.imageUrl} 
                    alt={selectedProduct.name}
                    className="w-full h-64 object-contain bg-white dark:bg-gray-100 rounded-lg p-4"
                  />
                ) : (
                  <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center">
                    <Package className="w-20 h-20 text-muted-foreground/50" />
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.brand && (
                    <Badge variant="secondary">{selectedProduct.brand}</Badge>
                  )}
                  {selectedProduct.category && (
                    <Badge variant="outline">{selectedProduct.category}</Badge>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-green-600 dark:bg-green-700 text-white px-2 py-1 rounded text-sm font-medium">
                    <span>4.2</span>
                    <Star className="w-3 h-3 ml-1 fill-current" />
                  </div>
                  <span className="text-sm text-muted-foreground">128 ratings</span>
                </div>

                <p className="text-muted-foreground">
                  {selectedProduct.description || "No description available"}
                </p>

                <div className="space-y-2 pt-4 border-t">
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-bold" data-testid="dialog-product-price">
                      Rs.{formatPrice(Number(selectedProduct.customerPrice))}
                    </span>
                    {getDiscountPercent(selectedProduct) > 0 && (
                      <Badge className="bg-green-600 dark:bg-green-700">
                        {getDiscountPercent(selectedProduct)}% off
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    {selectedProduct.inStock ? (
                      <span className="text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                        <Check className="w-4 h-4" />
                        In Stock
                      </span>
                    ) : (
                      <span className="text-destructive font-medium">Out of Stock</span>
                    )}
                  </div>
                  
                  <p className="text-xs text-muted-foreground">
                    Free delivery on orders above Rs.2,000
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCartMutation.mutate(selectedProduct.id);
                      setSelectedProduct(null);
                    }}
                    disabled={!selectedProduct.inStock || addToCartMutation.isPending}
                    data-testid="button-add-to-cart"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                  </Button>
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => {
                      addToCartMutation.mutate(selectedProduct.id);
                      setSelectedProduct(null);
                      setLocation("/cart");
                    }}
                    disabled={!selectedProduct.inStock}
                    data-testid="button-buy-now"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Buy Now
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CompareProductsDialog
        open={compareDialogOpen}
        onOpenChange={setCompareDialogOpen}
        products={compareProducts}
        onRemove={removeFromCompare}
        onClear={clearCompare}
        onAddToCart={(productId) => addToCartMutation.mutate(productId)}
        cartProductIds={cartItems.map(item => item.productId)}
        priceType="customer"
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
