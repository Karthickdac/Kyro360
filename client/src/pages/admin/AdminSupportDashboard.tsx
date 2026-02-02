import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppShell } from "@/components/AppShell";
import { Ticket, Clock, CheckCircle, IndianRupee, Video, Users, TrendingUp, AlertCircle } from "lucide-react";
import { Loader2 } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend, Tooltip, ResponsiveContainer } from "recharts";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

type SupportDashboardStats = {
  totalTickets: number;
  pendingTickets: number;
  completedTickets: number;
  inProgressTickets: number;
  totalRevenue: number;
  averageSessionMinutes: number;
  ticketsByStatus: { status: string; count: number }[];
  ticketsByCategory: { category: string; count: number }[];
  revenueByMonth: { month: string; amount: number }[];
  ticketsByMonth: { month: string; count: number }[];
  recentTickets: {
    id: number;
    ticketNumber: string;
    status: string;
    description: string;
    createdAt: string;
    providerName?: string;
    tariffName?: string;
  }[];
  topProviders: { providerId: number; providerName: string; ticketCount: number }[];
};

const COLORS = ['#3b82f6', '#22c55e', '#eab308', '#ef4444', '#8b5cf6', '#f97316', '#06b6d4', '#ec4899'];

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  scheduled: 'Scheduled',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  scheduled: 'bg-blue-500',
  in_progress: 'bg-purple-500',
  completed: 'bg-green-500',
  cancelled: 'bg-gray-500',
};

const ticketsChartConfig: ChartConfig = {
  count: {
    label: "Tickets",
    color: "hsl(var(--primary))",
  },
};

const revenueChartConfig: ChartConfig = {
  amount: {
    label: "Revenue",
    color: "hsl(var(--primary))",
  },
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatMonth(monthStr: string): string {
  if (!monthStr) return '';
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}

export default function AdminSupportDashboard() {
  const { data: stats, isLoading } = useQuery<SupportDashboardStats>({
    queryKey: ["/api/admin/support/dashboard-stats"],
  });

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  const ticketsByStatusData = stats?.ticketsByStatus?.map(item => ({
    ...item,
    name: statusLabels[item.status] || item.status,
  })) || [];

  const ticketsByCategoryData = stats?.ticketsByCategory?.map((item, index) => ({
    ...item,
    fill: COLORS[index % COLORS.length],
  })) || [];

  const revenueByMonthData = stats?.revenueByMonth?.map(item => ({
    ...item,
    monthLabel: formatMonth(item.month),
  })) || [];

  const ticketsByMonthData = stats?.ticketsByMonth?.map(item => ({
    ...item,
    monthLabel: formatMonth(item.month),
  })) || [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">Support Dashboard</h1>
            <p className="text-muted-foreground">Remote technical support analytics and performance</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/support-queue">
              <Button variant="outline" data-testid="button-view-queue">
                <Ticket className="w-4 h-4 mr-2" />
                Support Queue
              </Button>
            </Link>
            <Link href="/admin/support-tariffs">
              <Button variant="outline" data-testid="button-manage-tariffs">
                Manage Tariffs
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <Card data-testid="card-total-tickets">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
              <Ticket className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{stats?.totalTickets || 0}</div>
              <p className="text-xs text-muted-foreground">All time support requests</p>
            </CardContent>
          </Card>

          <Card data-testid="card-pending-tickets">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{stats?.pendingTickets || 0}</div>
              <p className="text-xs text-muted-foreground">Awaiting action</p>
            </CardContent>
          </Card>

          <Card data-testid="card-completed-tickets">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{stats?.completedTickets || 0}</div>
              <p className="text-xs text-muted-foreground">Successfully resolved</p>
            </CardContent>
          </Card>

          <Card data-testid="card-total-revenue">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{formatCurrency(stats?.totalRevenue || 0)}</div>
              <p className="text-xs text-muted-foreground">From completed sessions</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <Card data-testid="card-in-progress">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <Video className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{stats?.inProgressTickets || 0}</div>
              <p className="text-xs text-muted-foreground">Active sessions</p>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-duration">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Session</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{stats?.averageSessionMinutes || 0} min</div>
              <p className="text-xs text-muted-foreground">Average duration</p>
            </CardContent>
          </Card>

          <Card data-testid="card-completion-rate">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">
                {stats?.totalTickets ? Math.round((stats.completedTickets / stats.totalTickets) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Success rate</p>
            </CardContent>
          </Card>

          <Card data-testid="card-active-providers">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Providers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{stats?.topProviders?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Using support</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card data-testid="card-tickets-by-status">
            <CardHeader>
              <CardTitle>Tickets by Status</CardTitle>
              <CardDescription>Distribution of support tickets</CardDescription>
            </CardHeader>
            <CardContent>
              {ticketsByStatusData.length > 0 ? (
                <ChartContainer config={ticketsChartConfig} className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={ticketsByStatusData}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {ticketsByStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-tickets-by-category">
            <CardHeader>
              <CardTitle>Tickets by Category</CardTitle>
              <CardDescription>Support requests by service type</CardDescription>
            </CardHeader>
            <CardContent>
              {ticketsByCategoryData.length > 0 ? (
                <ChartContainer config={ticketsChartConfig} className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ticketsByCategoryData} layout="vertical">
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="category" width={100} tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" radius={4}>
                        {ticketsByCategoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card data-testid="card-tickets-trend">
            <CardHeader>
              <CardTitle>Tickets Trend</CardTitle>
              <CardDescription>Monthly ticket volume</CardDescription>
            </CardHeader>
            <CardContent>
              {ticketsByMonthData.length > 0 ? (
                <ChartContainer config={ticketsChartConfig} className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={ticketsByMonthData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="monthLabel" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={{ fill: "hsl(var(--primary))" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-revenue-trend">
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
              <CardDescription>Monthly support revenue</CardDescription>
            </CardHeader>
            <CardContent>
              {revenueByMonthData.length > 0 ? (
                <ChartContainer config={revenueChartConfig} className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueByMonthData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="monthLabel" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `₹${value}`} />
                      <ChartTooltip 
                        content={<ChartTooltipContent />}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card data-testid="card-recent-tickets">
            <CardHeader>
              <CardTitle>Recent Tickets</CardTitle>
              <CardDescription>Latest support requests</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.recentTickets && stats.recentTickets.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentTickets.slice(0, 5).map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                      data-testid={`ticket-recent-${ticket.id}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Badge className={statusColors[ticket.status]}>
                          {statusLabels[ticket.status] || ticket.status}
                        </Badge>
                        <div className="min-w-0">
                          <p className="font-medium">{ticket.ticketNumber}</p>
                          <p className="text-sm text-muted-foreground truncate">
                            {ticket.providerName || 'Unknown'} - {ticket.tariffName}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center py-8 text-muted-foreground">
                  No recent tickets
                </div>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-top-providers">
            <CardHeader>
              <CardTitle>Top Providers</CardTitle>
              <CardDescription>Most active support users</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.topProviders && stats.topProviders.length > 0 ? (
                <div className="space-y-3">
                  {stats.topProviders.map((provider, index) => (
                    <div
                      key={provider.providerId}
                      className="flex items-center justify-between p-3 rounded-lg border"
                      data-testid={`provider-top-${provider.providerId}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {index + 1}
                        </div>
                        <span className="font-medium">{provider.providerName}</span>
                      </div>
                      <Badge variant="secondary">{provider.ticketCount} tickets</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center py-8 text-muted-foreground">
                  No provider data
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
