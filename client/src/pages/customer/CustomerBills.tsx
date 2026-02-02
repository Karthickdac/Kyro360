import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Receipt, Clock, CheckCircle, Send, CreditCard, Eye, FileText, Banknote } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

type LineItem = {
  name: string;
  quantity: number;
  rate: number;
  amount: number;
};

type Bill = {
  id: number;
  leadId: number;
  providerId: number;
  partnerAmount: string;
  serviceChargePercent: string | null;
  serviceChargeAmount: string | null;
  processingFee: string | null;
  totalAmount: string | null;
  description: string | null;
  itemsJson: string | null;
  status: string;
  sentAt: string | null;
  paidAt: string | null;
  paymentMethod: string | null;
  paymentReference: string | null;
  createdAt: string;
  providerName?: string;
};

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CustomerBills() {
  const { toast } = useToast();
  const [payingBillId, setPayingBillId] = useState<number | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const { data: bills, isLoading } = useQuery<Bill[]>({
    queryKey: ["/api/bills"],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (billId: number) => {
      return await apiRequest("POST", "/api/payments/create-order", { billId });
    },
    onError: (error: any) => {
      toast({ title: "Payment failed", description: error.message, variant: "destructive" });
      setPayingBillId(null);
    },
  });

  const verifyPaymentMutation = useMutation({
    mutationFn: async (data: { billId: number; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
      return await apiRequest("POST", "/api/payments/verify", data);
    },
    onSuccess: () => {
      toast({ title: "Payment successful", description: "Your payment has been processed" });
      queryClient.invalidateQueries({ queryKey: ["/api/bills"] });
      setPayingBillId(null);
    },
    onError: (error: any) => {
      toast({ title: "Payment verification failed", description: error.message, variant: "destructive" });
      setPayingBillId(null);
    },
  });

  const handlePayNow = async (billId: number, totalAmount: string) => {
    setPayingBillId(billId);
    try {
      const response = await createOrderMutation.mutateAsync(billId);
      const order = await response.json();

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Kyro 360",
        description: `Bill #${billId} Payment`,
        order_id: order.orderId,
        handler: function (response: any) {
          verifyPaymentMutation.mutate({
            billId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: function () {
            setPayingBillId(null);
          },
        },
        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error: any) {
      toast({ title: "Payment failed", description: error.message, variant: "destructive" });
      setPayingBillId(null);
    }
  };

  const getStatusBadge = (status: string, paymentMethod?: string | null) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Processing</Badge>;
      case "approved":
        return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "sent":
        return <Badge className="bg-yellow-100 text-yellow-800"><Send className="w-3 h-3 mr-1" />Payment Due</Badge>;
      case "paid":
        if (paymentMethod === "cash") {
          return <Badge className="bg-amber-100 text-amber-800"><Banknote className="w-3 h-3 mr-1" />Paid (Cash)</Badge>;
        }
        return <Badge className="bg-green-100 text-green-800"><CreditCard className="w-3 h-3 mr-1" />Paid</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const parseLineItems = (itemsJson: string | null): LineItem[] => {
    if (!itemsJson) return [];
    try {
      return JSON.parse(itemsJson);
    } catch {
      return [];
    }
  };

  const getDisplayAmount = (bill: Bill) => {
    if (bill.totalAmount) return parseFloat(bill.totalAmount);
    return parseFloat(bill.partnerAmount);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">My Bills</h1>
          <p className="text-muted-foreground">View your service bills and payment status</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : !bills?.length ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Receipt className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="font-medium">No bills yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Bills will appear here after service completion
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bills.map((bill) => (
              <Card key={bill.id} data-testid={`bill-${bill.id}`}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Invoice #{bill.id}</span>
                        {getStatusBadge(bill.status, bill.paymentMethod)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Service from: {bill.providerName || "Service Provider"}
                      </p>
                      <p className="text-sm text-muted-foreground">Lead #{bill.leadId}</p>
                      {bill.description && (
                        <p className="text-sm">{bill.description}</p>
                      )}
                      {bill.sentAt && (
                        <p className="text-xs text-muted-foreground">
                          Sent: {format(new Date(bill.sentAt), "dd MMM yyyy, hh:mm a")}
                        </p>
                      )}
                      {bill.paidAt && (
                        <p className="text-xs text-green-600">
                          Paid: {format(new Date(bill.paidAt), "dd MMM yyyy, hh:mm a")}
                          {bill.paymentMethod === "cash" && " (Cash to Provider)"}
                        </p>
                      )}
                    </div>
                    <div className="text-right space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {bill.status === "paid" ? "Amount Paid" : "Amount Due"}
                      </p>
                      <p className="text-2xl font-bold">
                        ₹{getDisplayAmount(bill).toLocaleString("en-IN")}
                      </p>
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedBill(bill);
                            setViewOpen(true);
                          }}
                          data-testid={`button-view-bill-${bill.id}`}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          View Details
                        </Button>
                        {bill.status === "sent" && (
                          <Button
                            onClick={() => handlePayNow(bill.id, bill.totalAmount || bill.partnerAmount)}
                            disabled={payingBillId === bill.id || createOrderMutation.isPending || verifyPaymentMutation.isPending}
                            data-testid={`button-pay-${bill.id}`}
                          >
                            {payingBillId === bill.id ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              <>
                                <CreditCard className="w-4 h-4 mr-2" />
                                Pay Now
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Invoice #{selectedBill?.id}
              </DialogTitle>
            </DialogHeader>
            {selectedBill && (
              <div className="space-y-4">
                <div className="bg-muted p-3 rounded-lg space-y-1">
                  <p className="font-medium">{selectedBill.providerName || "Service Provider"}</p>
                  <p className="text-sm text-muted-foreground">Lead #{selectedBill.leadId}</p>
                  {selectedBill.sentAt && (
                    <p className="text-xs text-muted-foreground">
                      Date: {format(new Date(selectedBill.sentAt), "dd MMM yyyy")}
                    </p>
                  )}
                </div>

                {selectedBill.itemsJson && parseLineItems(selectedBill.itemsJson).length > 0 ? (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="grid grid-cols-12 gap-2 p-2 bg-muted text-sm font-medium">
                      <div className="col-span-6">Item</div>
                      <div className="col-span-2 text-center">Qty</div>
                      <div className="col-span-2 text-right">Rate</div>
                      <div className="col-span-2 text-right">Amount</div>
                    </div>
                    {parseLineItems(selectedBill.itemsJson).map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 p-2 border-t text-sm">
                        <div className="col-span-6">{item.name}</div>
                        <div className="col-span-2 text-center">{item.quantity}</div>
                        <div className="col-span-2 text-right">₹{item.rate.toLocaleString("en-IN")}</div>
                        <div className="col-span-2 text-right">₹{item.amount.toLocaleString("en-IN")}</div>
                      </div>
                    ))}
                  </div>
                ) : selectedBill.description ? (
                  <div className="border rounded-lg p-3">
                    <p className="text-sm font-medium">Work Description</p>
                    <p className="text-sm text-muted-foreground">{selectedBill.description}</p>
                  </div>
                ) : null}

                <div className="border-t pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{parseFloat(selectedBill.partnerAmount).toLocaleString("en-IN")}</span>
                  </div>
                  {selectedBill.serviceChargeAmount && parseFloat(selectedBill.serviceChargeAmount) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Service Charge ({selectedBill.serviceChargePercent || "0"}%)
                      </span>
                      <span>₹{parseFloat(selectedBill.serviceChargeAmount).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  {selectedBill.processingFee && parseFloat(selectedBill.processingFee) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Processing Fee</span>
                      <span>₹{parseFloat(selectedBill.processingFee).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total</span>
                    <span>₹{getDisplayAmount(selectedBill).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {selectedBill.status === "paid" && selectedBill.paymentReference && (
                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-sm">
                    <p className="font-medium text-green-700 dark:text-green-400">Payment Received</p>
                    <p className="text-muted-foreground">Reference: {selectedBill.paymentReference}</p>
                    {selectedBill.paidAt && (
                      <p className="text-muted-foreground">
                        Date: {format(new Date(selectedBill.paidAt), "dd MMM yyyy, hh:mm a")}
                      </p>
                    )}
                  </div>
                )}

                {selectedBill.status === "sent" && (
                  <Button
                    className="w-full"
                    onClick={() => {
                      setViewOpen(false);
                      handlePayNow(selectedBill.id, selectedBill.totalAmount || selectedBill.partnerAmount);
                    }}
                    disabled={payingBillId === selectedBill.id}
                    data-testid="button-pay-from-dialog"
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay ₹{getDisplayAmount(selectedBill).toLocaleString("en-IN")}
                  </Button>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
