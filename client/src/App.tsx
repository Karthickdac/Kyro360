import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useEffect, lazy, Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";

import Login from "@/pages/Login";
import NotFound from "@/pages/not-found";

const CityLanding = lazy(() => import("@/pages/CityLanding"));

const Home = lazy(() => import("@/pages/Home"));

const CustomerHome = lazy(() => import("@/pages/customer/CustomerHome"));
const CustomerRequests = lazy(() => import("@/pages/customer/CustomerRequests"));
const CustomerProfile = lazy(() => import("@/pages/customer/CustomerProfile"));
const ProviderDetail = lazy(() => import("@/pages/customer/ProviderDetail"));
const CustomerMessages = lazy(() => import("@/pages/customer/CustomerMessages"));
const CustomerProducts = lazy(() => import("@/pages/customer/CustomerProducts"));
const CustomerOrders = lazy(() => import("@/pages/customer/CustomerOrders"));
const CustomerNvrs = lazy(() => import("@/pages/customer/CustomerNvrs"));
const CustomerNvrIssues = lazy(() => import("@/pages/customer/CustomerNvrIssues"));
const CustomerBills = lazy(() => import("@/pages/customer/CustomerBills"));

const ProviderDashboard = lazy(() => import("@/pages/provider/ProviderDashboard"));
const ProviderLeads = lazy(() => import("@/pages/provider/ProviderLeads"));
const ProviderQuotations = lazy(() => import("@/pages/provider/ProviderQuotations"));
const ProviderProfile = lazy(() => import("@/pages/provider/ProviderProfile"));
const ProviderMessages = lazy(() => import("@/pages/provider/ProviderMessages"));
const ProviderProducts = lazy(() => import("@/pages/provider/ProviderProducts"));
const ProviderOrders = lazy(() => import("@/pages/provider/ProviderOrders"));
const ProviderNvrs = lazy(() => import("@/pages/provider/ProviderNvrs"));
const ProviderNvrIssues = lazy(() => import("@/pages/provider/ProviderNvrIssues"));
const ProviderWallet = lazy(() => import("@/pages/provider/ProviderWallet"));
const ProviderBills = lazy(() => import("@/pages/provider/ProviderBills"));
const ProviderLabourers = lazy(() => import("@/pages/provider/ProviderLabourers"));

const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminLeads = lazy(() => import("@/pages/admin/AdminLeads"));
const AdminProviders = lazy(() => import("@/pages/admin/AdminProviders"));
const AdminProducts = lazy(() => import("@/pages/admin/AdminProducts"));
const AdminCustomers = lazy(() => import("@/pages/admin/AdminCustomers"));
const AdminPartners = lazy(() => import("@/pages/admin/AdminPartners"));
const AdminOrders = lazy(() => import("@/pages/admin/AdminOrders"));
const AdminPlans = lazy(() => import("@/pages/admin/AdminPlans"));
const AdminNvrs = lazy(() => import("@/pages/admin/AdminNvrs"));
const AdminNvrIssues = lazy(() => import("@/pages/admin/AdminNvrIssues"));
const AdminBilling = lazy(() => import("@/pages/admin/AdminBilling"));
const AdminPaymentSettings = lazy(() => import("@/pages/admin/AdminPaymentSettings"));
const AdminLabourApprovals = lazy(() => import("@/pages/admin/AdminLabourApprovals"));
const AdminRoles = lazy(() => import("@/pages/admin/AdminRoles"));
const AdminSystemSettings = lazy(() => import("@/pages/admin/AdminSystemSettings"));
const AdminReports = lazy(() => import("@/pages/admin/AdminReports"));
const AdminAccounts = lazy(() => import("@/pages/admin/AdminAccounts"));
const AdminSupportTariffs = lazy(() => import("@/pages/admin/AdminSupportTariffs"));
const AdminSupportQueue = lazy(() => import("@/pages/admin/AdminSupportQueue"));
const AdminSupportDashboard = lazy(() => import("@/pages/admin/AdminSupportDashboard"));
const AdminSupportTeam = lazy(() => import("@/pages/admin/AdminSupportTeam"));
const AdminBroadcast = lazy(() => import("@/pages/admin/AdminBroadcast"));
const AdminAuditLogs = lazy(() => import("@/pages/admin/AdminAuditLogs"));

const SupportDashboard = lazy(() => import("@/pages/support/SupportDashboard"));
const NewSupportRequest = lazy(() => import("@/pages/support/NewSupportRequest"));
const SupportCall = lazy(() => import("@/pages/support/SupportCall"));

const Cart = lazy(() => import("@/pages/Cart"));
const Checkout = lazy(() => import("@/pages/Checkout"));
const PaymentSuccess = lazy(() => import("@/pages/PaymentSuccess"));
const PaymentFailed = lazy(() => import("@/pages/PaymentFailed"));

const SUPPORT_TEAM_ALLOWED_ROUTES = [
  "/admin/support-dashboard",
  "/admin/support-queue",
];

interface AdminPermissions {
  isSupportTeamMember: boolean;
  isSuperAdmin: boolean;
}

function PageLoader() {
  return (
    <div className="h-screen flex items-center justify-center bg-background">
      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
    </div>
  );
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
    return <PageLoader />;
  }

  if (!user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return null;
  }

  if (user.role === "admin" && adminPermissions?.isSupportTeamMember && !adminPermissions?.isSuperAdmin) {
    if (location.startsWith("/admin") && !isAllowedRouteForSupportTeam(location)) {
      return null;
    }
  }

  return <Component />;
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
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
        <Route path="/admin/broadcast">
          <ProtectedRoute component={AdminBroadcast} allowedRoles={["admin"]} />
        </Route>
        <Route path="/admin/audit-logs">
          <ProtectedRoute component={AdminAuditLogs} allowedRoles={["admin"]} />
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

        {/* SEO Landing Pages for Cities */}
        <Route path="/services/:city">
          <CityLanding />
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
