import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowLeft, CreditCard, ShoppingCart } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useState, useRef, useEffect } from "react";
import type { Product } from "@shared/schema";

interface CartItem {
  id: number;
  userId: string;
  productId: number;
  quantity: number;
  product: Product;
}

interface Order {
  id: number;
  ccavenueOrderId: string;
  total: string;
}

interface PaymentInitData {
  gatewayUrl: string;
  accessCode: string;
  encRequest: string;
  orderId: number;
}

export default function Checkout() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const isPartner = user?.role === "provider";
  const formRef = useRef<HTMLFormElement>(null);

  const [billingName, setBillingName] = useState(user?.fullName || "");
  const [billingEmail, setBillingEmail] = useState(user?.email || "");
  const [billingPhone, setBillingPhone] = useState(user?.phoneNumber || "");
  const [billingAddress, setBillingAddress] = useState(user?.address || "");
  const [billingCity, setBillingCity] = useState(user?.city || "");
  const [billingState, setBillingState] = useState("Tamil Nadu");
  const [billingZip, setBillingZip] = useState(user?.pinCode || "");

  const [paymentData, setPaymentData] = useState<PaymentInitData | null>(null);

  const { data: cartItems = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
  });

  useEffect(() => {
    if (user) {
      if (user.fullName && !billingName) setBillingName(user.fullName);
      if (user.email && !billingEmail) setBillingEmail(user.email);
      if (user.phoneNumber && !billingPhone) setBillingPhone(user.phoneNumber);
      if (user.address && !billingAddress) setBillingAddress(user.address);
      if (user.city && !billingCity) setBillingCity(user.city);
      if (user.pinCode && !billingZip) setBillingZip(user.pinCode);
    }
  }, [user]);

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/checkout", {
        billingName,
        billingEmail,
        billingPhone,
        billingAddress,
        billingCity,
        billingState,
        billingZip,
      });
      return res.json() as Promise<Order>;
    },
    onSuccess: async (order) => {
      const paymentRes = await apiRequest("GET", `/api/payment/initiate/${order.id}`);
      const data = await paymentRes.json() as PaymentInitData;
      setPaymentData(data);
    },
    onError: (err: any) => {
      toast({
        variant: "destructive",
        description: err.message || "Checkout failed",
      });
    },
  });

  useEffect(() => {
    if (paymentData && formRef.current) {
      formRef.current.submit();
    }
  }, [paymentData]);

  const getPrice = (product: Product) => {
    return isPartner ? Number(product.partnerPrice) : Number(product.customerPrice);
  };

  const total = cartItems.reduce((sum, item) => sum + getPrice(item.product) * item.quantity, 0);

  const handleCheckout = () => {
    if (!billingName || !billingEmail || !billingPhone) {
      toast({
        variant: "destructive",
        description: "Please fill in all required fields",
      });
      return;
    }
    checkoutMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background gap-4">
        <ShoppingCart className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Your cart is empty</h2>
        <Button onClick={() => setLocation("/cart")} data-testid="button-go-to-cart">
          Go to Cart
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/cart")} data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <CreditCard className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold">Checkout</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Billing Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="billingName">Full Name *</Label>
                  <Input
                    id="billingName"
                    value={billingName}
                    onChange={(e) => setBillingName(e.target.value)}
                    placeholder="Enter your full name"
                    data-testid="input-billing-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingEmail">Email Address *</Label>
                  <Input
                    id="billingEmail"
                    type="email"
                    value={billingEmail}
                    onChange={(e) => setBillingEmail(e.target.value)}
                    placeholder="Enter your email"
                    data-testid="input-billing-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingPhone">Phone Number *</Label>
                  <Input
                    id="billingPhone"
                    value={billingPhone}
                    onChange={(e) => setBillingPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    data-testid="input-billing-phone"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingAddress">Address</Label>
                  <Input
                    id="billingAddress"
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                    placeholder="Enter your address"
                    data-testid="input-billing-address"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="billingCity">City</Label>
                    <Input
                      id="billingCity"
                      value={billingCity}
                      onChange={(e) => setBillingCity(e.target.value)}
                      placeholder="City"
                      data-testid="input-billing-city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="billingZip">PIN Code</Label>
                    <Input
                      id="billingZip"
                      value={billingZip}
                      onChange={(e) => setBillingZip(e.target.value)}
                      placeholder="PIN Code"
                      data-testid="input-billing-zip"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingState">State</Label>
                  <Input
                    id="billingState"
                    value={billingState}
                    onChange={(e) => setBillingState(e.target.value)}
                    placeholder="State"
                    data-testid="input-billing-state"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="truncate max-w-[60%]">
                      {item.product.name} x {item.quantity}
                    </span>
                    <span className="font-medium">
                      Rs. {(getPrice(item.product) * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
                <hr />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span data-testid="text-checkout-total">Rs. {total.toLocaleString()}</span>
                </div>
                {isPartner && (
                  <p className="text-xs text-muted-foreground">Partner pricing applied.</p>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={handleCheckout}
                  disabled={checkoutMutation.isPending}
                  data-testid="button-pay-now"
                >
                  {checkoutMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Pay Rs. {total.toLocaleString()}
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground text-center">
                  You will be redirected to CCAvenue payment gateway for secure payment processing.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {paymentData && (
        <form
          ref={formRef}
          method="POST"
          action={paymentData.gatewayUrl}
          style={{ display: "none" }}
        >
          <input type="hidden" name="encRequest" value={paymentData.encRequest} />
          <input type="hidden" name="access_code" value={paymentData.accessCode} />
        </form>
      )}
    </div>
  );
}
