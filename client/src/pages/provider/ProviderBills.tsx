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
import { Loader2, FileText, Plus, Receipt, Clock, CheckCircle, Send, CreditCard } from "lucide-react";
import { format } from "date-fns";
import type { Lead } from "@shared/schema";

type Bill = {
  id: number;
  leadId: number;
  providerId: number;
  customerId: string;
  partnerAmount: string;
  serviceChargePercent: string | null;
  serviceChargeAmount: string | null;
  totalAmount: string | null;
  description: string | null;
  status: string;
  createdAt: string;
  customerName?: string;
  customerPhone?: string;
};

export default function ProviderBills() {
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<string>("");
  const [partnerAmount, setPartnerAmount] = useState("");
  const [description, setDescription] = useState("");

  const { data: bills, isLoading } = useQuery<Bill[]>({
    queryKey: ["/api/bills"],
  });

  const { data: leads } = useQuery<Lead[]>({
    queryKey: ["/api/leads/provider"],
  });

  // Leads eligible for billing: work_completed or later, without existing bill
  const billableStatuses = ["work_completed", "payment_pending", "payment_received", "completed"];
  const completedLeadsWithoutBill = leads?.filter(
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
      setSelectedLead("");
      setPartnerAmount("");
      setDescription("");
      queryClient.invalidateQueries({ queryKey: ["/api/bills"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to create bill", description: error.message, variant: "destructive" });
    },
  });

  const handleCreateBill = () => {
    if (!selectedLead || !partnerAmount) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    createMutation.mutate({
      leadId: parseInt(selectedLead),
      partnerAmount,
      description: description || undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending Review</Badge>;
      case "approved":
        return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "sent":
        return <Badge className="bg-purple-100 text-purple-800"><Send className="w-3 h-3 mr-1" />Sent to Customer</Badge>;
      case "paid":
        return <Badge className="bg-green-100 text-green-800"><CreditCard className="w-3 h-3 mr-1" />Paid</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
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
            <h1 className="text-2xl font-bold">My Bills</h1>
            <p className="text-muted-foreground">Submit bills for completed jobs</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-bill" disabled={!completedLeadsWithoutBill?.length}>
                <Plus className="w-4 h-4 mr-2" />
                Create Bill
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Submit Bill for Completed Job</DialogTitle>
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
                  {!completedLeadsWithoutBill?.length && (
                    <p className="text-sm text-muted-foreground mt-1">
                      No completed leads available for billing
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="partnerAmount">Your Service Amount (₹)</Label>
                  <Input
                    id="partnerAmount"
                    type="number"
                    placeholder="Enter amount you charge"
                    value={partnerAmount}
                    onChange={(e) => setPartnerAmount(e.target.value)}
                    data-testid="input-partner-amount"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    5% service charge will be added by admin
                  </p>
                </div>
                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Details of work done..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    data-testid="input-description"
                  />
                </div>
                <Button
                  onClick={handleCreateBill}
                  disabled={createMutation.isPending || !selectedLead || !partnerAmount}
                  className="w-full"
                  data-testid="button-submit-bill"
                >
                  {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Submit Bill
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
                        {getStatusBadge(bill.status)}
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
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-sm text-muted-foreground">Your Amount</p>
                      <p className="text-xl font-bold">
                        ₹{parseFloat(bill.partnerAmount).toLocaleString("en-IN")}
                      </p>
                      {bill.totalAmount && (
                        <p className="text-sm text-muted-foreground">
                          Customer Total: ₹{parseFloat(bill.totalAmount).toLocaleString("en-IN")}
                        </p>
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
