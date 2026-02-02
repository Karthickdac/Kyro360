import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, FileText, Plus, Receipt, Clock, CheckCircle, Send, CreditCard, Trash2, Eye, Banknote, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import type { Lead } from "@shared/schema";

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
  paymentMethod: string | null;
  paidAt: string | null;
  createdAt: string;
  customerName?: string;
  customerPhone?: string;
};

export default function ProviderBills() {
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [selectedLead, setSelectedLead] = useState<string>("");
  const [description, setDescription] = useState("");
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { name: "", quantity: 1, rate: 0, amount: 0 }
  ]);

  const { data: bills, isLoading } = useQuery<Bill[]>({
    queryKey: ["/api/bills"],
  });

  const { data: leadsData } = useQuery<{ leads: Lead[]; subscriptionRequired?: boolean }>({
    queryKey: ["/api/leads/provider"],
  });

  const leads = leadsData?.leads || [];

  const billableStatuses = ["work_completed", "payment_pending", "payment_received", "completed"];
  const completedLeadsWithoutBill = leads.filter(
    (lead) =>
      billableStatuses.includes(lead.status) &&
      !bills?.some((bill) => bill.leadId === lead.id)
  );

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/bills", data);
    },
    onSuccess: () => {
      toast({ title: "Bill submitted successfully" });
      setCreateOpen(false);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ["/api/bills"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to create bill", description: error.message, variant: "destructive" });
    },
  });

  const cashCollectedMutation = useMutation({
    mutationFn: async (billId: number) => {
      const response = await apiRequest("PATCH", `/api/bills/${billId}/cash-collected`, {});
      return response;
    },
    onSuccess: () => {
      toast({ 
        title: "Cash Collected", 
        description: "Bill marked as paid. Service charges have been deducted from your wallet."
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bills"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to process cash collection", description: error.message, variant: "destructive" });
    },
  });

  const handleCashCollected = (bill: Bill) => {
    const serviceCharges = parseFloat(bill.serviceChargeAmount || "0") + parseFloat(bill.processingFee || "0");
    if (confirm(`You are about to mark this bill as paid by cash. ₹${serviceCharges.toFixed(2)} will be deducted from your wallet as service charges. Continue?`)) {
      cashCollectedMutation.mutate(bill.id);
    }
  };

  const resetForm = () => {
    setSelectedLead("");
    setDescription("");
    setLineItems([{ name: "", quantity: 1, rate: 0, amount: 0 }]);
  };

  const addLineItem = () => {
    setLineItems([...lineItems, { name: "", quantity: 1, rate: 0, amount: 0 }]);
  };

  const removeLineItem = (index: number) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index));
    }
  };

  const updateLineItem = (index: number, field: keyof LineItem, value: string | number) => {
    const updated = [...lineItems];
    if (field === "name") {
      updated[index].name = value as string;
    } else if (field === "quantity") {
      updated[index].quantity = Number(value) || 0;
      updated[index].amount = updated[index].quantity * updated[index].rate;
    } else if (field === "rate") {
      updated[index].rate = Number(value) || 0;
      updated[index].amount = updated[index].quantity * updated[index].rate;
    }
    setLineItems(updated);
  };

  const totalAmount = lineItems.reduce((sum, item) => sum + item.amount, 0);

  const handleCreateBill = () => {
    const validItems = lineItems.filter(item => item.name && item.amount > 0);
    if (!selectedLead || validItems.length === 0) {
      toast({ title: "Please add at least one line item", variant: "destructive" });
      return;
    }

    createMutation.mutate({
      leadId: parseInt(selectedLead),
      partnerAmount: totalAmount.toString(),
      description: description || undefined,
      itemsJson: JSON.stringify(validItems),
    });
  };

  const getStatusBadge = (status: string, paymentMethod?: string | null) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending Review</Badge>;
      case "approved":
        return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "sent":
        return <Badge className="bg-purple-100 text-purple-800"><Send className="w-3 h-3 mr-1" />Sent to Customer</Badge>;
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

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">My Bills</h1>
            <p className="text-muted-foreground">Submit bills for completed jobs</p>
          </div>
          <Dialog open={createOpen} onOpenChange={(open) => {
            setCreateOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-bill" disabled={!completedLeadsWithoutBill?.length}>
                <Plus className="w-4 h-4 mr-2" />
                Create Bill
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Invoice</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label>Select Completed Lead</Label>
                  <Select value={selectedLead} onValueChange={setSelectedLead}>
                    <SelectTrigger data-testid="select-lead">
                      <SelectValue placeholder="Select a completed lead" />
                    </SelectTrigger>
                    <SelectContent>
                      {completedLeadsWithoutBill?.map((lead) => (
                        <SelectItem key={lead.id} value={lead.id.toString()}>
                          Lead #{lead.id} - {lead.description?.substring(0, 50)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">Line Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
                      <Plus className="w-3 h-3 mr-1" />
                      Add Item
                    </Button>
                  </div>
                  
                  <div className="border rounded-lg overflow-hidden">
                    <div className="grid grid-cols-12 gap-2 p-2 bg-muted text-sm font-medium">
                      <div className="col-span-5">Item/Service</div>
                      <div className="col-span-2 text-center">Qty</div>
                      <div className="col-span-2 text-center">Rate</div>
                      <div className="col-span-2 text-right">Amount</div>
                      <div className="col-span-1"></div>
                    </div>
                    {lineItems.map((item, index) => (
                      <div key={index} className="grid grid-cols-12 gap-2 p-2 border-t items-center">
                        <div className="col-span-5">
                          <Input
                            placeholder="Item name"
                            value={item.name}
                            onChange={(e) => updateLineItem(index, "name", e.target.value)}
                            data-testid={`input-item-name-${index}`}
                          />
                        </div>
                        <div className="col-span-2">
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateLineItem(index, "quantity", e.target.value)}
                            className="text-center"
                            data-testid={`input-item-qty-${index}`}
                          />
                        </div>
                        <div className="col-span-2">
                          <Input
                            type="number"
                            min="0"
                            value={item.rate || ""}
                            onChange={(e) => updateLineItem(index, "rate", e.target.value)}
                            className="text-center"
                            placeholder="0"
                            data-testid={`input-item-rate-${index}`}
                          />
                        </div>
                        <div className="col-span-2 text-right font-medium">
                          ₹{item.amount.toLocaleString("en-IN")}
                        </div>
                        <div className="col-span-1 text-center">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeLineItem(index)}
                            disabled={lineItems.length === 1}
                            data-testid={`button-remove-item-${index}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <div className="grid grid-cols-12 gap-2 p-3 bg-muted border-t">
                      <div className="col-span-9 text-right font-semibold">Subtotal:</div>
                      <div className="col-span-2 text-right font-bold text-lg">
                        ₹{totalAmount.toLocaleString("en-IN")}
                      </div>
                      <div className="col-span-1"></div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Service charges will be added by admin before sending to customer
                  </p>
                </div>

                <div>
                  <Label htmlFor="description">Notes (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Additional notes about the work..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    data-testid="input-description"
                  />
                </div>

                <Button
                  onClick={handleCreateBill}
                  disabled={createMutation.isPending || !selectedLead || totalAmount === 0}
                  className="w-full"
                  data-testid="button-submit-bill"
                >
                  {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Submit Bill (₹{totalAmount.toLocaleString("en-IN")})
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {!bills?.length ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Receipt className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No bills yet</h3>
              <p className="text-muted-foreground">
                Complete a job and submit a bill to get paid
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
                        <span className="font-medium">Bill #{bill.id}</span>
                        {getStatusBadge(bill.status, bill.paymentMethod)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Lead #{bill.leadId} • {bill.customerName || "Customer"} • {bill.customerPhone}
                      </p>
                      {bill.description && (
                        <p className="text-sm">{bill.description}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Submitted: {format(new Date(bill.createdAt), "dd MMM yyyy")}
                      </p>
                      {bill.status === "paid" && bill.paymentMethod === "cash" && (
                        <div className="flex items-center gap-1 text-xs text-amber-600 mt-1">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Service charges deducted from wallet</span>
                        </div>
                      )}
                    </div>
                    <div className="text-right space-y-2">
                      <p className="text-sm text-muted-foreground">Your Amount</p>
                      <p className="text-xl font-bold">
                        ₹{parseFloat(bill.partnerAmount).toLocaleString("en-IN")}
                      </p>
                      {bill.totalAmount && (
                        <p className="text-sm text-muted-foreground">
                          Customer Total: ₹{parseFloat(bill.totalAmount).toLocaleString("en-IN")}
                        </p>
                      )}
                      {bill.status === "sent" && (
                        <div className="flex flex-col gap-1">
                          <Button
                            size="sm"
                            onClick={() => handleCashCollected(bill)}
                            disabled={cashCollectedMutation.isPending}
                            data-testid={`button-collect-cash-${bill.id}`}
                          >
                            {cashCollectedMutation.isPending ? (
                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            ) : (
                              <Banknote className="w-3 h-3 mr-1" />
                            )}
                            Collect Cash
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Fee: ₹{(parseFloat(bill.serviceChargeAmount || "0") + parseFloat(bill.processingFee || "0")).toLocaleString("en-IN")}
                          </p>
                        </div>
                      )}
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
              <DialogTitle>Bill #{selectedBill?.id} Details</DialogTitle>
            </DialogHeader>
            {selectedBill && (
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Lead</span>
                  <span>#{selectedBill.leadId}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Customer</span>
                  <span>{selectedBill.customerName} ({selectedBill.customerPhone})</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <span>{getStatusBadge(selectedBill.status, selectedBill.paymentMethod)}</span>
                </div>
                
                {selectedBill.itemsJson && (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="p-2 bg-muted font-medium text-sm">Line Items</div>
                    {parseLineItems(selectedBill.itemsJson).map((item, idx) => (
                      <div key={idx} className="flex justify-between p-2 border-t text-sm">
                        <span>{item.name} x {item.quantity}</span>
                        <span>₹{item.amount.toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t pt-3 space-y-2">
                  <div className="flex justify-between">
                    <span>Your Amount</span>
                    <span className="font-medium">₹{parseFloat(selectedBill.partnerAmount).toLocaleString("en-IN")}</span>
                  </div>
                  {selectedBill.serviceChargeAmount && (
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Service Charge ({selectedBill.serviceChargePercent}%)</span>
                      <span>₹{parseFloat(selectedBill.serviceChargeAmount).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  {selectedBill.totalAmount && (
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Customer Total</span>
                      <span>₹{parseFloat(selectedBill.totalAmount).toLocaleString("en-IN")}</span>
                    </div>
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
