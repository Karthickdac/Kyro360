import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppShell } from "@/components/AppShell";
import { Users, FileText, CheckCircle, UserCheck, ShoppingCart, IndianRupee, Monitor, TrendingUp } from "lucide-react";
import { Loader2 } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend, Tooltip } from "recharts";

type DashboardStats = {
  totalLeads: number;
  newLeads: number;
  completedLeads: number;
  totalProviders: number;
  totalCustomers: number;
  totalNvrs: number;
  totalSales: number;
  totalOrders: number;
  leadsByStatus: { status: string; count: number }[];
  salesByMonth: { month: string; amount: number }[];
  leadsByMonth: { month: string; count: number }[];
};

const COLORS = ['#3b82f6', '#22c55e', '#eab308', '#ef4444', '#8b5cf6', '#f97316'];

const statusLabels: Record<string, string> = {
  new: 'New',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const leadsChartConfig: ChartConfig = {
  count: {
    label: "Leads",
    color: "hsl(var(--primary))",
  },
};

const salesChartConfig: ChartConfig = {
  amount: {
    label: "Sales",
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

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/admin/dashboard-stats"],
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

  const leadsByStatusData = stats?.leadsByStatus?.map(item => ({
    ...item,
    name: statusLabels[item.status] || item.status,
  })) || [];

  const salesByMonthData = stats?.salesByMonth?.map(item => ({
    ...item,
    monthLabel: formatMonth(item.month),
  })) || [];

  const leadsByMonthData = stats?.leadsByMonth?.map(item => ({
    ...item,
    monthLabel: formatMonth(item.month),
  })) || [];

  return (
    <AppShell>
      <div className="space-y-4 md:space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm md:text-base">Platform overview and analytics</p>
        </div>

        {/* Stats Cards - Row 1 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
          <Card data-testid="stat-total-customers">
            <CardContent className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Users className="w-4 h-4 md:w-5 md:h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{stats?.totalCustomers || 0}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Customers</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-total-partners">
            <CardContent className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <UserCheck className="w-4 h-4 md:w-5 md:h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{stats?.totalProviders || 0}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Partners</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-total-leads">
            <CardContent className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <FileText className="w-4 h-4 md:w-5 md:h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{stats?.totalLeads || 0}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Leads</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-total-nvrs">
            <CardContent className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 bg-teal-100 dark:bg-teal-900 rounded-lg">
                <Monitor className="w-4 h-4 md:w-5 md:h-5 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{stats?.totalNvrs || 0}</p>
                <p className="text-xs md:text-sm text-muted-foreground">NVRs</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Cards - Row 2 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
          <Card data-testid="stat-new-leads">
            <CardContent className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{stats?.newLeads || 0}</p>
                <p className="text-xs md:text-sm text-muted-foreground">New Leads</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-completed">
            <CardContent className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{stats?.completedLeads || 0}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Completed</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-total-orders">
            <CardContent className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                <ShoppingCart className="w-4 h-4 md:w-5 md:h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{stats?.totalOrders || 0}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Orders</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-total-sales">
            <CardContent className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 bg-emerald-100 dark:bg-emerald-900 rounded-lg">
                <IndianRupee className="w-4 h-4 md:w-5 md:h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{formatCurrency(stats?.totalSales || 0)}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Sales</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Leads by Status Pie Chart */}
          <Card data-testid="chart-leads-by-status">
            <CardHeader>
              <CardTitle className="text-lg">Leads by Status</CardTitle>
            </CardHeader>
            <CardContent>
              {leadsByStatusData.length > 0 ? (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={leadsByStatusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {leadsByStatusData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => [value, 'Count']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No lead data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sales by Month Bar Chart */}
          <Card data-testid="chart-sales-by-month">
            <CardHeader>
              <CardTitle className="text-lg">Monthly Sales</CardTitle>
            </CardHeader>
            <CardContent>
              {salesByMonthData.length > 0 ? (
                <ChartContainer config={salesChartConfig} className="h-[300px]">
                  <BarChart data={salesByMonthData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="monthLabel" 
                      tick={{ fontSize: 12 }}
                      className="text-muted-foreground"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                      className="text-muted-foreground"
                    />
                    <ChartTooltip 
                      content={<ChartTooltipContent />}
                      formatter={(value: number) => [formatCurrency(value), 'Sales']}
                    />
                    <Bar dataKey="amount" fill="var(--color-amount, hsl(var(--primary)))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No sales data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Leads Trend Line Chart */}
        <Card data-testid="chart-leads-trend">
          <CardHeader>
            <CardTitle className="text-lg">Leads Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {leadsByMonthData.length > 0 ? (
              <ChartContainer config={leadsChartConfig} className="h-[300px]">
                <LineChart data={leadsByMonthData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="monthLabel" 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="var(--color-count, hsl(var(--primary)))" 
                    strokeWidth={2}
                    dot={{ fill: "var(--color-count, hsl(var(--primary)))", r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No lead trend data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
