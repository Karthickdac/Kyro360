import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

import Home from "@/pages/Home";
import Login from "@/pages/Login";
import NotFound from "@/pages/not-found";

import CustomerHome from "@/pages/customer/CustomerHome";
import CustomerRequests from "@/pages/customer/CustomerRequests";
import CustomerProfile from "@/pages/customer/CustomerProfile";
import ProviderDetail from "@/pages/customer/ProviderDetail";
import CustomerMessages from "@/pages/customer/CustomerMessages";
import CustomerProducts from "@/pages/customer/CustomerProducts";
import CustomerOrders from "@/pages/customer/CustomerOrders";
import CustomerNvrs from "@/pages/customer/CustomerNvrs";
import CustomerNvrIssues from "@/pages/customer/CustomerNvrIssues";
import CustomerBills from "@/pages/customer/CustomerBills";

import ProviderDashboard from "@/pages/provider/ProviderDashboard";
import ProviderLeads from "@/pages/provider/ProviderLeads";
import ProviderQuotations from "@/pages/provider/ProviderQuotations";
import ProviderProfile from "@/pages/provider/ProviderProfile";
import ProviderMessages from "@/pages/provider/ProviderMessages";
import ProviderProducts from "@/pages/provider/ProviderProducts";
import ProviderOrders from "@/pages/provider/ProviderOrders";
import ProviderNvrs from "@/pages/provider/ProviderNvrs";
import ProviderNvrIssues from "@/pages/provider/ProviderNvrIssues";
import ProviderWallet from "@/pages/provider/ProviderWallet";
import ProviderBills from "@/pages/provider/ProviderBills";
import ProviderLabourers from "@/pages/provider/ProviderLabourers";

import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminLeads from "@/pages/admin/AdminLeads";
import AdminProviders from "@/pages/admin/AdminProviders";
import AdminProducts from "@/pages/admin/AdminProducts";
import AdminCustomers from "@/pages/admin/AdminCustomers";
import AdminPartners from "@/pages/admin/AdminPartners";
import AdminOrders from "@/pages/admin/AdminOrders";
import AdminPlans from "@/pages/admin/AdminPlans";
import AdminNvrs from "@/pages/admin/AdminNvrs";
import AdminNvrIssues from "@/pages/admin/AdminNvrIssues";
import AdminBilling from "@/pages/admin/AdminBilling";
import AdminPaymentSettings from "@/pages/admin/AdminPaymentSettings";
import AdminLabourApprovals from "@/pages/admin/AdminLabourApprovals";
import AdminRoles from "@/pages/admin/AdminRoles";
import AdminSystemSettings from "@/pages/admin/AdminSystemSettings";
import AdminReports from "@/pages/admin/AdminReports";
import AdminAccounts from "@/pages/admin/AdminAccounts";
import AdminSupportTariffs from "@/pages/admin/AdminSupportTariffs";
import AdminSupportQueue from "@/pages/admin/AdminSupportQueue";
import AdminSupportDashboard from "@/pages/admin/AdminSupportDashboard";
import AdminSupportTeam from "@/pages/admin/AdminSupportTeam";

import SupportDashboard from "@/pages/support/SupportDashboard";
import NewSupportRequest from "@/pages/support/NewSupportRequest";
import SupportCall from "@/pages/support/SupportCall";

import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import PaymentSuccess from "@/pages/PaymentSuccess";
import PaymentFailed from "@/pages/PaymentFailed";

const SUPPORT_TEAM_ALLOWED_ROUTES = [
  "/admin/support-dashboard",
  "/admin/support-queue",
];

interface AdminPermissions {
  isSupportTeamMember: boolean;
  isSuperAdmin: boolean;
}

function ProtectedRoute({ component: Component, allowedRoles }: { component: React.ComponentType; allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  const { data: adminPermissions, isLoading: permissionsLoading } = useQuery<AdminPermissions>({
    queryKey: ["/api/admin/me/permissions"],
    enabled: user?.role === "admin",
  });

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/");
    } else if (!isLoading && user && allowedRoles && !allowedRoles.includes(user.role)) {
      setLocation("/");
    }
  }, [isLoading, user, allowedRoles, setLocation]);

  // Check support team member restrictions for admin routes
  const isAllowedRouteForSupportTeam = (path: string): boolean => {
    const pathWithoutQuery = path.split("?")[0];
    return SUPPORT_TEAM_ALLOWED_ROUTES.some(route => pathWithoutQuery.startsWith(route));
  };

  useEffect(() => {
    if (user?.role === "admin" && adminPermissions && !permissionsLoading) {
      if (adminPermissions.isSupportTeamMember && !adminPermissions.isSuperAdmin) {
        if (location.startsWith("/admin") && !isAllowedRouteForSupportTeam(location)) {
          setLocation("/admin/support-dashboard");
        }
      }
    }
  }, [user, adminPermissions, permissionsLoading, location, setLocation]);

  if (isLoading || (user?.role === "admin" && permissionsLoading)) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return null;
  }

  // Block support team members from non-support routes
  if (user.role === "admin" && adminPermissions?.isSupportTeamMember && !adminPermissions?.isSuperAdmin) {
    if (location.startsWith("/admin") && !isAllowedRouteForSupportTeam(location)) {
      return null;
    }
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/home" component={Home} />

      {/* Customer Routes */}
      <Route path="/customer">
        <ProtectedRoute component={CustomerHome} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/requests">
        <ProtectedRoute component={CustomerRequests} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/profile">
        <ProtectedRoute component={CustomerProfile} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/provider/:id">
        <ProtectedRoute component={ProviderDetail} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/messages">
        <ProtectedRoute component={CustomerMessages} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/products">
        <ProtectedRoute component={CustomerProducts} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/orders">
        <ProtectedRoute component={CustomerOrders} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/bills">
        <ProtectedRoute component={CustomerBills} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/nvrs">
        <ProtectedRoute component={CustomerNvrs} allowedRoles={["customer"]} />
      </Route>
      <Route path="/customer/nvr-issues">
        <ProtectedRoute component={CustomerNvrIssues} allowedRoles={["customer"]} />
      </Route>

      {/* Provider Routes */}
      <Route path="/provider">
        <ProtectedRoute component={ProviderDashboard} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/leads">
        <ProtectedRoute component={ProviderLeads} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/quotations">
        <ProtectedRoute component={ProviderQuotations} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/profile">
        <ProtectedRoute component={ProviderProfile} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/messages">
        <ProtectedRoute component={ProviderMessages} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/products">
        <ProtectedRoute component={ProviderProducts} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/orders">
        <ProtectedRoute component={ProviderOrders} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/nvrs">
        <ProtectedRoute component={ProviderNvrs} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/nvr-issues">
        <ProtectedRoute component={ProviderNvrIssues} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/wallet">
        <ProtectedRoute component={ProviderWallet} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/bills">
        <ProtectedRoute component={ProviderBills} allowedRoles={["provider"]} />
      </Route>
      <Route path="/provider/labourers">
        <ProtectedRoute component={ProviderLabourers} allowedRoles={["provider"]} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/leads">
        <ProtectedRoute component={AdminLeads} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/providers">
        <ProtectedRoute component={AdminProviders} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/products">
        <ProtectedRoute component={AdminProducts} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/customers">
        <ProtectedRoute component={AdminCustomers} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/partners">
        <ProtectedRoute component={AdminPartners} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/orders">
        <ProtectedRoute component={AdminOrders} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/plans">
        <ProtectedRoute component={AdminPlans} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/nvrs">
        <ProtectedRoute component={AdminNvrs} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/nvr-issues">
        <ProtectedRoute component={AdminNvrIssues} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/billing">
        <ProtectedRoute component={AdminBilling} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/payment-settings">
        <ProtectedRoute component={AdminPaymentSettings} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/labour-approvals">
        <ProtectedRoute component={AdminLabourApprovals} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/roles">
        <ProtectedRoute component={AdminRoles} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/system-settings">
        <ProtectedRoute component={AdminSystemSettings} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/reports">
        <ProtectedRoute component={AdminReports} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/accounts">
        <ProtectedRoute component={AdminAccounts} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/support-tariffs">
        <ProtectedRoute component={AdminSupportTariffs} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/support-queue">
        <ProtectedRoute component={AdminSupportQueue} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/support-dashboard">
        <ProtectedRoute component={AdminSupportDashboard} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/support-team">
        <ProtectedRoute component={AdminSupportTeam} allowedRoles={["admin"]} />
      </Route>

      {/* Support Portal Routes (for partners on support.kyro360.com) */}
      <Route path="/support">
        <ProtectedRoute component={SupportDashboard} allowedRoles={["provider"]} />
      </Route>
      <Route path="/support/new">
        <ProtectedRoute component={NewSupportRequest} allowedRoles={["provider"]} />
      </Route>
      <Route path="/support/call/:ticketId">
        <ProtectedRoute component={SupportCall} allowedRoles={["provider", "admin"]} />
      </Route>

      {/* Cart & Checkout Routes */}
      <Route path="/cart">
        <ProtectedRoute component={Cart} allowedRoles={["customer", "provider"]} />
      </Route>
      <Route path="/checkout">
        <ProtectedRoute component={Checkout} allowedRoles={["customer", "provider"]} />
      </Route>
      <Route path="/payment-success">
        <ProtectedRoute component={PaymentSuccess} allowedRoles={["customer", "provider"]} />
      </Route>
      <Route path="/payment-failed">
        <ProtectedRoute component={PaymentFailed} allowedRoles={["customer", "provider"]} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
