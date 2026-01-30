import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Loader2, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  CreditCard, 
  Wallet, 
  Receipt, 
  Users,
  Calendar,
  Filter,
  ArrowDownCircle,
  ArrowUpCircle,
  FileText,
  IndianRupee,
  RefreshCw,
  Headphones
} from "lucide-react";

type AccountsOverview = {
  totalRevenue: number;
  serviceChargeRevenue: number;
  subscriptionRevenue: number;
  ordersRevenue: number;
  supportRevenue: number;
  totalBilledAmount: number;
  totalPartnerPayouts: number;
  totalPayoutsCompleted: number;
  pendingPayoutAmount: number;
  pendingBillsAmount: number;
  billsCount: { total: number; paid: number; pending: number };
  payoutsCount: { total: number; completed: number; pending: number };
  ordersCount: { total: number; paid: number };
  subscriptionsCount: number;
  supportTicketsCount: { total: number; completed: number };
};

type Bill = {
  id: number;
  leadId: number;
  providerId: number;
  customerId: string;
  partnerAmount: string;
  serviceChargeAmount: string;
  totalAmount: string;
  status: string;
  paymentMethod: string;
  createdAt: string;
  paidAt: string;
  providerName: string;
  customerName: string;
};

type Payout = {
  id: number;
  providerId: number;
  amount: string;
  status: string;
  paymentMethod: string;
  createdAt: string;
  processedAt: string;
  providerName: string;
};

type Subscription = {
  id: number;
  providerId: number;
  planId: number;
  amount: string;
  status: string;
  startDate: string;
  endDate: string;
  providerName: string;
  plan: { name: string };
};

type Transaction = {
  id: number;
  walletId: number;
  type: string;
  amount: string;
  description: string;
  balanceAfter: string;
  createdAt: string;
};

const formatCurrency = (value: number | string) => {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getStatusBadge = (status: string) => {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    paid: "default",
    completed: "default",
    active: "default",
    approved: "default",
    pending: "secondary",
    processing: "secondary",
    sent: "secondary",
    cancelled: "destructive",
    rejected: "destructive",
    expired: "destructive",
  };
  return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
};

function OverviewTab({ fromDate, toDate }: { fromDate: string; toDate: string }) {
  const { data: overview, isLoading, isError, refetch } = useQuery<AccountsOverview>({
    queryKey: ["/api/admin/accounts/overview", fromDate, toDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      const res = await fetch(`/api/admin/accounts/overview?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch overview");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-destructive mb-4">Failed to load overview data</p>
          <Button variant="outline" onClick={() => refetch()} data-testid="button-retry-overview">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!overview) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-total-revenue">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(overview.totalRevenue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-service-charges">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Receipt className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Service Charges</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {formatCurrency(overview.serviceChargeRevenue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-subscriptions">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Subscription Revenue</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {formatCurrency(overview.subscriptionRevenue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-support-revenue">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg">
                <Headphones className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Support Revenue</p>
                <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                  {formatCurrency(overview.supportRevenue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-payouts">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <TrendingDown className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Payouts</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                  {formatCurrency(overview.totalPayoutsCompleted)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Bills Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Total Bills</span>
              <span className="font-medium">{overview.billsCount.total}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Paid Bills</span>
              <span className="font-medium text-green-600">{overview.billsCount.paid}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Pending Bills</span>
              <span className="font-medium text-orange-600">{overview.billsCount.pending}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Total Billed Amount</span>
              <span className="font-medium">{formatCurrency(overview.totalBilledAmount)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-muted-foreground">Pending Amount</span>
              <span className="font-medium text-orange-600">{formatCurrency(overview.pendingBillsAmount)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              Payouts Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Total Requests</span>
              <span className="font-medium">{overview.payoutsCount.total}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Completed</span>
              <span className="font-medium text-green-600">{overview.payoutsCount.completed}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Pending</span>
              <span className="font-medium text-orange-600">{overview.payoutsCount.pending}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Total Paid Out</span>
              <span className="font-medium">{formatCurrency(overview.totalPayoutsCompleted)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-muted-foreground">Pending Payout Amount</span>
              <span className="font-medium text-orange-600">{formatCurrency(overview.pendingPayoutAmount)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Orders Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Total Orders</span>
              <span className="font-medium">{overview.ordersCount.total}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Paid Orders</span>
              <span className="font-medium text-green-600">{overview.ordersCount.paid}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-muted-foreground">Orders Revenue</span>
              <span className="font-medium text-green-600">{formatCurrency(overview.ordersRevenue)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5" />
              Subscriptions Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Total Subscriptions</span>
              <span className="font-medium">{overview.subscriptionsCount}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-muted-foreground">Subscription Revenue</span>
              <span className="font-medium text-purple-600">{formatCurrency(overview.subscriptionRevenue)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BillsTab({ fromDate, toDate }: { fromDate: string; toDate: string }) {
  const [status, setStatus] = useState("all");

  const { data: bills = [], isLoading, isError, refetch } = useQuery<Bill[]>({
    queryKey: ["/api/admin/accounts/bills", fromDate, toDate, status],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      if (status !== "all") params.append("status", status);
      const res = await fetch(`/api/admin/accounts/bills?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch bills");
      return res.json();
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-48">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger data-testid="select-bill-status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-destructive mb-4">Failed to load bills</p>
            <Button variant="outline" onClick={() => refetch()} data-testid="button-retry-bills">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : bills.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No bills found for the selected filters
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bill #</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Partner Amount</TableHead>
                  <TableHead className="text-right">Service Charge</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.map((bill) => (
                  <TableRow key={bill.id} data-testid={`row-bill-${bill.id}`}>
                    <TableCell className="font-medium">#{bill.id}</TableCell>
                    <TableCell>{bill.providerName}</TableCell>
                    <TableCell>{bill.customerName}</TableCell>
                    <TableCell className="text-right">{formatCurrency(bill.partnerAmount)}</TableCell>
                    <TableCell className="text-right text-green-600">
                      {formatCurrency(bill.serviceChargeAmount || "0")}
                    </TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(bill.totalAmount || "0")}</TableCell>
                    <TableCell>{getStatusBadge(bill.status)}</TableCell>
                    <TableCell>{bill.paymentMethod || "—"}</TableCell>
                    <TableCell>{formatDate(bill.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

function PayoutsTab({ fromDate, toDate }: { fromDate: string; toDate: string }) {
  const [status, setStatus] = useState("all");

  const { data: payouts = [], isLoading, isError, refetch } = useQuery<Payout[]>({
    queryKey: ["/api/admin/accounts/payouts", fromDate, toDate, status],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      if (status !== "all") params.append("status", status);
      const res = await fetch(`/api/admin/accounts/payouts?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch payouts");
      return res.json();
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-48">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger data-testid="select-payout-status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-destructive mb-4">Failed to load payouts</p>
            <Button variant="outline" onClick={() => refetch()} data-testid="button-retry-payouts">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : payouts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No payouts found for the selected filters
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payout #</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Requested</TableHead>
                  <TableHead>Processed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map((payout) => (
                  <TableRow key={payout.id} data-testid={`row-payout-${payout.id}`}>
                    <TableCell className="font-medium">#{payout.id}</TableCell>
                    <TableCell>{payout.providerName}</TableCell>
                    <TableCell className="text-right font-medium text-orange-600">
                      {formatCurrency(payout.amount)}
                    </TableCell>
                    <TableCell>{getStatusBadge(payout.status)}</TableCell>
                    <TableCell>{payout.paymentMethod || "—"}</TableCell>
                    <TableCell>{formatDate(payout.createdAt)}</TableCell>
                    <TableCell>{formatDate(payout.processedAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

function SubscriptionsTab({ fromDate, toDate }: { fromDate: string; toDate: string }) {
  const [status, setStatus] = useState("all");

  const { data: subscriptions = [], isLoading, isError, refetch } = useQuery<Subscription[]>({
    queryKey: ["/api/admin/accounts/subscriptions", fromDate, toDate, status],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      if (status !== "all") params.append("status", status);
      const res = await fetch(`/api/admin/accounts/subscriptions?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch subscriptions");
      return res.json();
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-48">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger data-testid="select-subscription-status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-destructive mb-4">Failed to load subscriptions</p>
            <Button variant="outline" onClick={() => refetch()} data-testid="button-retry-subscriptions">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : subscriptions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No subscriptions found for the selected filters
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions.map((sub) => (
                  <TableRow key={sub.id} data-testid={`row-subscription-${sub.id}`}>
                    <TableCell className="font-medium">#{sub.id}</TableCell>
                    <TableCell>{sub.providerName}</TableCell>
                    <TableCell>{sub.plan?.name || "Unknown"}</TableCell>
                    <TableCell className="text-right font-medium text-purple-600">
                      {formatCurrency(sub.amount || "0")}
                    </TableCell>
                    <TableCell>{getStatusBadge(sub.status)}</TableCell>
                    <TableCell>{formatDate(sub.startDate)}</TableCell>
                    <TableCell>{formatDate(sub.endDate)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

function TransactionsTab({ fromDate, toDate }: { fromDate: string; toDate: string }) {
  const [type, setType] = useState("all");

  const { data: transactions = [], isLoading, isError, refetch } = useQuery<Transaction[]>({
    queryKey: ["/api/admin/accounts/transactions", fromDate, toDate, type],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      if (type !== "all") params.append("type", type);
      const res = await fetch(`/api/admin/accounts/transactions?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return res.json();
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-48">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger data-testid="select-transaction-type">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="credit">Credits</SelectItem>
              <SelectItem value="debit">Debits</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-destructive mb-4">Failed to load transactions</p>
            <Button variant="outline" onClick={() => refetch()} data-testid="button-retry-transactions">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : transactions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No transactions found for the selected filters
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Balance After</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                    <TableCell className="font-medium">#{tx.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {tx.type === "credit" ? (
                          <ArrowDownCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <ArrowUpCircle className="w-4 h-4 text-red-500" />
                        )}
                        <span className="capitalize">{tx.type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{tx.description}</TableCell>
                    <TableCell className={`text-right font-medium ${tx.type === "credit" ? "text-green-600" : "text-red-600"}`}>
                      {tx.type === "credit" ? "+" : "-"}{formatCurrency(tx.amount)}
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(tx.balanceAfter || "0")}</TableCell>
                    <TableCell>{formatDate(tx.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function AdminAccounts() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const clearFilters = () => {
    setFromDate("");
    setToDate("");
  };

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2" data-testid="page-title">
              <IndianRupee className="w-6 h-6" />
              Accounts
            </h1>
            <p className="text-sm text-muted-foreground">Financial overview and transaction management</p>
          </div>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Date Range:</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="fromDate" className="text-sm whitespace-nowrap">From</Label>
                  <Input
                    id="fromDate"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-auto"
                    data-testid="input-from-date"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="toDate" className="text-sm whitespace-nowrap">To</Label>
                  <Input
                    id="toDate"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-auto"
                    data-testid="input-to-date"
                  />
                </div>
                {(fromDate || toDate) && (
                  <Button variant="outline" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                    <RefreshCw className="w-4 h-4 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="flex flex-wrap h-auto gap-1" data-testid="accounts-tabs">
            <TabsTrigger value="overview" className="flex items-center gap-1" data-testid="tab-overview">
              <DollarSign className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="bills" className="flex items-center gap-1" data-testid="tab-bills">
              <Receipt className="w-4 h-4" />
              Bills
            </TabsTrigger>
            <TabsTrigger value="payouts" className="flex items-center gap-1" data-testid="tab-payouts">
              <Wallet className="w-4 h-4" />
              Payouts
            </TabsTrigger>
            <TabsTrigger value="subscriptions" className="flex items-center gap-1" data-testid="tab-subscriptions">
              <Users className="w-4 h-4" />
              Subscriptions
            </TabsTrigger>
            <TabsTrigger value="transactions" className="flex items-center gap-1" data-testid="tab-transactions">
              <CreditCard className="w-4 h-4" />
              Transactions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewTab fromDate={fromDate} toDate={toDate} />
          </TabsContent>

          <TabsContent value="bills">
            <BillsTab fromDate={fromDate} toDate={toDate} />
          </TabsContent>

          <TabsContent value="payouts">
            <PayoutsTab fromDate={fromDate} toDate={toDate} />
          </TabsContent>

          <TabsContent value="subscriptions">
            <SubscriptionsTab fromDate={fromDate} toDate={toDate} />
          </TabsContent>

          <TabsContent value="transactions">
            <TransactionsTab fromDate={fromDate} toDate={toDate} />
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
