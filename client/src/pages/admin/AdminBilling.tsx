import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, Receipt, Clock, CheckCircle, Send, CreditCard, XCircle, ArrowRight, Wallet, Settings, Eye, FileText } from "lucide-react";
import { format } from "date-fns";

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
  customerId: string;
  partnerAmount: string;
  serviceChargePercent: string | null;
  serviceChargeAmount: string | null;
  processingFee: string | null;
  totalAmount: string | null;
  description: string | null;
  itemsJson: string | null;
  status: string;
  createdAt: string;
  providerName?: string;
  customerName?: string;
  customerPhone?: string;
};

type PayoutRequest = {
  id: number;
  walletId: number;
  providerId: number;
  amount: string;
  status: string;
  paymentMethod: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;
  bankIfsc: string | null;
  upiId: string | null;
  transactionReference: string | null;
  rejectionReason: string | null;
  createdAt: string;
  providerName?: string;
};

type BillingSetting = {
  id: number;
  settingKey: string;
  settingValue: string;
  settingLabel: string | null;
  settingDescription: string | null;
  isActive: boolean | null;
};

export default function AdminBilling() {
  const { toast } = useToast();
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [viewingBill, setViewingBill] = useState<Bill | null>(null);
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);
  const [paymentInfo, setPaymentInfo] = useState({ method: "", reference: "" });
  const [payoutAction, setPayoutAction] = useState<{ action: string; reference: string; reason: string }>({
    action: "",
    reference: "",
    reason: "",
  });
  const [editingSetting, setEditingSetting] = useState<{ key: string; value: string } | null>(null);

  const parseLineItems = (itemsJson: string | null): LineItem[] => {
    if (!itemsJson) return [];
    try {
      return JSON.parse(itemsJson);
    } catch {
      return [];
    }
  };

  const { data: bills, isLoading: billsLoading } = useQuery<Bill[]>({
    queryKey: ["/api/bills"],
  });

  const { data: payouts, isLoading: payoutsLoading } = useQuery<PayoutRequest[]>({
    queryKey: ["/api/admin/payouts"],
  });

  const { data: billingSettings, isLoading: settingsLoading } = useQuery<BillingSetting[]>({
    queryKey: ["/api/admin/billing-settings"],
  });

  const approveBillMutation = useMutation({
    mutationFn: async (billId: number) => {
      return await apiRequest("PATCH", `/api/bills/${billId}/approve`);
    },
    onSuccess: () => {
      toast({ title: "Bill approved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/bills"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to approve bill", description: error.message, variant: "destructive" });
    },
  });

  const sendBillMutation = useMutation({
    mutationFn: async (billId: number) => {
      return await apiRequest("PATCH", `/api/bills/${billId}/send`);
    },
    onSuccess: () => {
      toast({ title: "Bill marked as sent" });
      queryClient.invalidateQueries({ queryKey: ["/api/bills"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to send bill", description: error.message, variant: "destructive" });
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: async ({ billId, data }: { billId: number; data: any }) => {
      return await apiRequest("PATCH", `/api/bills/${billId}/mark-paid`, data);
    },
    onSuccess: () => {
      toast({ title: "Bill marked as paid and wallet credited" });
      setSelectedBill(null);
      queryClient.invalidateQueries({ queryKey: ["/api/bills"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to mark bill as paid", description: error.message, variant: "destructive" });
    },
  });

  const processPayoutMutation = useMutation({
    mutationFn: async ({ payoutId, data }: { payoutId: number; data: any }) => {
      return await apiRequest("PATCH", `/api/admin/payouts/${payoutId}`, data);
    },
    onSuccess: () => {
      toast({ title: "Payout processed successfully" });
      setSelectedPayout(null);
      setPayoutAction({ action: "", reference: "", reason: "" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payouts"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to process payout", description: error.message, variant: "destructive" });
    },
  });

  const updateSettingMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: number }) => {
      return await apiRequest("PATCH", `/api/admin/billing-settings/${key}`, { value });
    },
    onSuccess: () => {
      toast({ title: "Setting updated successfully" });
      setEditingSetting(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing-settings"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to update setting", description: error.message, variant: "destructive" });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "approved":
        return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "sent":
        return <Badge className="bg-purple-100 text-purple-800"><Send className="w-3 h-3 mr-1" />Sent</Badge>;
      case "paid":
        return <Badge className="bg-green-100 text-green-800"><CreditCard className="w-3 h-3 mr-1" />Paid</Badge>;
      case "completed":
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const pendingBills = bills?.filter(b => b.status === "pending") || [];
  const approvedBills = bills?.filter(b => b.status === "approved") || [];
  const sentBills = bills?.filter(b => b.status === "sent") || [];
  const paidBills = bills?.filter(b => b.status === "paid") || [];
  const pendingPayouts = payouts?.filter(p => p.status === "pending") || [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Billing & Payouts</h1>
          <p className="text-muted-foreground">Manage partner bills and payout requests</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-lg md:text-2xl font-bold text-yellow-600">{pendingBills.length}</p>
              <p className="text-xs md:text-sm text-muted-foreground">Pending Review</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-lg md:text-2xl font-bold text-blue-600">{approvedBills.length}</p>
              <p className="text-xs md:text-sm text-muted-foreground">Approved</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-lg md:text-2xl font-bold text-purple-600">{sentBills.length}</p>
              <p className="text-xs md:text-sm text-muted-foreground">Awaiting Payment</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-lg md:text-2xl font-bold text-orange-600">{pendingPayouts.length}</p>
              <p className="text-xs md:text-sm text-muted-foreground">Payout Requests</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="bills">
          <TabsList>
            <TabsTrigger value="bills" data-testid="tab-bills">Bills ({bills?.length || 0})</TabsTrigger>
            <TabsTrigger value="payouts" data-testid="tab-payouts">Payouts ({payouts?.length || 0})</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="bills" className="mt-4">
            {billsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : !bills?.length ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Receipt className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No bills submitted yet</p>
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
                          <p className="text-sm">
                            <span className="font-medium">Provider:</span> {bill.providerName || "Unknown"}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Customer:</span> {bill.customerName || "Unknown"} ({bill.customerPhone})
                          </p>
                          <p className="text-sm text-muted-foreground">Lead #{bill.leadId}</p>
                          {bill.description && (
                            <p className="text-sm text-muted-foreground">{bill.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Submitted: {format(new Date(bill.createdAt), "dd MMM yyyy, hh:mm a")}
                          </p>
                        </div>
                        <div className="text-right space-y-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Partner Amount</p>
                            <p className="text-lg font-bold">₹{parseFloat(bill.partnerAmount).toLocaleString("en-IN")}</p>
                          </div>
                          {bill.totalAmount && (
                            <div>
                              <p className="text-sm text-muted-foreground">Total (incl. 5% charge)</p>
                              <p className="text-lg font-bold text-primary">₹{parseFloat(bill.totalAmount).toLocaleString("en-IN")}</p>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2 justify-end">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setViewingBill(bill)}
                              data-testid={`button-view-${bill.id}`}
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              Details
                            </Button>
                            {bill.status === "pending" && (
                              <Button
                                size="sm"
                                onClick={() => approveBillMutation.mutate(bill.id)}
                                disabled={approveBillMutation.isPending}
                                data-testid={`button-approve-${bill.id}`}
                              >
                                {approveBillMutation.isPending && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                Approve
                              </Button>
                            )}
                            {bill.status === "approved" && (
                              <Button
                                size="sm"
                                onClick={() => sendBillMutation.mutate(bill.id)}
                                disabled={sendBillMutation.isPending}
                                data-testid={`button-send-${bill.id}`}
                              >
                                <Send className="w-3 h-3 mr-1" />
                                Send to Customer
                              </Button>
                            )}
                            {bill.status === "sent" && (
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => setSelectedBill(bill)}
                                data-testid={`button-mark-paid-${bill.id}`}
                              >
                                <CreditCard className="w-3 h-3 mr-1" />
                                Mark Paid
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
          </TabsContent>

          <TabsContent value="payouts" className="mt-4">
            {payoutsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : !payouts?.length ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Wallet className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No payout requests yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {payouts.map((payout) => (
                  <Card key={payout.id} data-testid={`payout-${payout.id}`}>
                    <CardContent className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Wallet className="w-4 h-4 text-muted-foreground" />
                            <span className="font-medium">Payout #{payout.id}</span>
                            {getStatusBadge(payout.status)}
                          </div>
                          <p className="text-sm">
                            <span className="font-medium">Provider:</span> {payout.providerName || "Unknown"}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Method:</span> {payout.paymentMethod === "bank_transfer" ? "Bank Transfer" : "UPI"}
                          </p>
                          {payout.paymentMethod === "bank_transfer" ? (
                            <div className="text-sm text-muted-foreground">
                              <p>Account: {payout.bankAccountName}</p>
                              <p>A/C: {payout.bankAccountNumber}</p>
                              <p>IFSC: {payout.bankIfsc}</p>
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground">UPI: {payout.upiId}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Requested: {format(new Date(payout.createdAt), "dd MMM yyyy, hh:mm a")}
                          </p>
                          {payout.transactionReference && (
                            <p className="text-sm text-green-600">Ref: {payout.transactionReference}</p>
                          )}
                          {payout.rejectionReason && (
                            <p className="text-sm text-red-600">Reason: {payout.rejectionReason}</p>
                          )}
                        </div>
                        <div className="text-right space-y-2">
                          <p className="text-2xl font-bold">₹{parseFloat(payout.amount).toLocaleString("en-IN")}</p>
                          {payout.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => setSelectedPayout(payout)}
                              data-testid={`button-process-${payout.id}`}
                            >
                              <ArrowRight className="w-3 h-3 mr-1" />
                              Process
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="settings" className="mt-4">
            {settingsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Billing Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <p className="text-muted-foreground">
                    Configure service charges applied when approving partner bills
                  </p>
                  {billingSettings?.map((setting) => (
                    <div key={setting.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`setting-${setting.settingKey}`}>
                      <div>
                        <p className="font-medium">{setting.settingLabel || setting.settingKey}</p>
                        {setting.settingDescription && (
                          <p className="text-sm text-muted-foreground">{setting.settingDescription}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {editingSetting?.key === setting.settingKey ? (
                          <>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              className="w-24"
                              value={editingSetting.value}
                              onChange={(e) => setEditingSetting({ ...editingSetting, value: e.target.value })}
                              data-testid={`input-${setting.settingKey}`}
                            />
                            <Button
                              size="sm"
                              onClick={() => {
                                updateSettingMutation.mutate({
                                  key: setting.settingKey,
                                  value: parseFloat(editingSetting.value),
                                });
                              }}
                              disabled={updateSettingMutation.isPending}
                              data-testid={`button-save-${setting.settingKey}`}
                            >
                              {updateSettingMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Save"
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingSetting(null)}
                              data-testid={`button-cancel-${setting.settingKey}`}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <>
                            <span className="text-2xl font-bold">
                              {setting.settingKey === "processing_fee" ? "₹" : ""}
                              {parseFloat(setting.settingValue).toLocaleString("en-IN")}
                              {setting.settingKey === "service_charge_percent" ? "%" : ""}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingSetting({ key: setting.settingKey, value: setting.settingValue })}
                              data-testid={`button-edit-${setting.settingKey}`}
                            >
                              Edit
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      <strong>How it works:</strong> When you approve a partner's bill, the service charge percentage is applied to the partner amount. 
                      The processing fee (if any) is added to the final total. Example: For a ₹10,000 partner amount with 5% service charge and ₹0 processing fee, 
                      the customer pays ₹10,500 (₹10,000 + ₹500 service charge).
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        <Dialog open={!!selectedBill} onOpenChange={() => setSelectedBill(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Mark Bill as Paid</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold">
                  ₹{parseFloat(selectedBill?.totalAmount || "0").toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Partner will receive</p>
                <p className="text-xl font-bold text-green-600">
                  ₹{parseFloat(selectedBill?.partnerAmount || "0").toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Input
                  id="paymentMethod"
                  placeholder="e.g., UPI, Cash, Bank Transfer"
                  value={paymentInfo.method}
                  onChange={(e) => setPaymentInfo({ ...paymentInfo, method: e.target.value })}
                  data-testid="input-payment-method"
                />
              </div>
              <div>
                <Label htmlFor="paymentReference">Payment Reference (Optional)</Label>
                <Input
                  id="paymentReference"
                  placeholder="Transaction ID or reference"
                  value={paymentInfo.reference}
                  onChange={(e) => setPaymentInfo({ ...paymentInfo, reference: e.target.value })}
                  data-testid="input-payment-reference"
                />
              </div>
              <Button
                onClick={() => {
                  if (selectedBill) {
                    markPaidMutation.mutate({
                      billId: selectedBill.id,
                      data: {
                        paymentMethod: paymentInfo.method || undefined,
                        paymentReference: paymentInfo.reference || undefined,
                      },
                    });
                  }
                }}
                disabled={markPaidMutation.isPending}
                className="w-full"
                data-testid="button-confirm-payment"
              >
                {markPaidMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Confirm Payment & Credit Wallet
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={!!selectedPayout} onOpenChange={() => setSelectedPayout(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Process Payout Request</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <p className="text-sm text-muted-foreground">Provider</p>
                <p className="font-medium">{selectedPayout?.providerName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="text-2xl font-bold">
                  ₹{parseFloat(selectedPayout?.amount || "0").toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment Details</p>
                {selectedPayout?.paymentMethod === "bank_transfer" ? (
                  <div className="text-sm bg-muted p-2 rounded">
                    <p>Name: {selectedPayout.bankAccountName}</p>
                    <p>A/C: {selectedPayout.bankAccountNumber}</p>
                    <p>IFSC: {selectedPayout.bankIfsc}</p>
                  </div>
                ) : (
                  <p className="text-sm bg-muted p-2 rounded">UPI: {selectedPayout?.upiId}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="default"
                  className="flex-1"
                  onClick={() => setPayoutAction({ ...payoutAction, action: "approve" })}
                  data-testid="button-approve-payout"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => setPayoutAction({ ...payoutAction, action: "reject" })}
                  data-testid="button-reject-payout"
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Reject
                </Button>
              </div>

              {payoutAction.action === "approve" && (
                <div>
                  <Label htmlFor="txnRef">Transaction Reference</Label>
                  <Input
                    id="txnRef"
                    placeholder="Enter transaction reference"
                    value={payoutAction.reference}
                    onChange={(e) => setPayoutAction({ ...payoutAction, reference: e.target.value })}
                    data-testid="input-txn-reference"
                  />
                  <Button
                    onClick={() => {
                      if (selectedPayout) {
                        processPayoutMutation.mutate({
                          payoutId: selectedPayout.id,
                          data: {
                            action: "approve",
                            transactionReference: payoutAction.reference,
                          },
                        });
                      }
                    }}
                    disabled={processPayoutMutation.isPending || !payoutAction.reference}
                    className="w-full mt-2"
                    data-testid="button-confirm-approve"
                  >
                    {processPayoutMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Confirm Approval
                  </Button>
                </div>
              )}

              {payoutAction.action === "reject" && (
                <div>
                  <Label htmlFor="rejectReason">Rejection Reason</Label>
                  <Input
                    id="rejectReason"
                    placeholder="Enter reason for rejection"
                    value={payoutAction.reason}
                    onChange={(e) => setPayoutAction({ ...payoutAction, reason: e.target.value })}
                    data-testid="input-reject-reason"
                  />
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (selectedPayout) {
                        processPayoutMutation.mutate({
                          payoutId: selectedPayout.id,
                          data: {
                            action: "reject",
                            rejectionReason: payoutAction.reason,
                          },
                        });
                      }
                    }}
                    disabled={processPayoutMutation.isPending || !payoutAction.reason}
                    className="w-full mt-2"
                    data-testid="button-confirm-reject"
                  >
                    {processPayoutMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Confirm Rejection
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={!!viewingBill} onOpenChange={() => setViewingBill(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Bill #{viewingBill?.id} Details
              </DialogTitle>
            </DialogHeader>
            {viewingBill && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Provider</p>
                    <p className="font-medium">{viewingBill.providerName || "Unknown"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Customer</p>
                    <p className="font-medium">{viewingBill.customerName} ({viewingBill.customerPhone})</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Lead</p>
                    <p className="font-medium">#{viewingBill.leadId}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <p>{getStatusBadge(viewingBill.status)}</p>
                  </div>
                </div>

                {viewingBill.itemsJson && parseLineItems(viewingBill.itemsJson).length > 0 ? (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="grid grid-cols-12 gap-2 p-2 bg-muted text-sm font-medium">
                      <div className="col-span-5">Item</div>
                      <div className="col-span-2 text-center">Qty</div>
                      <div className="col-span-2 text-right">Rate</div>
                      <div className="col-span-3 text-right">Amount</div>
                    </div>
                    {parseLineItems(viewingBill.itemsJson).map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 p-2 border-t text-sm">
                        <div className="col-span-5">{item.name}</div>
                        <div className="col-span-2 text-center">{item.quantity}</div>
                        <div className="col-span-2 text-right">₹{item.rate.toLocaleString("en-IN")}</div>
                        <div className="col-span-3 text-right">₹{item.amount.toLocaleString("en-IN")}</div>
                      </div>
                    ))}
                  </div>
                ) : viewingBill.description ? (
                  <div className="border rounded-lg p-3">
                    <p className="text-sm font-medium">Description</p>
                    <p className="text-sm text-muted-foreground">{viewingBill.description}</p>
                  </div>
                ) : null}

                <div className="border-t pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Partner Amount (Subtotal)</span>
                    <span>₹{parseFloat(viewingBill.partnerAmount).toLocaleString("en-IN")}</span>
                  </div>
                  {viewingBill.serviceChargeAmount && parseFloat(viewingBill.serviceChargeAmount) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Service Charge ({viewingBill.serviceChargePercent || "0"}%)
                      </span>
                      <span>₹{parseFloat(viewingBill.serviceChargeAmount).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  {viewingBill.processingFee && parseFloat(viewingBill.processingFee) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Processing Fee</span>
                      <span>₹{parseFloat(viewingBill.processingFee).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  {viewingBill.totalAmount && (
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Customer Total</span>
                      <span>₹{parseFloat(viewingBill.totalAmount).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  {viewingBill.status === "pending" && (
                    <Button
                      className="flex-1"
                      onClick={() => {
                        approveBillMutation.mutate(viewingBill.id);
                        setViewingBill(null);
                      }}
                      disabled={approveBillMutation.isPending}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Approve Bill
                    </Button>
                  )}
                  {viewingBill.status === "approved" && (
                    <Button
                      className="flex-1"
                      onClick={() => {
                        sendBillMutation.mutate(viewingBill.id);
                        setViewingBill(null);
                      }}
                      disabled={sendBillMutation.isPending}
                    >
                      <Send className="w-4 h-4 mr-1" />
                      Send to Customer
                    </Button>
                  )}
                  {viewingBill.status === "sent" && (
                    <Button
                      className="flex-1"
                      onClick={() => {
                        setSelectedBill(viewingBill);
                        setViewingBill(null);
                      }}
                    >
                      <CreditCard className="w-4 h-4 mr-1" />
                      Mark as Paid
                    </Button>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
