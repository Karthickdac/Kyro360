import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Package, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { useLocation, useSearch } from "wouter";
import type { Product, OrderItem, Order } from "@shared/schema";

interface OrderWithItems extends Order {
  items: (OrderItem & { product: Product })[];
}

export default function PaymentSuccess() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const orderId = params.get("orderId");

  const { data: order, isLoading, error } = useQuery<OrderWithItems>({
    queryKey: ["/api/orders", orderId],
    queryFn: async () => {
      const response = await fetch(`/api/orders/${orderId}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch order");
      return response.json();
    },
    enabled: !!orderId,
    retry: 2,
  });

  const getHomeRoute = () => {
    if (user?.role === "provider") return "/provider";
    if (user?.role === "admin") return "/admin";
    return "/customer";
  };

  const getProductsRoute = () => {
    if (user?.role === "provider") return "/provider/products";
    return "/customer/products";
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || (!order && orderId)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                <AlertCircle className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
            <CardTitle className="text-2xl" data-testid="text-order-loading-error">
              Order Confirmed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <p className="text-muted-foreground">
              Your payment was successful but we couldn't load your order details. 
              Your order has been placed and you can view it in your order history.
            </p>
            {orderId && (
              <p className="text-sm text-muted-foreground">
                Reference: <span className="font-mono">#{orderId}</span>
              </p>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button className="w-full" onClick={() => setLocation(getHomeRoute())} data-testid="button-go-home">
              Go to Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!orderId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <CardTitle className="text-2xl text-green-600 dark:text-green-400" data-testid="text-payment-success">
              Payment Successful!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <p className="text-muted-foreground">
              Thank you for your purchase. Your order has been confirmed.
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button className="w-full" onClick={() => setLocation(getHomeRoute())} data-testid="button-go-home">
              Go to Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setLocation(getProductsRoute())} data-testid="button-continue-shopping">
              Continue Shopping
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <CardTitle className="text-2xl text-green-600 dark:text-green-400" data-testid="text-payment-success">
            Payment Successful!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">
            Thank you for your purchase. Your order has been confirmed.
          </p>

          {order && (
            <div className="bg-muted/50 rounded-md p-4 text-left space-y-3">
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Order ID</span>
                <span className="font-mono font-semibold" data-testid="text-order-id">#{order.id}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Total</span>
                <span className="font-semibold" data-testid="text-order-total">Rs. {Number(order.total).toLocaleString()}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="default" className="bg-green-600 dark:bg-green-700">Confirmed</Badge>
              </div>
              
              {order.items && order.items.length > 0 && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground mb-2">Items ordered:</p>
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-2 text-sm">
                      <span>{item.product.name} x {item.quantity}</span>
                      <span>
                        Rs. {(Number(order.userType === "provider" ? item.product.partnerPrice : item.product.customerPrice) * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="bg-blue-50 dark:bg-blue-950 rounded-md p-4 flex items-start gap-3 text-left">
            <Package className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-blue-900 dark:text-blue-100">What's next?</p>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                You will receive an order confirmation email. Our team will contact you regarding delivery.
              </p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button className="w-full" onClick={() => setLocation(getHomeRoute())} data-testid="button-go-home">
            Go to Dashboard
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button variant="outline" className="w-full" onClick={() => setLocation(getProductsRoute())} data-testid="button-continue-shopping">
            Continue Shopping
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
