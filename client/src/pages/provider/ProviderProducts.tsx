import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Search, Package, Loader2, ShoppingCart, Minus, Plus } from "lucide-react";
import type { Product } from "@shared/schema";
import { useLocation } from "wouter";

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
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: cartItems = [] } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
  });

  const brands = Array.from(new Set(products?.map(p => p.brand).filter(Boolean) || []));
  const categories = Array.from(new Set(products?.map(p => p.category).filter(Boolean) || []));

  const filteredProducts = products?.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = selectedBrand === "all" || product.brand === selectedBrand;
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesBrand && matchesCategory;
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

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">CCTV Products</h1>
            <p className="text-muted-foreground">Buy products at partner prices</p>
          </div>
          <Button
            variant={cartCount > 0 ? "default" : "outline"}
            onClick={() => setLocation("/cart")}
            data-testid="button-go-to-cart"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Cart {cartCount > 0 && `(${cartCount}) - Rs. ${cartTotal.toLocaleString()}`}
          </Button>
        </div>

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
            {filteredProducts.map(product => {
              const cartItem = getCartItem(product.id);
              const inCart = cartItem?.quantity || 0;
              return (
                <Card key={product.id} data-testid={`product-card-${product.id}`}>
                  <CardHeader className="pb-2">
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name}
                        className="w-full h-40 object-cover rounded-md mb-2"
                      />
                    ) : (
                      <div className="w-full h-40 bg-muted rounded-md flex items-center justify-center mb-2">
                        <Package className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base line-clamp-2">{product.name}</CardTitle>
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
                  <CardContent className="pb-2">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {product.description || "No description available"}
                    </p>
                  </CardContent>
                  <CardFooter className="flex flex-col gap-2">
                    <div className="flex items-center justify-between w-full gap-2">
                      <div>
                        <span className="text-lg font-bold text-green-600 dark:text-green-400" data-testid={`partner-price-${product.id}`}>
                          Rs. {Number(product.partnerPrice).toLocaleString()}
                        </span>
                        <span className="text-sm text-muted-foreground line-through ml-2">
                          Rs. {Number(product.customerPrice).toLocaleString()}
                        </span>
                      </div>
                      {product.inStock ? (
                        <Badge variant="default" className="bg-green-600 dark:bg-green-700">In Stock</Badge>
                      ) : (
                        <Badge variant="destructive">Out of Stock</Badge>
                      )}
                    </div>
                    {product.inStock && (
                      <div className="flex items-center justify-between w-full gap-2">
                        {inCart > 0 && cartItem ? (
                          <div className="flex items-center gap-2">
                            <Button 
                              size="icon" 
                              variant="outline"
                              onClick={() => updateQuantityMutation.mutate({ id: cartItem.id, quantity: inCart - 1 })}
                              disabled={updateQuantityMutation.isPending}
                              data-testid={`button-decrease-${product.id}`}
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="font-medium w-8 text-center">{inCart}</span>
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
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-lg">No products found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
