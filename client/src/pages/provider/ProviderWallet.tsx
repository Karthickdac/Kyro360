import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, Wallet, ArrowDownCircle, ArrowUpCircle, Clock, CheckCircle, XCircle, CreditCard } from "lucide-react";
import { format } from "date-fns";

type WalletData = {
  wallet: {
    id: number;
    providerId: number;
    balance: string;
    pendingBalance: string;
    totalEarnings: string;
    totalWithdrawn: string;
  };
  transactions: {
    id: number;
    type: string;
    amount: string;
    description: string;
    balanceAfter: string;
    createdAt: string;
  }[];
};

export default function ProviderWallet() {
  const { toast } = useToast();
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [payoutMethod, setPayoutMethod] = useState<"bank_transfer" | "upi">("bank_transfer");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [bankDetails, setBankDetails] = useState({
    bankAccountName: "",
    bankAccountNumber: "",
    bankIfsc: "",
  });
  const [upiId, setUpiId] = useState("");

  const { data: walletData, isLoading } = useQuery<WalletData>({
    queryKey: ["/api/wallet"],
  });

  const payoutMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/wallet/payout", data);
    },
    onSuccess: () => {
      toast({ title: "Payout requested successfully" });
      setPayoutOpen(false);
      setPayoutAmount("");
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to request payout", description: error.message, variant: "destructive" });
    },
  });

  const handlePayoutSubmit = () => {
    const data: any = {
      amount: payoutAmount,
      paymentMethod: payoutMethod,
    };

    if (payoutMethod === "bank_transfer") {
      data.bankAccountName = bankDetails.bankAccountName;
      data.bankAccountNumber = bankDetails.bankAccountNumber;
      data.bankIfsc = bankDetails.bankIfsc;
    } else {
      data.upiId = upiId;
    }

    payoutMutation.mutate(data);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "credit":
        return <ArrowDownCircle className="w-4 h-4 text-green-600" />;
      case "withdrawal_pending":
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case "withdrawal_completed":
        return <CheckCircle className="w-4 h-4 text-blue-600" />;
      case "withdrawal_rejected":
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <ArrowUpCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const balance = parseFloat(walletData?.wallet.balance || "0");
  const pendingBalance = parseFloat(walletData?.wallet.pendingBalance || "0");
  const totalEarnings = parseFloat(walletData?.wallet.totalEarnings || "0");
  const totalWithdrawn = parseFloat(walletData?.wallet.totalWithdrawn || "0");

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
            <h1 className="text-2xl font-bold">My Wallet</h1>
            <p className="text-muted-foreground">Track your earnings and request payouts</p>
          </div>
          <Dialog open={payoutOpen} onOpenChange={setPayoutOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-request-payout" disabled={balance <= 0}>
                <CreditCard className="w-4 h-4 mr-2" />
                Request Payout
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Payout</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label>Available Balance</Label>
                  <p className="text-2xl font-bold text-green-600">₹{balance.toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <Label htmlFor="payoutAmount">Amount to Withdraw</Label>
                  <Input
                    id="payoutAmount"
                    type="number"
                    placeholder="Enter amount"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    max={balance}
                    data-testid="input-payout-amount"
                  />
                </div>
                <div>
                  <Label>Payment Method</Label>
                  <RadioGroup
                    value={payoutMethod}
                    onValueChange={(v) => setPayoutMethod(v as "bank_transfer" | "upi")}
                    className="mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="bank_transfer" id="bank" />
                      <Label htmlFor="bank">Bank Transfer</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="upi" id="upi" />
                      <Label htmlFor="upi">UPI</Label>
                    </div>
                  </RadioGroup>
                </div>

                {payoutMethod === "bank_transfer" ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="bankName">Account Holder Name</Label>
                      <Input
                        id="bankName"
                        value={bankDetails.bankAccountName}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankAccountName: e.target.value })}
                        placeholder="Enter name as per bank account"
                        data-testid="input-bank-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="bankAccount">Account Number</Label>
                      <Input
                        id="bankAccount"
                        value={bankDetails.bankAccountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankAccountNumber: e.target.value })}
                        placeholder="Enter account number"
                        data-testid="input-bank-account"
                      />
                    </div>
                    <div>
                      <Label htmlFor="bankIfsc">IFSC Code</Label>
                      <Input
                        id="bankIfsc"
                        value={bankDetails.bankIfsc}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankIfsc: e.target.value.toUpperCase() })}
                        placeholder="Enter IFSC code"
                        data-testid="input-bank-ifsc"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <Label htmlFor="upiId">UPI ID</Label>
                    <Input
                      id="upiId"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="Enter UPI ID (e.g., name@upi)"
                      data-testid="input-upi-id"
                    />
                  </div>
                )}

                <Button
                  onClick={handlePayoutSubmit}
                  disabled={
                    payoutMutation.isPending ||
                    !payoutAmount ||
                    parseFloat(payoutAmount) <= 0 ||
                    parseFloat(payoutAmount) > balance
                  }
                  className="w-full"
                  data-testid="button-submit-payout"
                >
                  {payoutMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Submit Request
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card data-testid="stat-balance">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Wallet className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">₹{balance.toLocaleString("en-IN")}</p>
                <p className="text-sm text-muted-foreground">Available Balance</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-pending">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">₹{pendingBalance.toLocaleString("en-IN")}</p>
                <p className="text-sm text-muted-foreground">Pending Payout</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-earnings">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ArrowDownCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">₹{totalEarnings.toLocaleString("en-IN")}</p>
                <p className="text-sm text-muted-foreground">Total Earnings</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-withdrawn">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <ArrowUpCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">₹{totalWithdrawn.toLocaleString("en-IN")}</p>
                <p className="text-sm text-muted-foreground">Total Withdrawn</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            {!walletData?.transactions?.length ? (
              <p className="text-muted-foreground text-center py-8">No transactions yet</p>
            ) : (
              <div className="space-y-3">
                {walletData.transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                    data-testid={`transaction-${tx.id}`}
                  >
                    <div className="flex items-center gap-3">
                      {getTransactionIcon(tx.type)}
                      <div>
                        <p className="font-medium">{tx.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(tx.createdAt), "dd MMM yyyy, hh:mm a")}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-bold ${
                          tx.type === "credit" ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {tx.type === "credit" ? "+" : "-"}₹{parseFloat(tx.amount).toLocaleString("en-IN")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Bal: ₹{parseFloat(tx.balanceAfter || "0").toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
