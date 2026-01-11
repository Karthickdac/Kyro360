import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { Home, User, ShoppingBag, LayoutDashboard, LogOut, Menu, X, MessageCircle, Package, ClipboardList, CreditCard, HardDrive } from "lucide-react";
import { useState } from "react";
import kyroLogo from "@assets/Find._Fix._Secure_1767339881225.png";

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
}

const customerNav: NavItem[] = [
  { label: "Home", href: "/customer", icon: <Home className="w-4 h-4" /> },
  { label: "Products", href: "/customer/products", icon: <Package className="w-4 h-4" /> },
  { label: "My Orders", href: "/customer/orders", icon: <ClipboardList className="w-4 h-4" /> },
  { label: "My Requests", href: "/customer/requests", icon: <ShoppingBag className="w-4 h-4" /> },
  { label: "My NVRs", href: "/customer/nvrs", icon: <HardDrive className="w-4 h-4" /> },
  { label: "Messages", href: "/customer/messages", icon: <MessageCircle className="w-4 h-4" /> },
  { label: "Profile", href: "/customer/profile", icon: <User className="w-4 h-4" /> },
];

const providerNav: NavItem[] = [
  { label: "Dashboard", href: "/provider", icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: "My Leads", href: "/provider/leads", icon: <ShoppingBag className="w-4 h-4" /> },
  { label: "Products", href: "/provider/products", icon: <Package className="w-4 h-4" /> },
  { label: "My Orders", href: "/provider/orders", icon: <ClipboardList className="w-4 h-4" /> },
  { label: "NVR Management", href: "/provider/nvrs", icon: <HardDrive className="w-4 h-4" /> },
  { label: "Messages", href: "/provider/messages", icon: <MessageCircle className="w-4 h-4" /> },
  { label: "Profile", href: "/provider/profile", icon: <User className="w-4 h-4" /> },
];

const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: "Customers", href: "/admin/customers", icon: <User className="w-4 h-4" /> },
  { label: "Partners", href: "/admin/partners", icon: <User className="w-4 h-4" /> },
  { label: "Products", href: "/admin/products", icon: <Package className="w-4 h-4" /> },
  { label: "Orders", href: "/admin/orders", icon: <ClipboardList className="w-4 h-4" /> },
  { label: "Leads", href: "/admin/leads", icon: <ShoppingBag className="w-4 h-4" /> },
  { label: "NVRs", href: "/admin/nvrs", icon: <HardDrive className="w-4 h-4" /> },
  { label: "Plans", href: "/admin/plans", icon: <CreditCard className="w-4 h-4" /> },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { mutate: logout } = useLogout();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nav = user?.role === "admin" ? adminNav : user?.role === "provider" ? providerNav : customerNav;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#0f1c3f] text-white flex-col">
        <div className="p-4 border-b border-white/10">
          <img src={kyroLogo} alt="Kyro 360" className="h-12" />
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>
              <a
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  location === item.href ? "bg-white/10" : "hover:bg-white/5"
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, "-")}`}
              >
                {item.icon}
                {item.label}
              </a>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <Button variant="ghost" className="w-full justify-start text-white" onClick={() => logout()} data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex-1 flex flex-col">
        <header className="md:hidden flex items-center justify-between p-4 border-b bg-[#0f1c3f]">
          <img src={kyroLogo} alt="Kyro 360" className="h-8" />
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
          </Button>
        </header>

        {/* Mobile Nav */}
        {mobileOpen && (
          <nav className="md:hidden bg-[#0f1c3f] text-white p-4 space-y-1">
            {nav.map((item) => (
              <Link key={item.href} href={item.href}>
                <a
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                    location === item.href ? "bg-white/10" : ""
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.icon}
                  {item.label}
                </a>
              </Link>
            ))}
            <Button variant="ghost" className="w-full justify-start text-white mt-4" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </nav>
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
