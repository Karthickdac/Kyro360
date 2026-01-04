import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Search, Package, Loader2, Clock, X, ShoppingCart } from "lucide-react";
import type { Product } from "@shared/schema";
import { useRecentlyViewed } from "@/hooks/use-recently-viewed";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function CustomerProducts() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { recentlyViewed, addToRecentlyViewed, clearRecentlyViewed } = useRecentlyViewed();

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: cartItems = [] } = useQuery<{ id: number; productId: number }[]>({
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

  const brands = Array.from(new Set(products?.map(p => p.brand).filter(Boolean) || []));
  const categories = Array.from(new Set(products?.map(p => p.category).filter(Boolean) || []));

  const filteredProducts = products?.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = selectedBrand === "all" || product.brand === selectedBrand;
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesBrand && matchesCategory;
  });

  const recentProducts = recentlyViewed
    .map(id => products?.find(p => p.id === id))
    .filter(Boolean) as Product[];

  const handleProductClick = (product: Product) => {
    addToRecentlyViewed(product.id);
    setSelectedProduct(product);
  };

  const ProductCard = ({ product, compact = false }: { product: Product; compact?: boolean }) => (
    <Card 
      className="cursor-pointer hover-elevate active-elevate-2 overflow-visible" 
      data-testid={`product-card-${product.id}`}
      onClick={() => handleProductClick(product)}
    >
      <CardHeader className="pb-2">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className={`w-full ${compact ? "h-28" : "h-40"} object-cover rounded-md mb-2`}
          />
        ) : (
          <div className={`w-full ${compact ? "h-28" : "h-40"} bg-muted rounded-md flex items-center justify-center mb-2`}>
            <Package className="w-12 h-12 text-muted-foreground" />
          </div>
        )}
        <div className="flex items-start justify-between gap-2">
          <CardTitle className={`${compact ? "text-sm" : "text-base"} line-clamp-2`}>{product.name}</CardTitle>
        </div>
        <div className="flex gap-1 flex-wrap">
          {product.brand && (
            <Badge variant="secondary" className="text-xs">{product.brand}</Badge>
          )}
          {product.category && (
            <Badge variant="outline" className="text-xs">{product.category}</Badge>
          )}
        </div>
      </CardHeader>
      {!compact && (
        <CardContent className="pb-2">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {product.description || "No description available"}
          </p>
        </CardContent>
      )}
      <CardFooter className="flex items-center justify-between gap-2">
        <span className={`${compact ? "text-base" : "text-lg"} font-bold`} data-testid={`price-${product.id}`}>
          Rs. {Number(product.customerPrice).toLocaleString()}
        </span>
        {product.inStock ? (
          <Badge variant="default" className="bg-green-600 dark:bg-green-700">In Stock</Badge>
        ) : (
          <Badge variant="destructive">Out of Stock</Badge>
        )}
      </CardFooter>
    </Card>
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">CCTV Products</h1>
            <p className="text-muted-foreground">Explore products from various brands</p>
          </div>
          <Button
            variant="outline"
            onClick={() => setLocation("/cart")}
            data-testid="button-go-to-cart"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Cart {cartCount > 0 && `(${cartCount})`}
          </Button>
        </div>

        {recentProducts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <h2 className="text-lg font-semibold">Recently Viewed</h2>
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
                  <div key={product.id} className="w-[200px] flex-shrink-0">
                    <ProductCard product={product} compact />
                  </div>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-products"
            />
          </div>
          <Select value={selectedBrand} onValueChange={setSelectedBrand}>
            <SelectTrigger className="w-full md:w-48" data-testid="select-brand">
              <SelectValue placeholder="All Brands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Brands</SelectItem>
              {brands.map(brand => (
                <SelectItem key={brand} value={brand!}>{brand}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full md:w-48" data-testid="select-category">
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

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredProducts && filteredProducts.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-lg">No products found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedProduct?.name}</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4">
              {selectedProduct.imageUrl ? (
                <img 
                  src={selectedProduct.imageUrl} 
                  alt={selectedProduct.name}
                  className="w-full h-64 object-cover rounded-md"
                />
              ) : (
                <div className="w-full h-64 bg-muted rounded-md flex items-center justify-center">
                  <Package className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
              <div className="flex gap-2 flex-wrap">
                {selectedProduct.brand && (
                  <Badge variant="secondary">{selectedProduct.brand}</Badge>
                )}
                {selectedProduct.category && (
                  <Badge variant="outline">{selectedProduct.category}</Badge>
                )}
                {selectedProduct.inStock ? (
                  <Badge variant="default" className="bg-green-600 dark:bg-green-700">In Stock</Badge>
                ) : (
                  <Badge variant="destructive">Out of Stock</Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                {selectedProduct.description || "No description available"}
              </p>
              <div className="flex items-center justify-between gap-4">
                <div className="text-2xl font-bold" data-testid="dialog-product-price">
                  Rs. {Number(selectedProduct.customerPrice).toLocaleString()}
                </div>
                <Button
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
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
