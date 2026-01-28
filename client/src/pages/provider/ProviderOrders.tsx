import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  CreditCard,
  ChevronRight,
  ShoppingBag,
  Loader2,
  BadgePercent,
  MapPin,
  Phone,
  Mail,
  FileText
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Invoice } from "@/components/Invoice";
import { AppShell } from "@/components/AppShell";
import type { Order, OrderItem, Product } from "@shared/schema";

type OrderWithItems = Order & { items: (OrderItem & { product: Product })[] };

const statusConfig: Record<string, { label: string; icon: typeof Clock; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pending", icon: Clock, variant: "secondary" },
  confirmed: { label: "Confirmed", icon: CheckCircle2, variant: "default" },
  processing: { label: "Processing", icon: Package, variant: "default" },
  shipped: { label: "Shipped", icon: Truck, variant: "default" },
  delivered: { label: "Delivered", icon: CheckCircle2, variant: "default" },
  cancelled: { label: "Cancelled", icon: XCircle, variant: "destructive" },
};

const paymentStatusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Payment Pending", variant: "outline" },
  paid: { label: "Paid", variant: "default" },
  failed: { label: "Payment Failed", variant: "destructive" },
};

export default function ProviderOrders() {
  const [, setLocation] = useLocation();
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);

  const { data: orders = [], isLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  if (orders.length === 0) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <ShoppingBag className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No orders yet</h2>
          <p className="text-muted-foreground">Start shopping at partner prices to see your orders here</p>
          <Button onClick={() => setLocation("/provider/products")} data-testid="button-start-shopping">
            Browse Products
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
    <div className="container mx-auto py-4 md:py-6 px-4 max-w-4xl">
      <div className="mb-4 md:mb-6">
        <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
          <Package className="h-5 w-5 md:h-6 md:w-6" />
          My Orders
        </h1>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="secondary" className="gap-1">
            <BadgePercent className="h-3 w-3" />
            Partner Pricing Applied
          </Badge>
          <p className="text-muted-foreground">Track your equipment orders</p>
        </div>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const status = statusConfig[order.status] || statusConfig.pending;
          const StatusIcon = status.icon;
          const paymentStatus = paymentStatusConfig[order.paymentStatus || "pending"] || paymentStatusConfig.pending;

          return (
            <Card key={order.id} className="overflow-hidden" data-testid={`card-order-${order.id}`}>
              <CardHeader className="bg-muted/30 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base font-semibold">
                        Order #{order.id}
                      </CardTitle>
                      <Badge variant={status.variant} className="gap-1">
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Placed on {order.createdAt ? format(new Date(order.createdAt), "PPP") : "N/A"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={paymentStatus.variant} className="gap-1">
                      <CreditCard className="h-3 w-3" />
                      {paymentStatus.label}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  {order.items.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="h-12 w-12 bg-muted rounded-md flex items-center justify-center flex-shrink-0">
                        {item.product.imageUrl ? (
                          <img 
                            src={item.product.imageUrl} 
                            alt={item.product.name}
                            className="h-full w-full object-cover rounded-md"
                          />
                        ) : (
                          <Package className="h-6 w-6 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-green-600 dark:text-green-400">
                          Rs. {formatPrice(Number(item.product.partnerPrice) * item.quantity)}
                        </p>
                        {Number(item.product.customerPrice) > Number(item.product.partnerPrice) && (
                          <p className="text-xs text-muted-foreground line-through">
                            Rs. {formatPrice(Number(item.product.customerPrice) * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      +{order.items.length - 3} more item(s)
                    </p>
                  )}
                </div>

                <Separator className="my-4" />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Amount (Partner Price)</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">Rs. {formatPrice(Number(order.total))}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedOrder(order)}
                    data-testid={`button-view-order-${order.id}`}
                  >
                    View Details
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Order #{selectedOrder?.id}
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details" className="gap-2" data-testid="tab-order-details">
                  <Package className="h-4 w-4" />
                  Order Details
                </TabsTrigger>
                <TabsTrigger value="invoice" className="gap-2" data-testid="tab-invoice">
                  <FileText className="h-4 w-4" />
                  Invoice (GST)
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="mt-4">
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={statusConfig[selectedOrder.status]?.variant || "secondary"} className="gap-1">
                      {statusConfig[selectedOrder.status]?.label || selectedOrder.status}
                    </Badge>
                    <Badge variant={paymentStatusConfig[selectedOrder.paymentStatus || "pending"]?.variant || "outline"} className="gap-1">
                      <CreditCard className="h-3 w-3" />
                      {paymentStatusConfig[selectedOrder.paymentStatus || "pending"]?.label}
                    </Badge>
                    <Badge variant="secondary" className="gap-1">
                      <BadgePercent className="h-3 w-3" />
                      Partner Price
                    </Badge>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    Placed on {selectedOrder.createdAt ? format(new Date(selectedOrder.createdAt), "PPP 'at' p") : "N/A"}
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Shipping Address
                    </h3>
                    <div className="bg-muted/50 rounded-md p-3 space-y-1 text-sm">
                      <p className="font-medium">{selectedOrder.billingName}</p>
                      <p>{selectedOrder.billingAddress}</p>
                      <p>{selectedOrder.billingCity}, {selectedOrder.billingState} - {selectedOrder.billingZip}</p>
                      <div className="flex items-center gap-4 pt-2">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {selectedOrder.billingPhone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {selectedOrder.billingEmail}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-3">Order Items (Partner Pricing)</h3>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 bg-muted/30 rounded-md p-3">
                          <div className="h-14 w-14 bg-background rounded-md flex items-center justify-center flex-shrink-0">
                            {item.product.imageUrl ? (
                              <img 
                                src={item.product.imageUrl} 
                                alt={item.product.name}
                                className="h-full w-full object-cover rounded-md"
                              />
                            ) : (
                              <Package className="h-7 w-7 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{item.product.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Rs. {formatPrice(Number(item.product.partnerPrice))} x {item.quantity}
                            </p>
                            {Number(item.product.customerPrice) > Number(item.product.partnerPrice) && (
                              <p className="text-xs text-muted-foreground line-through">
                                Regular: Rs. {formatPrice(Number(item.product.customerPrice))}
                              </p>
                            )}
                          </div>
                          <p className="font-semibold text-green-600 dark:text-green-400">
                            Rs. {formatPrice(Number(item.product.partnerPrice) * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center">
                    <p className="text-lg font-semibold">Total (Partner Price)</p>
                    <p className="text-xl font-bold text-green-600 dark:text-green-400">Rs. {formatPrice(Number(selectedOrder.total))}</p>
                  </div>

                  {selectedOrder.ccavenueOrderId && (
                    <div className="text-xs text-muted-foreground">
                      Order Reference: {selectedOrder.ccavenueOrderId}
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="invoice" className="mt-4">
                <Invoice order={selectedOrder} isPartnerPricing={true} />
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
    </AppShell>
  );
}
