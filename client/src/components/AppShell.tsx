import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { Home, User, Users, ShoppingBag, LayoutDashboard, LogOut, Menu, X, MessageCircle, MessageSquare, Package, ClipboardList, CreditCard, HardDrive, AlertTriangle, Bell, Check, FileText, Wallet, Receipt, Settings, BarChart3, Headphones, Video, ChevronDown, IndianRupee, Radio, ScrollText } from "lucide-react";
import { PushNotificationToggle } from "@/components/PushNotificationToggle";
import { PushNotificationPrompt } from "@/components/PushNotificationPrompt";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  permission?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

interface Notification {
  id: number;
  userId: string;
  type: string;
  entityType: string | null;
  entityId: number | null;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const customerNav: NavItem[] = [
  { label: "Home", href: "/customer", icon: <Home className="w-4 h-4" /> },
  { label: "Products", href: "/customer/products", icon: <Package className="w-4 h-4" /> },
  { label: "My Orders", href: "/customer/orders", icon: <ClipboardList className="w-4 h-4" /> },
  { label: "My Requests", href: "/customer/requests", icon: <ShoppingBag className="w-4 h-4" /> },
  { label: "My Bills", href: "/customer/bills", icon: <Receipt className="w-4 h-4" /> },
  { label: "My NVRs", href: "/customer/nvrs", icon: <HardDrive className="w-4 h-4" /> },
  { label: "NVR Issues", href: "/customer/nvr-issues", icon: <AlertTriangle className="w-4 h-4" /> },
  { label: "Messages", href: "/customer/messages", icon: <MessageCircle className="w-4 h-4" /> },
  { label: "Profile", href: "/customer/profile", icon: <User className="w-4 h-4" /> },
];

const providerNav: NavItem[] = [
  { label: "Dashboard", href: "/provider", icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: "My Leads", href: "/provider/leads", icon: <ShoppingBag className="w-4 h-4" /> },
  { label: "Quotations", href: "/provider/quotations", icon: <FileText className="w-4 h-4" /> },
  { label: "My Bills", href: "/provider/bills", icon: <Receipt className="w-4 h-4" /> },
  { label: "Wallet", href: "/provider/wallet", icon: <Wallet className="w-4 h-4" /> },
  { label: "Products", href: "/provider/products", icon: <Package className="w-4 h-4" /> },
  { label: "My Orders", href: "/provider/orders", icon: <ClipboardList className="w-4 h-4" /> },
  { label: "NVR Management", href: "/provider/nvrs", icon: <HardDrive className="w-4 h-4" /> },
  { label: "NVR Issues", href: "/provider/nvr-issues", icon: <AlertTriangle className="w-4 h-4" /> },
  { label: "Workers", href: "/provider/labourers", icon: <Users className="w-4 h-4" /> },
  { label: "Technical Support", href: "/support", icon: <Headphones className="w-4 h-4" /> },
  { label: "Messages", href: "/provider/messages", icon: <MessageCircle className="w-4 h-4" /> },
  { label: "Profile", href: "/provider/profile", icon: <User className="w-4 h-4" /> },
];

const adminNavGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: <LayoutDashboard className="w-4 h-4" />, permission: "dashboard:view" },
      { label: "Reports", href: "/admin/reports", icon: <BarChart3 className="w-4 h-4" />, permission: "dashboard:view" },
    ],
  },
  {
    label: "Users",
    items: [
      { label: "Customers", href: "/admin/customers", icon: <User className="w-4 h-4" />, permission: "customers:view" },
      { label: "Partners", href: "/admin/partners", icon: <User className="w-4 h-4" />, permission: "partners:view" },
      { label: "Worker Approvals", href: "/admin/labour-approvals", icon: <Users className="w-4 h-4" />, permission: "workers:view" },
    ],
  },
  {
    label: "Business",
    items: [
      { label: "Products", href: "/admin/products", icon: <Package className="w-4 h-4" />, permission: "products:view" },
      { label: "Orders", href: "/admin/orders", icon: <ClipboardList className="w-4 h-4" />, permission: "orders:view" },
      { label: "Leads", href: "/admin/leads", icon: <ShoppingBag className="w-4 h-4" />, permission: "leads:view" },
      { label: "Billing", href: "/admin/billing", icon: <Receipt className="w-4 h-4" />, permission: "billing:view" },
      { label: "Accounts", href: "/admin/accounts", icon: <IndianRupee className="w-4 h-4" />, permission: "billing:view" },
      { label: "Plans", href: "/admin/plans", icon: <CreditCard className="w-4 h-4" />, permission: "plans:view" },
    ],
  },
  {
    label: "NVR Management",
    items: [
      { label: "NVRs", href: "/admin/nvrs", icon: <HardDrive className="w-4 h-4" />, permission: "nvrs:view" },
      { label: "NVR Issues", href: "/admin/nvr-issues", icon: <AlertTriangle className="w-4 h-4" />, permission: "nvr_issues:view" },
    ],
  },
  {
    label: "Support",
    items: [
      { label: "Support Dashboard", href: "/admin/support-dashboard", icon: <Headphones className="w-4 h-4" />, permission: "support:view" },
      { label: "Support Queue", href: "/admin/support-queue", icon: <Video className="w-4 h-4" />, permission: "support:view" },
      { label: "Support Team", href: "/admin/support-team", icon: <Users className="w-4 h-4" />, permission: "support:view" },
      { label: "Support Tariffs", href: "/admin/support-tariffs", icon: <Settings className="w-4 h-4" />, permission: "support:view" },
    ],
  },
  {
    label: "Access Control",
    items: [
      { label: "Roles", href: "/admin/roles", icon: <Settings className="w-4 h-4" />, permission: "roles:view" },
      { label: "Admin Users", href: "/admin/roles?tab=users", icon: <Users className="w-4 h-4" />, permission: "roles:view" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Payment Settings", href: "/admin/payment-settings", icon: <Settings className="w-4 h-4" />, permission: "settings:view" },
      { label: "SMS/WhatsApp", href: "/admin/system-settings", icon: <MessageSquare className="w-4 h-4" />, permission: "settings:view" },
      { label: "Broadcast", href: "/admin/broadcast", icon: <Radio className="w-4 h-4" />, permission: "broadcast:view" },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: <ScrollText className="w-4 h-4" />, permission: "settings:view" },
    ],
  },
];

// Flatten for simple navigation (for support team members who need flat list)
const adminNav: NavItem[] = adminNavGroups.flatMap(g => g.items);

function NotificationBell({ unreadCount, isMobile = false }: { unreadCount: number; isMobile?: boolean }) {
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: open,
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PATCH", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/count"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/notifications/mark-all-read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/count"] });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markReadMutation.mutate(notification.id);
    }
    setOpen(false);
    if (notification.entityType === "nvr_issue" && notification.entityId) {
      const basePath = window.location.pathname.startsWith("/admin") ? "/admin" : 
                       window.location.pathname.startsWith("/provider") ? "/provider" : "/customer";
      navigate(`${basePath}/nvr-issues`);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button 
          className="relative p-1 rounded-md hover:bg-white/10 transition-colors"
          data-testid="button-notifications"
        >
          <Bell className={`${isMobile ? "w-5 h-5" : "w-5 h-5"} text-white/70`} />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className={`absolute -top-1 -right-1 ${isMobile ? "h-4 w-4 text-[10px]" : "h-5 w-5 text-xs"} p-0 flex items-center justify-center`}
              data-testid="badge-notification-count"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-3 border-b">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => markAllReadMutation.mutate()}
              disabled={markAllReadMutation.isPending}
              data-testid="button-mark-all-read"
            >
              <Check className="w-3 h-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="h-[300px]">
          {isLoading ? (
            <div className="p-4 text-center text-muted-foreground">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">No notifications</div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`w-full text-left p-3 hover:bg-muted/50 transition-colors ${
                    !notification.isRead ? "bg-primary/5" : ""
                  }`}
                  data-testid={`notification-item-${notification.id}`}
                >
                  <div className="flex items-start gap-2">
                    {!notification.isRead && (
                      <span className="mt-1.5 w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                    )}
                    <div className={!notification.isRead ? "" : "ml-4"}>
                      <p className="font-medium text-sm">{notification.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

interface AdminPermissions {
  role: { name: string; displayName: string } | null;
  permissions: string[];
  isSuperAdmin: boolean;
  isSupportTeamMember: boolean;
}

const SUPPORT_TEAM_ALLOWED_ROUTE_PREFIXES = [
  "/admin/support-dashboard",
  "/admin/support-queue",
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { mutate: logout } = useLogout();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Overview": true,
    "Users": true,
    "Business": true,
    "NVR Management": true,
    "Support": true,
    "Access Control": true,
    "Settings": true,
  });

  const toggleGroup = (label: string) => {
    setOpenGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const { data: notificationCount } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/count"],
    enabled: !!user,
    refetchInterval: 30000,
  });

  const { data: adminPermissions } = useQuery<AdminPermissions>({
    queryKey: ["/api/admin/me/permissions"],
    enabled: user?.role === "admin",
  });

  const unreadCount = notificationCount?.count ?? 0;

  const getFilteredAdminNav = (): NavItem[] => {
    if (!adminPermissions) return [];
    // Support team members can only access support-related pages
    if (adminPermissions.isSupportTeamMember && !adminPermissions.isSuperAdmin) {
      return adminNav.filter(item => 
        SUPPORT_TEAM_ALLOWED_ROUTE_PREFIXES.some(prefix => item.href.startsWith(prefix))
      );
    }
    if (adminPermissions.isSuperAdmin) return adminNav;
    return adminNav.filter(item => 
      !item.permission || adminPermissions.permissions.includes(item.permission)
    );
  };

  const getFilteredAdminNavGroups = (): NavGroup[] => {
    if (!adminPermissions) return [];
    // Support team members can only access support-related pages
    if (adminPermissions.isSupportTeamMember && !adminPermissions.isSuperAdmin) {
      return [{
        label: "Support",
        items: adminNav.filter(item => 
          SUPPORT_TEAM_ALLOWED_ROUTE_PREFIXES.some(prefix => item.href.startsWith(prefix))
        ),
      }];
    }
    if (adminPermissions.isSuperAdmin) return adminNavGroups;
    return adminNavGroups.map(group => ({
      ...group,
      items: group.items.filter(item =>
        !item.permission || adminPermissions.permissions.includes(item.permission)
      ),
    })).filter(group => group.items.length > 0);
  };

  const nav = user?.role === "admin" ? getFilteredAdminNav() : user?.role === "provider" ? providerNav : customerNav;
  const navGroups = user?.role === "admin" ? getFilteredAdminNavGroups() : null;
  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#0f1c3f] text-white flex-col">
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
          <span className="text-lg font-extrabold tracking-wide">
              <span className="text-white">KY</span>
              <span className="text-[#e31837]">RO</span>
              <span className="text-white"> 360</span>
            </span>
          <div className="flex items-center gap-1">
            <PushNotificationToggle />
            <NotificationBell unreadCount={unreadCount} />
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {isAdmin && navGroups ? (
            navGroups.map((group) => (
              <Collapsible
                key={group.label}
                open={openGroups[group.label] ?? true}
                onOpenChange={() => toggleGroup(group.label)}
                className="mb-2"
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-white/70 uppercase tracking-wider hover:bg-white/5 rounded-md transition-colors">
                  <span>{group.label}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openGroups[group.label] ? "rotate-180" : ""}`} />
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-1">
                  {group.items.map((item) => (
                    <Link 
                      key={item.href} 
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                        location === item.href || location.startsWith(item.href.split('?')[0]) ? "bg-white/10" : "hover:bg-white/5"
                      }`}
                      data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            ))
          ) : (
            nav.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  location === item.href ? "bg-white/10" : "hover:bg-white/5"
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, "-")}`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))
          )}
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
          <span className="text-lg font-extrabold tracking-wide">
            <span className="text-white">KY</span>
            <span className="text-[#e31837]">RO</span>
            <span className="text-white"> 360</span>
          </span>
          <div className="flex items-center gap-2">
            <PushNotificationToggle />
            <NotificationBell unreadCount={unreadCount} isMobile />
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5 text-white" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0 bg-[#0f1c3f] border-r-white/10">
                <div className="flex flex-col h-full">
                  <div className="p-4 border-b border-white/10">
                    <span className="text-lg font-extrabold tracking-wide">
                      <span className="text-white">KY</span>
                      <span className="text-[#e31837]">RO</span>
                      <span className="text-white"> 360</span>
                    </span>
                  </div>
                  <nav className="flex-1 p-4 space-y-1 overflow-y-auto text-white">
                    {isAdmin && navGroups ? (
                      navGroups.map((group) => (
                        <Collapsible
                          key={group.label}
                          open={openGroups[group.label] ?? true}
                          onOpenChange={() => toggleGroup(group.label)}
                          className="mb-2"
                        >
                          <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-white/70 uppercase tracking-wider hover:bg-white/5 rounded-md transition-colors">
                            <span>{group.label}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openGroups[group.label] ? "rotate-180" : ""}`} />
                          </CollapsibleTrigger>
                          <CollapsibleContent className="mt-1">
                            {group.items.map((item) => (
                              <Link 
                                key={item.href} 
                                href={item.href}
                                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                                  location === item.href || location.startsWith(item.href.split('?')[0]) ? "bg-white/10" : ""
                                }`}
                                onClick={() => setMobileOpen(false)}
                              >
                                {item.icon}
                                {item.label}
                              </Link>
                            ))}
                          </CollapsibleContent>
                        </Collapsible>
                      ))
                    ) : (
                      nav.map((item) => (
                        <Link 
                          key={item.href} 
                          href={item.href}
                          className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                            location === item.href ? "bg-white/10" : ""
                          }`}
                          onClick={() => setMobileOpen(false)}
                        >
                          {item.icon}
                          {item.label}
                        </Link>
                      ))
                    )}
                  </nav>
                  <div className="p-4 border-t border-white/10">
                    <Button variant="ghost" className="w-full justify-start text-white" onClick={() => { logout(); setMobileOpen(false); }} data-testid="button-mobile-logout">
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">{children}</main>
      </div>

      {/* Push Notification First-time Prompt */}
      <PushNotificationPrompt />
    </div>
  );
}
