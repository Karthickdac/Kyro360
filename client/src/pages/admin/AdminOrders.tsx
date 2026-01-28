import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  CreditCard,
  Search,
  Filter,
  Printer,
  Eye,
  Loader2,
  ChevronDown,
  RefreshCw,
  FileText,
  MapPin
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Invoice } from "@/components/Invoice";
import { ShippingLabel } from "@/components/ShippingLabel";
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
  pending: { label: "Pending", variant: "outline" },
  paid: { label: "Paid", variant: "default" },
  failed: { label: "Failed", variant: "destructive" },
};

const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["pending", "paid", "failed"];

export default function AdminOrders() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [showDispatchSlip, setShowDispatchSlip] = useState(false);

  const { data: orders = [], isLoading, refetch } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/admin/orders"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: number; status: string }) => {
      const res = await apiRequest("PATCH", `/api/admin/orders/${orderId}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({ description: "Order status updated successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to update status" });
    },
  });

  const updatePaymentMutation = useMutation({
    mutationFn: async ({ orderId, paymentStatus }: { orderId: number; paymentStatus: string }) => {
      const res = await apiRequest("PATCH", `/api/admin/orders/${orderId}/payment`, { paymentStatus });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({ description: "Payment status updated successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to update payment status" });
    },
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.id.toString().includes(searchQuery) ||
      order.billingName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.billingPhone?.includes(searchQuery) ||
      order.ccavenueOrderId?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesPayment = paymentFilter === "all" || order.paymentStatus === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  const handlePrintDispatchSlip = (order: OrderWithItems) => {
    setSelectedOrder(order);
    setShowDispatchSlip(true);
  };

  const printSlip = () => {
    window.print();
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

  return (
    <AppShell>
    <div className="p-4 md:p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
            <Package className="h-5 w-5 md:h-6 md:w-6" />
            Order Management
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage and process customer orders</p>
        </div>
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-orders" className="w-full sm:w-auto">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-4">
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by order ID, name, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-orders"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[150px]" data-testid="select-status-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{statusConfig[s]?.label || s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="w-full sm:w-[150px]" data-testid="select-payment-filter">
                  <CreditCard className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Payment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payments</SelectItem>
                  {PAYMENT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{paymentStatusConfig[s]?.label || s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No orders found</p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            const status = statusConfig[order.status] || statusConfig.pending;
            const StatusIcon = status.icon;
            const paymentStatus = paymentStatusConfig[order.paymentStatus || "pending"] || paymentStatusConfig.pending;

            return (
              <Card key={order.id} data-testid={`card-admin-order-${order.id}`}>
                <CardHeader className="pb-3">
                  <div className="space-y-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-base">Order #{order.id}</CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {order.createdAt ? format(new Date(order.createdAt), "PPP 'at' p") : "N/A"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePrintDispatchSlip(order)}
                          data-testid={`button-print-slip-${order.id}`}
                          className="flex-1 sm:flex-none"
                        >
                          <Printer className="h-4 w-4 mr-1" />
                          <span className="hidden sm:inline">Dispatch Slip</span>
                          <span className="sm:hidden">Print</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                          data-testid={`button-view-order-${order.id}`}
                          className="flex-1 sm:flex-none"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Details
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant={status.variant} className="gap-1">
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                      <Badge variant={paymentStatus.variant} className="gap-1">
                        <CreditCard className="h-3 w-3" />
                        {paymentStatus.label}
                      </Badge>
                      <Badge variant="outline">{order.userType}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Customer</p>
                      <p className="font-medium">{order.billingName}</p>
                      <p className="text-sm text-muted-foreground">{order.billingPhone}</p>
                      <p className="text-sm text-muted-foreground">{order.billingEmail}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Shipping Address</p>
                      <p className="text-sm">
                        {order.billingAddress || "N/A"}
                        {order.billingCity && `, ${order.billingCity}`}
                        {order.billingState && `, ${order.billingState}`}
                        {order.billingZip && ` - ${order.billingZip}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Items ({order.items.length})</p>
                      <div className="space-y-1">
                        {order.items.slice(0, 2).map((item) => (
                          <p key={item.id} className="text-sm truncate">
                            {item.quantity}x {item.product.name}
                          </p>
                        ))}
                        {order.items.length > 2 && (
                          <p className="text-xs text-muted-foreground">+{order.items.length - 2} more</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Order Total</p>
                      <p className="text-lg font-bold">Rs. {formatPrice(Number(order.total))}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" data-testid={`button-update-status-${order.id}`}>
                            Update Status
                            <ChevronDown className="h-4 w-4 ml-1" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          {ORDER_STATUSES.map((s) => (
                            <DropdownMenuItem
                              key={s}
                              onClick={() => updateStatusMutation.mutate({ orderId: order.id, status: s })}
                              data-testid={`menu-status-${s}-${order.id}`}
                            >
                              {statusConfig[s]?.label || s}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" data-testid={`button-update-payment-${order.id}`}>
                            Payment
                            <ChevronDown className="h-4 w-4 ml-1" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          {PAYMENT_STATUSES.map((s) => (
                            <DropdownMenuItem
                              key={s}
                              onClick={() => updatePaymentMutation.mutate({ orderId: order.id, paymentStatus: s })}
                              data-testid={`menu-payment-${s}-${order.id}`}
                            >
                              {paymentStatusConfig[s]?.label || s}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <Dialog open={!!selectedOrder && !showDispatchSlip} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.id}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details" className="gap-2" data-testid="tab-admin-order-details">
                  <Package className="h-4 w-4" />
                  Details
                </TabsTrigger>
                <TabsTrigger value="invoice" className="gap-2" data-testid="tab-admin-invoice">
                  <FileText className="h-4 w-4" />
                  Invoice (GST)
                </TabsTrigger>
                <TabsTrigger value="shipping" className="gap-2" data-testid="tab-admin-shipping">
                  <MapPin className="h-4 w-4" />
                  Shipping Label
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="mt-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Order Status</p>
                      <Badge variant={statusConfig[selectedOrder.status]?.variant || "secondary"}>
                        {statusConfig[selectedOrder.status]?.label || selectedOrder.status}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Payment Status</p>
                      <Badge variant={paymentStatusConfig[selectedOrder.paymentStatus || "pending"]?.variant || "outline"}>
                        {paymentStatusConfig[selectedOrder.paymentStatus || "pending"]?.label || selectedOrder.paymentStatus}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Order ID</p>
                      <p>{selectedOrder.ccavenueOrderId}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Payment Method</p>
                      <p>{selectedOrder.paymentMethod || "N/A"}</p>
                    </div>
                    {selectedOrder.ccavenueTrackingId && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Tracking ID</p>
                        <p>{selectedOrder.ccavenueTrackingId}</p>
                      </div>
                    )}
                    {selectedOrder.ccavenueBankRefNo && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Bank Ref No</p>
                        <p>{selectedOrder.ccavenueBankRefNo}</p>
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Customer Information</p>
                    <div className="bg-muted/50 rounded-md p-3 space-y-1">
                      <p><strong>Name:</strong> {selectedOrder.billingName}</p>
                      <p><strong>Phone:</strong> {selectedOrder.billingPhone}</p>
                      <p><strong>Email:</strong> {selectedOrder.billingEmail}</p>
                      <p><strong>Address:</strong> {selectedOrder.billingAddress || "N/A"}</p>
                      <p><strong>City:</strong> {selectedOrder.billingCity || "N/A"}</p>
                      <p><strong>State:</strong> {selectedOrder.billingState || "N/A"}</p>
                      <p><strong>PIN:</strong> {selectedOrder.billingZip || "N/A"}</p>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Order Items</p>
                    <div className="space-y-2">
                      {selectedOrder.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between bg-muted/50 rounded-md p-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-background rounded flex items-center justify-center">
                              {item.product.imageUrl ? (
                                <img src={item.product.imageUrl} alt={item.product.name} className="h-full w-full object-cover rounded" />
                              ) : (
                                <Package className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium">{item.product.name}</p>
                              <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                            </div>
                          </div>
                          <p className="font-medium">
                            Rs. {formatPrice(Number(selectedOrder.userType === "provider" ? item.product.partnerPrice : item.product.customerPrice) * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center">
                    <p className="text-lg font-bold">Total</p>
                    <p className="text-xl font-bold">Rs. {formatPrice(Number(selectedOrder.total))}</p>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="invoice" className="mt-4">
                <Invoice order={selectedOrder} isPartnerPricing={selectedOrder.userType === "provider"} />
              </TabsContent>
              
              <TabsContent value="shipping" className="mt-4">
                <ShippingLabel order={selectedOrder} />
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showDispatchSlip} onOpenChange={() => { setShowDispatchSlip(false); setSelectedOrder(null); }}>
        <DialogContent className="max-w-2xl print:max-w-full print:m-0 print:p-0">
          <DialogHeader className="print:hidden">
            <DialogTitle>Dispatch Slip</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 print:p-8" id="dispatch-slip">
              <style>{`
                @media print {
                  body * { visibility: hidden; }
                  #dispatch-slip, #dispatch-slip * { visibility: visible; }
                  #dispatch-slip { position: absolute; left: 0; top: 0; width: 100%; }
                  .print-hidden { display: none !important; }
                }
              `}</style>
              
              <div className="text-center border-b pb-4">
                <h2 className="text-xl font-bold">KYRO 360</h2>
                <p className="text-sm text-muted-foreground">CCTV Services & Products</p>
              </div>

              <div className="text-center">
                <h3 className="text-lg font-semibold">DISPATCH SLIP</h3>
                <p className="text-sm">Order #{selectedOrder.id}</p>
                <p className="text-sm text-muted-foreground">
                  Date: {selectedOrder.createdAt ? format(new Date(selectedOrder.createdAt), "PPP") : "N/A"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border rounded-md p-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">SHIP TO:</p>
                  <p className="font-semibold">{selectedOrder.billingName}</p>
                  <p className="text-sm">{selectedOrder.billingAddress}</p>
                  <p className="text-sm">{selectedOrder.billingCity}, {selectedOrder.billingState}</p>
                  <p className="text-sm">PIN: {selectedOrder.billingZip}</p>
                  <p className="text-sm">Phone: {selectedOrder.billingPhone}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-muted-foreground">ORDER INFO:</p>
                  <p className="text-sm">Order ID: {selectedOrder.ccavenueOrderId}</p>
                  <p className="text-sm">Type: {selectedOrder.userType}</p>
                  <p className="text-sm">Payment: {paymentStatusConfig[selectedOrder.paymentStatus || "pending"]?.label}</p>
                </div>
              </div>

              <table className="w-full border-collapse border">
                <thead>
                  <tr className="bg-muted">
                    <th className="border p-2 text-left text-sm">S.No</th>
                    <th className="border p-2 text-left text-sm">Item</th>
                    <th className="border p-2 text-center text-sm">Qty</th>
                    <th className="border p-2 text-right text-sm">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item, index) => (
                    <tr key={item.id}>
                      <td className="border p-2 text-sm">{index + 1}</td>
                      <td className="border p-2 text-sm">{item.product.name}</td>
                      <td className="border p-2 text-center text-sm">{item.quantity}</td>
                      <td className="border p-2 text-right text-sm">
                        Rs. {formatPrice(Number(selectedOrder.userType === "provider" ? item.product.partnerPrice : item.product.customerPrice) * item.quantity)}
                      </td>
                    </tr>
                  ))}
                  <tr className="font-bold">
                    <td className="border p-2" colSpan={3}>Total</td>
                    <td className="border p-2 text-right">Rs. {formatPrice(Number(selectedOrder.total))}</td>
                  </tr>
                </tbody>
              </table>

              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t">
                <div className="text-center">
                  <div className="border-t border-dashed pt-2 mt-8">
                    <p className="text-sm">Packed By</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-dashed pt-2 mt-8">
                    <p className="text-sm">Received By</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-center print-hidden pt-4">
                <Button onClick={printSlip} data-testid="button-print">
                  <Printer className="h-4 w-4 mr-2" />
                  Print Slip
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
    </AppShell>
  );
}
