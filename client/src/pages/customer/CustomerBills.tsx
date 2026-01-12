import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Receipt, Clock, CheckCircle, Send, CreditCard } from "lucide-react";
import { format } from "date-fns";

type Bill = {
  id: number;
  leadId: number;
  providerId: number;
  partnerAmount: string;
  serviceChargePercent: string | null;
  serviceChargeAmount: string | null;
  totalAmount: string | null;
  description: string | null;
  status: string;
  sentAt: string | null;
  paidAt: string | null;
  paymentMethod: string | null;
  paymentReference: string | null;
  createdAt: string;
  providerName?: string;
};

export default function CustomerBills() {
  const { data: bills, isLoading } = useQuery<Bill[]>({
    queryKey: ["/api/bills"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Processing</Badge>;
      case "approved":
        return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "sent":
        return <Badge className="bg-yellow-100 text-yellow-800"><Send className="w-3 h-3 mr-1" />Payment Due</Badge>;
      case "paid":
        return <Badge className="bg-green-100 text-green-800"><CreditCard className="w-3 h-3 mr-1" />Paid</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Bills</h1>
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
                        <Receipt className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Bill #{bill.id}</span>
                        {getStatusBadge(bill.status)}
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
                        </p>
                      )}
                      {bill.paymentMethod && (
                        <p className="text-xs text-muted-foreground">
                          Payment Method: {bill.paymentMethod}
                          {bill.paymentReference && ` (Ref: ${bill.paymentReference})`}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Amount Due</p>
                      <p className="text-2xl font-bold">
                        ₹{parseFloat(bill.totalAmount || bill.partnerAmount).toLocaleString("en-IN")}
                      </p>
                      {bill.status === "sent" && (
                        <p className="text-sm text-yellow-600 mt-2">Payment pending</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
