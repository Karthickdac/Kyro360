import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/Sidebar";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

// Pages
import Login from "@/pages/Login";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProducts from "@/pages/admin/AdminProducts";
import CustomerHome from "@/pages/customer/CustomerHome";
import ProviderHome from "@/pages/provider/ProviderHome";
import ProviderShop from "@/pages/provider/ProviderShop";
import NotFound from "@/pages/not-found";

// Protected Route Wrapper
function ProtectedRoute({ 
  component: Component, 
  allowedRoles 
}: { 
  component: React.ComponentType<any>, 
  allowedRoles?: string[] 
}) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    } else if (!isLoading && user && allowedRoles && !allowedRoles.includes(user.role)) {
      setLocation("/login");
    }
  }, [isLoading, user, allowedRoles, setLocation]);

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="w-64 hidden md:block h-full">
        <Sidebar className="h-full" />
      </div>
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <Component />
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} allowedRoles={['admin']} />
      </Route>
      <Route path="/admin/products">
        <ProtectedRoute component={AdminProducts} allowedRoles={['admin']} />
      </Route>

      {/* Provider Routes */}
      <Route path="/provider">
        <ProtectedRoute component={ProviderHome} allowedRoles={['provider']} />
      </Route>
      <Route path="/provider/shop">
        <ProtectedRoute component={ProviderShop} allowedRoles={['provider']} />
      </Route>

      {/* Customer Routes */}
      <Route path="/customer">
        <ProtectedRoute component={CustomerHome} allowedRoles={['customer']} />
      </Route>
      <Route path="/customer/leads">
        {/* Reusing Home for now or add specific leads page if needed */}
        <ProtectedRoute component={CustomerHome} allowedRoles={['customer']} />
      </Route>

      {/* Default Route - redirect to login */}
      <Route path="/" component={Login} />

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
