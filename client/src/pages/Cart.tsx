import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ShoppingCart, Trash2, Plus, Minus, ArrowLeft, ShoppingBag, Package, Truck, Shield, CreditCard } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

interface CartItem {
  id: number;
  userId: string;
  productId: number;
  quantity: number;
  product: Product;
}

export default function Cart() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const isPartner = user?.role === "provider";

  const { data: cartItems = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: number; quantity: number }) => {
      await apiRequest("PATCH", `/api/cart/${id}`, { quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/cart/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ description: "Item removed from cart" });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/cart");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ description: "Cart cleared" });
    },
  });

  const getPrice = (product: Product) => {
    return isPartner ? Number(product.partnerPrice) : Number(product.customerPrice);
  };

  const getOriginalPrice = (product: Product) => {
    return Number(product.customerPrice);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + getPrice(item.product) * item.quantity, 0);
  const originalTotal = cartItems.reduce((sum, item) => sum + getOriginalPrice(item.product) * item.quantity, 0);
  const savings = isPartner ? originalTotal - subtotal : 0;
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleQuantityChange = (id: number, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    if (newQty < 1) {
      removeItemMutation.mutate(id);
    } else {
      updateQuantityMutation.mutate({ id, quantity: newQty });
    }
  };

  const productsPath = user?.role === "provider" ? "/provider/products" : "/customer/products";

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-background border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation(productsPath)} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Shopping Cart</h1>
              {itemCount > 0 && (
                <Badge variant="secondary">{itemCount} items</Badge>
              )}
            </div>
          </div>
          {cartItems.length > 0 && (
            <Button
              variant="ghost"
              onClick={() => clearCartMutation.mutate()}
              disabled={clearCartMutation.isPending}
              data-testid="button-clear-cart"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Cart
            </Button>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {cartItems.length === 0 ? (
          <div className="max-w-md mx-auto">
            <Card className="p-8 text-center">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="h-10 w-10 text-muted-foreground" />
              </div>
              <h2 className="text-xl md:text-2xl font-bold mb-2">Your cart is empty</h2>
              <p className="text-muted-foreground mb-6">Looks like you haven't added any items to your cart yet.</p>
              <Button size="lg" onClick={() => setLocation(productsPath)} data-testid="button-browse-products">
                <Package className="w-5 h-5 mr-2" />
                Browse Products
              </Button>
            </Card>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <Card key={item.id} className="overflow-hidden" data-testid={`card-cart-item-${item.id}`}>
                  <CardContent className="p-0">
                    <div className="flex gap-4 p-4">
                      <div className="flex-shrink-0">
                        {item.product.imageUrl ? (
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="w-28 h-28 object-contain bg-white dark:bg-gray-100 rounded-lg p-2"
                          />
                        ) : (
                          <div className="w-28 h-28 bg-muted rounded-lg flex items-center justify-center">
                            <Package className="w-10 h-10 text-muted-foreground/50" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-lg line-clamp-1" data-testid={`text-product-name-${item.id}`}>
                              {item.product.name}
                            </h3>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {item.product.brand && (
                                <span className="text-xs text-muted-foreground">{item.product.brand}</span>
                              )}
                              {item.product.brand && item.product.category && (
                                <span className="text-xs text-muted-foreground">|</span>
                              )}
                              {item.product.category && (
                                <span className="text-xs text-muted-foreground">{item.product.category}</span>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItemMutation.mutate(item.id)}
                            disabled={removeItemMutation.isPending}
                            data-testid={`button-remove-${item.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>

                        <div className="flex items-end justify-between gap-4 pt-2">
                          <div className="space-y-1">
                            <div className="flex items-baseline gap-2">
                              <span className="text-xl font-bold" data-testid={`text-price-${item.id}`}>
                                Rs.{formatPrice(getPrice(item.product))}
                              </span>
                              {isPartner && (
                                <span className="text-sm text-muted-foreground line-through">
                                  Rs.{formatPrice(getOriginalPrice(item.product))}
                                </span>
                              )}
                            </div>
                            {isPartner && (
                              <Badge variant="secondary" className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                                Partner Price
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                              disabled={updateQuantityMutation.isPending}
                              data-testid={`button-decrease-${item.id}`}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-10 text-center font-semibold" data-testid={`text-quantity-${item.id}`}>
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                              disabled={updateQuantityMutation.isPending}
                              data-testid={`button-increase-${item.id}`}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="space-y-4">
              <Card className="sticky top-24">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Price Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Price ({itemCount} items)</span>
                    <span>Rs.{formatPrice(isPartner ? originalTotal : subtotal)}</span>
                  </div>
                  {isPartner && savings > 0 && (
                    <div className="flex justify-between text-green-600 dark:text-green-400">
                      <span>Partner Discount</span>
                      <span>- Rs.{formatPrice(savings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className="text-green-600 dark:text-green-400 font-medium">FREE</span>
                  </div>
                  <hr className="my-3" />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Amount</span>
                    <span data-testid="text-cart-total">Rs.{formatPrice(subtotal)}</span>
                  </div>
                  {isPartner && savings > 0 && (
                    <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                      You will save Rs.{formatPrice(savings)} on this order
                    </p>
                  )}
                </CardContent>
                <CardFooter className="flex-col gap-3">
                  <Button 
                    size="lg" 
                    className="w-full" 
                    onClick={() => setLocation("/checkout")} 
                    data-testid="button-checkout"
                  >
                    Proceed to Checkout
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => setLocation(productsPath)}
                  >
                    Continue Shopping
                  </Button>
                </CardFooter>
              </Card>

              <Card className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Truck className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    <span>Free delivery on all orders</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Shield className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    <span>Secure payment with CCAvenue</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
