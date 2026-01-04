import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, CreditCard, ShoppingCart, Package, Shield, CheckCircle, MapPin, User, Mail, Phone } from "lucide-react";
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
  sandbox?: boolean;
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
    if (paymentData) {
      if (paymentData.sandbox) {
        window.location.href = paymentData.gatewayUrl;
      } else if (formRef.current) {
        formRef.current.submit();
      }
    }
  }, [paymentData]);

  const getPrice = (product: Product) => {
    return isPartner ? Number(product.partnerPrice) : Number(product.customerPrice);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + getPrice(item.product) * item.quantity, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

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
    <div className="min-h-screen bg-muted/30">
      <header className="bg-background border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/cart")} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Secure Checkout</h1>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                <CheckCircle className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium">Cart</span>
            </div>
            <div className="w-12 h-0.5 bg-primary" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">2</div>
              <span className="text-sm font-medium">Checkout</span>
            </div>
            <div className="w-12 h-0.5 bg-muted" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-medium">3</div>
              <span className="text-sm text-muted-foreground">Payment</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="billingName" className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      Full Name *
                    </Label>
                    <Input
                      id="billingName"
                      value={billingName}
                      onChange={(e) => setBillingName(e.target.value)}
                      placeholder="Enter your full name"
                      className="h-11"
                      data-testid="input-billing-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="billingPhone" className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      Phone Number *
                    </Label>
                    <Input
                      id="billingPhone"
                      value={billingPhone}
                      onChange={(e) => setBillingPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="h-11"
                      data-testid="input-billing-phone"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingEmail" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    Email Address *
                  </Label>
                  <Input
                    id="billingEmail"
                    type="email"
                    value={billingEmail}
                    onChange={(e) => setBillingEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="h-11"
                    data-testid="input-billing-email"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="billingAddress">Street Address</Label>
                  <Input
                    id="billingAddress"
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                    placeholder="House/Flat no., Building, Street"
                    className="h-11"
                    data-testid="input-billing-address"
                  />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="billingCity">City</Label>
                    <Input
                      id="billingCity"
                      value={billingCity}
                      onChange={(e) => setBillingCity(e.target.value)}
                      placeholder="City"
                      className="h-11"
                      data-testid="input-billing-city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="billingState">State</Label>
                    <Input
                      id="billingState"
                      value={billingState}
                      onChange={(e) => setBillingState(e.target.value)}
                      placeholder="State"
                      className="h-11"
                      data-testid="input-billing-state"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="billingZip">PIN Code</Label>
                    <Input
                      id="billingZip"
                      value={billingZip}
                      onChange={(e) => setBillingZip(e.target.value)}
                      placeholder="6-digit PIN"
                      className="h-11"
                      data-testid="input-billing-zip"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="sticky top-40">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    Order Summary
                  </span>
                  <Badge variant="secondary">{itemCount} items</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="max-h-48 overflow-y-auto space-y-3 pr-2">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      {item.product.imageUrl ? (
                        <img 
                          src={item.product.imageUrl} 
                          alt={item.product.name}
                          className="w-12 h-12 object-contain bg-white dark:bg-gray-100 rounded p-1"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                          <Package className="w-6 h-6 text-muted-foreground/50" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-medium whitespace-nowrap">
                        Rs.{formatPrice(getPrice(item.product) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                
                <hr />
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>Rs.{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className="text-green-600 dark:text-green-400">FREE</span>
                  </div>
                  {isPartner && (
                    <p className="text-xs text-green-600 dark:text-green-400">Partner pricing applied</p>
                  )}
                </div>
                
                <hr />
                
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span data-testid="text-checkout-total">Rs.{formatPrice(subtotal)}</span>
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-3">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleCheckout}
                  disabled={checkoutMutation.isPending}
                  data-testid="button-pay-now"
                >
                  {checkoutMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Pay Rs.{formatPrice(subtotal)}
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium">Secure Payment</p>
                  <p className="text-xs text-muted-foreground">
                    Your payment is processed securely via CCAvenue
                  </p>
                </div>
              </div>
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
