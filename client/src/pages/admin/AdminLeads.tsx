import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { AppShell } from "@/components/AppShell";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Clock, UserPlus, Loader2, Phone, MapPin, User, Store, Search, Filter, 
  CheckCircle, XCircle, AlertCircle, RefreshCw, Calendar, FileText, 
  DollarSign, Star, MessageSquare, Eye, AlertTriangle, Briefcase, Plus, Trash2, Share2
} from "lucide-react";
import { useState, useMemo } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { SiWhatsapp } from "react-icons/si";
import type { Lead, Provider } from "@shared/schema";
import { districtsList, getCitiesForDistrict } from "@/lib/tamilnadu-locations";

interface LeadWithDetails extends Lead {
  customerName?: string;
  customerPhone?: string;
  customerCity?: string;
  customerDistrict?: string;
  providerName?: string;
  providerPhone?: string;
}

interface LeadActivity {
  id: number;
  leadId: number;
  userId: string;
  activityType: string;
  previousValue?: string;
  newValue?: string;
  notes?: string;
  isInternal?: boolean;
  createdAt: string;
  userName?: string;
}

export default function AdminLeads() {
  const { toast } = useToast();
  const [selectedProvider, setSelectedProvider] = useState<Record<number, string>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [reassignDialogOpen, setReassignDialogOpen] = useState(false);
  const [reassignLead, setReassignLead] = useState<LeadWithDetails | null>(null);
  const [reassignProviderId, setReassignProviderId] = useState<string>("");
  const [reassignReason, setReassignReason] = useState("");
  const [showAllReassignProviders, setShowAllReassignProviders] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadWithDetails | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteLead, setDeleteLead] = useState<LeadWithDetails | null>(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createProviderPopoverOpen, setCreateProviderPopoverOpen] = useState(false);
  const [createProviderSearch, setCreateProviderSearch] = useState("");
  const [customerSearching, setCustomerSearching] = useState(false);
  const [foundCustomer, setFoundCustomer] = useState<{ id: string; name: string; phone: string; city?: string; district?: string } | null>(null);
  const [createFormData, setCreateFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerCity: "",
    customerDistrict: "",
    description: "",
    priority: "normal",
    providerId: "",
  });

  const { data: leads, isLoading: leadsLoading } = useQuery<LeadWithDetails[]>({
    queryKey: ["/api/admin/leads/detailed"],
  });

  const { data: providersResponse } = useQuery<{ data: Provider[]; total: number }>({
    queryKey: ["/api/providers"],
  });
  const providers = providersResponse?.data || [];

  const { data: allProvidersResponse } = useQuery<{ data: Provider[]; total: number }>({
    queryKey: ["/api/admin/partners", "all"],
    queryFn: async () => {
      const response = await fetch("/api/admin/partners?limit=1000", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch partners");
      return response.json();
    },
  });
  const allProviders = allProvidersResponse?.data || [];

  const filteredCreateProviders = useMemo(() => {
    if (!createProviderSearch) return allProviders;
    const search = createProviderSearch.toLowerCase();
    return allProviders.filter((p: Provider) => 
      p.shopName?.toLowerCase().includes(search) ||
      p.ownerName?.toLowerCase().includes(search) ||
      p.shopContact?.includes(search) ||
      p.shopCity?.toLowerCase().includes(search)
    );
  }, [allProviders, createProviderSearch]);

  const selectedCreateProvider = allProviders.find((p: Provider) => String(p.id) === createFormData.providerId);

  const searchCustomerByPhone = async (phone: string) => {
    if (!phone || phone.length < 10) {
      toast({ title: "Please enter a valid phone number", variant: "destructive" });
      return;
    }
    setCustomerSearching(true);
    try {
      const response = await fetch(`/api/admin/customers?search=${encodeURIComponent(phone)}&limit=10`, {
        credentials: "include"
      });
      if (!response.ok) throw new Error("Search failed");
      const result = await response.json();
      const customers = result.data || [];
      const matchedCustomer = customers.find((c: any) => c.phoneNumber === phone);
      if (matchedCustomer) {
        setFoundCustomer({
          id: matchedCustomer.id,
          name: matchedCustomer.fullName || "",
          phone: matchedCustomer.phoneNumber,
          city: matchedCustomer.city,
          district: matchedCustomer.district,
        });
        setCreateFormData(prev => ({
          ...prev,
          customerName: matchedCustomer.fullName || "",
          customerCity: matchedCustomer.city || "",
          customerDistrict: matchedCustomer.district || "",
        }));
        toast({ title: "Customer found", description: `${matchedCustomer.fullName} - ${matchedCustomer.phoneNumber}` });
      } else {
        setFoundCustomer(null);
        toast({ title: "No customer found", description: "A new customer will be created" });
      }
    } catch (error) {
      toast({ title: "Search failed", variant: "destructive" });
    } finally {
      setCustomerSearching(false);
    }
  };

  const { data: activities } = useQuery<LeadActivity[]>({
    queryKey: [`/api/leads/${selectedLead?.id}/activities`],
    enabled: !!selectedLead && detailsDialogOpen,
  });

  const assignLead = useMutation({
    mutationFn: async ({ leadId, providerId }: { leadId: number; providerId: number }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/assign`, { providerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads/detailed"] });
      toast({ title: "Lead assigned successfully" });
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ leadId, status }: { leadId: number; status: string }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/workflow-status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads/detailed"] });
      toast({ title: "Status updated" });
    },
  });

  const updatePriority = useMutation({
    mutationFn: async ({ leadId, priority }: { leadId: number; priority: string }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/priority`, { priority });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads/detailed"] });
      toast({ title: "Priority updated" });
    },
  });

  const reassignLeadMutation = useMutation({
    mutationFn: async ({ leadId, providerId, reason }: { leadId: number; providerId: number; reason: string }) => {
      await apiRequest("PATCH", `/api/admin/leads/${leadId}/reassign`, { providerId, reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads/detailed"] });
      toast({ title: "Lead reassigned successfully" });
      setReassignDialogOpen(false);
      setReassignLead(null);
      setReassignProviderId("");
      setReassignReason("");
    },
    onError: () => {
      toast({ variant: "destructive", title: "Failed to reassign lead" });
    },
  });

  const createLeadMutation = useMutation({
    mutationFn: async (data: typeof createFormData) => {
      return apiRequest("POST", "/api/admin/leads", {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerCity: data.customerCity || undefined,
        customerDistrict: data.customerDistrict || undefined,
        description: data.description,
        priority: data.priority,
        source: "manual",
        providerId: data.providerId ? parseInt(data.providerId) : undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads/detailed"] });
      toast({ title: "Lead created successfully" });
      setCreateDialogOpen(false);
      setCreateFormData({
        customerName: "",
        customerPhone: "",
        customerCity: "",
        customerDistrict: "",
        description: "",
        priority: "normal",
        providerId: "",
      });
      setCreateProviderSearch("");
      setFoundCustomer(null);
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Failed to create lead", description: error?.message || "Please try again" });
    },
  });

  const deleteLeadMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      await apiRequest("DELETE", `/api/admin/leads/${id}`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads/detailed"] });
      toast({ title: "Lead deleted successfully" });
      setDeleteDialogOpen(false);
      setDeleteLead(null);
      setDeleteReason("");
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Failed to delete lead", description: error?.message || "Please try again" });
    },
  });

  const openDeleteDialog = (lead: LeadWithDetails) => {
    setDeleteLead(lead);
    setDeleteReason("");
    setDeleteDialogOpen(true);
  };

  const handleDeleteLead = () => {
    if (!deleteLead || !deleteReason.trim()) return;
    deleteLeadMutation.mutate({ id: deleteLead.id, reason: deleteReason.trim() });
  };

  const handleCreateLead = () => {
    if (!createFormData.customerName.trim() || !createFormData.customerPhone.trim() || !createFormData.description.trim()) {
      toast({ variant: "destructive", description: "Please fill in all required fields" });
      return;
    }
    createLeadMutation.mutate(createFormData);
  };

  const openReassignDialog = (lead: LeadWithDetails) => {
    setReassignLead(lead);
    setReassignProviderId("");
    setReassignReason("");
    setShowAllReassignProviders(false);
    setReassignDialogOpen(true);
  };

  const openDetailsDialog = (lead: LeadWithDetails) => {
    setSelectedLead(lead);
    setDetailsDialogOpen(true);
  };

  const handleReassign = () => {
    if (!reassignLead || !reassignProviderId || !reassignReason.trim()) {
      toast({ variant: "destructive", description: "Please select a provider and provide a reason" });
      return;
    }
    reassignLeadMutation.mutate({
      leadId: reassignLead.id,
      providerId: parseInt(reassignProviderId),
      reason: reassignReason.trim(),
    });
  };

  const statusConfig: Record<string, { color: string; icon: typeof CheckCircle; label: string }> = {
    new: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300", icon: AlertCircle, label: "New" },
    assigned: { color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300", icon: UserPlus, label: "Assigned" },
    site_visit_scheduled: { color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300", icon: Calendar, label: "Visit Scheduled" },
    site_visit_done: { color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300", icon: CheckCircle, label: "Visit Done" },
    quotation_sent: { color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300", icon: FileText, label: "Quotation Sent" },
    quotation_approved: { color: "bg-lime-100 text-lime-700 dark:bg-lime-900 dark:text-lime-300", icon: CheckCircle, label: "Quotation Approved" },
    work_in_progress: { color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300", icon: Briefcase, label: "Work in Progress" },
    work_completed: { color: "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300", icon: CheckCircle, label: "Work Completed" },
    payment_pending: { color: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300", icon: DollarSign, label: "Payment Pending" },
    payment_collected: { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300", icon: DollarSign, label: "Payment Collected" },
    closed: { color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300", icon: CheckCircle, label: "Closed" },
    cancelled: { color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300", icon: XCircle, label: "Cancelled" },
  };

  const priorityConfig: Record<string, { color: string; label: string }> = {
    urgent: { color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300", label: "Urgent" },
    high: { color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300", label: "High" },
    normal: { color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300", label: "Normal" },
    low: { color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300", label: "Low" },
  };

  const inProgressStatuses = ["site_visit_scheduled", "site_visit_done", "quotation_sent", "quotation_approved", "work_in_progress", "work_completed", "payment_pending", "payment_collected"];

  const shareLeadToWhatsApp = (lead: LeadWithDetails) => {
    const status = statusConfig[lead.status as keyof typeof statusConfig]?.label || lead.status;
    const priority = priorityConfig[lead.priority as keyof typeof priorityConfig]?.label || lead.priority;
    const lines = [
      `*Kyro 360 - Lead #${lead.id}*`,
      ``,
      `*Status:* ${status}`,
      `*Priority:* ${priority}`,
      `*Description:* ${lead.description || "N/A"}`,
      ``,
      `*Customer Details:*`,
      `Name: ${lead.customerName || "N/A"}`,
      `Phone: ${lead.customerPhone || "N/A"}`,
      lead.customerDistrict ? `Location: ${lead.customerCity ? lead.customerCity + ", " : ""}${lead.customerDistrict}` : "",
      ``,
      lead.providerName ? `*Assigned Provider:* ${lead.providerName}` : "*Assigned Provider:* Not assigned",
      lead.providerPhone ? `Provider Phone: ${lead.providerPhone}` : "",
      ``,
      `*Created:* ${lead.createdAt ? format(new Date(lead.createdAt), "PPp") : "N/A"}`,
      ``,
      `Visit: https://www.kyro360.com`,
    ].filter(Boolean).join("\n");
    const url = `https://wa.me/?text=${encodeURIComponent(lines)}`;
    window.open(url, "_blank");
  };

  const sendLeadToPartnerWhatsApp = (lead: LeadWithDetails) => {
    if (!lead.providerPhone) {
      toast({ title: "No partner phone number available", variant: "destructive" });
      return;
    }
    const phone = lead.providerPhone.replace(/[^0-9]/g, "");
    const formattedPhone = phone.startsWith("91") ? phone : `91${phone}`;
    const status = statusConfig[lead.status as keyof typeof statusConfig]?.label || lead.status;
    const priority = priorityConfig[lead.priority as keyof typeof priorityConfig]?.label || lead.priority;
    const lines = [
      `*Kyro 360 - Lead #${lead.id}*`,
      ``,
      `*Status:* ${status}`,
      `*Priority:* ${priority}`,
      `*Description:* ${lead.description || "N/A"}`,
      ``,
      `*Customer Details:*`,
      `Name: ${lead.customerName || "N/A"}`,
      `Phone: ${lead.customerPhone || "N/A"}`,
      lead.customerDistrict ? `Location: ${lead.customerCity ? lead.customerCity + ", " : ""}${lead.customerDistrict}` : "",
      ``,
      `*Created:* ${lead.createdAt ? format(new Date(lead.createdAt), "PPp") : "N/A"}`,
      ``,
      `Visit: https://www.kyro360.com`,
    ].filter(Boolean).join("\n");
    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(lines)}`;
    window.open(url, "_blank");
  };
  
  const filteredLeads = leads?.filter(lead => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = (
      lead.description?.toLowerCase().includes(searchLower) ||
      lead.customerName?.toLowerCase().includes(searchLower) ||
      lead.customerPhone?.includes(searchTerm) ||
      lead.providerName?.toLowerCase().includes(searchLower) ||
      String(lead.id).includes(searchTerm)
    );
    
    let matchesStatus = statusFilter === "all" || lead.status === statusFilter;
    if (statusFilter === "in_progress") {
      matchesStatus = inProgressStatuses.includes(lead.status);
    }
    const matchesPriority = priorityFilter === "all" || lead.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const statusCounts = {
    all: leads?.length || 0,
    new: leads?.filter(l => l.status === "new").length || 0,
    assigned: leads?.filter(l => l.status === "assigned").length || 0,
    in_progress: leads?.filter(l => ["site_visit_scheduled", "site_visit_done", "quotation_sent", "quotation_approved", "work_in_progress", "work_completed", "payment_pending", "payment_collected"].includes(l.status)).length || 0,
    closed: leads?.filter(l => l.status === "closed").length || 0,
    cancelled: leads?.filter(l => l.status === "cancelled").length || 0,
  };

  const getActivityTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      status_change: "Status Changed",
      priority_change: "Priority Changed",
      reassignment: "Lead Reassigned",
      site_visit_scheduled: "Site Visit Scheduled",
      site_visit_completed: "Site Visit Completed",
      quotation_sent: "Quotation Sent",
      quotation_approved: "Quotation Approved",
      work_started: "Work Started",
      work_completed: "Work Completed",
      payment_requested: "Payment Requested",
      payment_collected: "Payment Collected",
      satisfaction_code_sent: "Satisfaction Code Sent",
      lead_closed: "Lead Closed",
      note: "Note Added",
    };
    return labels[type] || type;
  };

  if (leadsLoading) {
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
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold" data-testid="text-page-title">Leads Management</h1>
            <p className="text-muted-foreground text-sm md:text-base">View, assign, and track all customer leads</p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-lead">
            <Plus className="w-4 h-4 mr-2" />
            Create Lead
          </Button>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3">
          <Card 
            className={`cursor-pointer transition-all ${statusFilter === "all" ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setStatusFilter("all")}
            data-testid="filter-all"
          >
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-lg md:text-2xl font-bold">{statusCounts.all}</p>
              <p className="text-[10px] md:text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card 
            className={`cursor-pointer transition-all ${statusFilter === "new" ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setStatusFilter("new")}
            data-testid="filter-new"
          >
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-lg md:text-2xl font-bold text-blue-600">{statusCounts.new}</p>
              <p className="text-[10px] md:text-xs text-muted-foreground">New</p>
            </CardContent>
          </Card>
          <Card 
            className={`cursor-pointer transition-all ${statusFilter === "assigned" ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setStatusFilter("assigned")}
            data-testid="filter-assigned"
          >
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-lg md:text-2xl font-bold text-yellow-600">{statusCounts.assigned}</p>
              <p className="text-[10px] md:text-xs text-muted-foreground">Assigned</p>
            </CardContent>
          </Card>
          <Card 
            className={`cursor-pointer transition-all ${statusFilter === "in_progress" ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setStatusFilter("in_progress")}
            data-testid="filter-in-progress"
          >
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-lg md:text-2xl font-bold text-purple-600">{statusCounts.in_progress}</p>
              <p className="text-[10px] md:text-xs text-muted-foreground">Active</p>
            </CardContent>
          </Card>
          <Card 
            className={`cursor-pointer transition-all ${statusFilter === "closed" ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setStatusFilter("closed")}
            data-testid="filter-closed"
          >
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-lg md:text-2xl font-bold text-green-600">{statusCounts.closed}</p>
              <p className="text-[10px] md:text-xs text-muted-foreground">Closed</p>
            </CardContent>
          </Card>
          <Card 
            className={`cursor-pointer transition-all ${statusFilter === "cancelled" ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setStatusFilter("cancelled")}
            data-testid="filter-cancelled"
          >
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-lg md:text-2xl font-bold text-red-600">{statusCounts.cancelled}</p>
              <p className="text-[10px] md:text-xs text-muted-foreground">Cancel</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-4 flex-wrap items-center">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-search-leads"
              placeholder="Search by ID, customer, provider, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[150px]" data-testid="select-priority-filter">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          {filteredLeads?.map((lead) => {
            const config = statusConfig[lead.status] || statusConfig.new;
            const StatusIcon = config.icon;
            const prioConfig = priorityConfig[lead.priority || "normal"] || priorityConfig.normal;
            
            return (
              <Card key={lead.id} data-testid={`card-lead-${lead.id}`}>
                <CardContent className="p-4">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-lg">Lead #{lead.id}</span>
                          <Badge className={config.color}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {config.label}
                          </Badge>
                          <Badge className={prioConfig.color}>
                            {lead.priority === "urgent" && <AlertTriangle className="w-3 h-3 mr-1" />}
                            {prioConfig.label}
                          </Badge>
                          {lead.source && lead.source !== "web" && (
                            <Badge variant="outline">{lead.source}</Badge>
                          )}
                        </div>

                        <p className="text-foreground">{lead.description || "No description provided"}</p>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Customer Details</p>
                            <div className="space-y-1 text-sm">
                              <div className="flex items-center gap-2">
                                <User className="w-3 h-3 text-muted-foreground" />
                                <span data-testid={`text-customer-name-${lead.id}`}>
                                  {lead.customerName || "Unknown Customer"}
                                </span>
                              </div>
                              {lead.customerPhone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="w-3 h-3 text-muted-foreground" />
                                  <span data-testid={`text-customer-phone-${lead.id}`}>{lead.customerPhone}</span>
                                </div>
                              )}
                              {(lead.customerDistrict || lead.customerCity) && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-3 h-3 text-muted-foreground" />
                                  <span>{[lead.customerDistrict, lead.customerCity].filter(Boolean).join(', ')}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {lead.providerId && (
                            <div className="space-y-2">
                              <p className="text-sm font-medium text-muted-foreground">Assigned Provider</p>
                              <div className="space-y-1 text-sm">
                                <div className="flex items-center gap-2">
                                  <Store className="w-3 h-3 text-muted-foreground" />
                                  <span data-testid={`text-provider-name-${lead.id}`}>
                                    {lead.providerName || `Provider #${lead.providerId}`}
                                  </span>
                                </div>
                                {lead.providerPhone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="w-3 h-3 text-muted-foreground" />
                                    <span>{lead.providerPhone}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {(lead.quotationAmount || lead.siteVisitScheduledAt || lead.paymentAmount) && (
                          <div className="flex flex-wrap gap-4 pt-2 border-t">
                            {lead.siteVisitScheduledAt && (
                              <div className="text-sm">
                                <span className="text-muted-foreground">Visit: </span>
                                <span>{format(new Date(lead.siteVisitScheduledAt), "PP")}</span>
                              </div>
                            )}
                            {lead.quotationAmount && (
                              <div className="text-sm">
                                <span className="text-muted-foreground">Quote: </span>
                                <span className="font-medium">₹{Number(lead.quotationAmount).toLocaleString()}</span>
                              </div>
                            )}
                            {lead.paymentAmount && (
                              <div className="text-sm">
                                <span className="text-muted-foreground">Payment: </span>
                                <span className="font-medium">₹{Number(lead.paymentAmount).toLocaleString()}</span>
                              </div>
                            )}
                            {lead.customerRating && (
                              <div className="text-sm flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                <span>{lead.customerRating}/5</span>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Created: {lead.createdAt ? format(new Date(lead.createdAt), "PPp") : "Recently"}
                          </div>
                          {lead.updatedAt && lead.updatedAt !== lead.createdAt && (
                            <div className="flex items-center gap-1">
                              Updated: {format(new Date(lead.updatedAt), "PPp")}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 min-w-[200px]">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => openDetailsDialog(lead)}
                            data-testid={`button-view-details-${lead.id}`}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => shareLeadToWhatsApp(lead)}
                            data-testid={`button-share-lead-${lead.id}`}
                            title="Share lead details"
                          >
                            <Share2 className="w-4 h-4 text-green-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => sendLeadToPartnerWhatsApp(lead)}
                            data-testid={`button-whatsapp-partner-${lead.id}`}
                            title="Send to partner WhatsApp"
                            disabled={!lead.providerPhone}
                          >
                            <SiWhatsapp className="w-4 h-4 text-green-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(lead)}
                            data-testid={`button-delete-lead-${lead.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                        
                        {lead.status === "new" && (
                          <div className="space-y-2">
                            {(() => {
                              const filteredProviders = allProviders?.filter(p => {
                                if (!lead.customerDistrict) return true;
                                return p.shopDistrict?.toLowerCase() === lead.customerDistrict?.toLowerCase();
                              });
                              return (
                                <>
                                  {lead.customerDistrict && (
                                    <p className="text-xs text-muted-foreground">
                                      Showing providers in {lead.customerDistrict}
                                    </p>
                                  )}
                                  <Select
                                    value={selectedProvider[lead.id] || ""}
                                    onValueChange={(value) => setSelectedProvider({ ...selectedProvider, [lead.id]: value })}
                                  >
                                    <SelectTrigger data-testid={`select-provider-${lead.id}`}>
                                      <SelectValue placeholder="Select provider" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {filteredProviders?.length === 0 ? (
                                        <div className="p-2 text-sm text-muted-foreground">No providers in this area</div>
                                      ) : (
                                        filteredProviders?.map((p) => (
                                          <SelectItem key={p.id} value={String(p.id)}>
                                            {p.shopName || `Provider #${p.id}`} - {p.shopDistrict}{p.shopCity ? `, ${p.shopCity}` : ''}
                                          </SelectItem>
                                        ))
                                      )}
                                    </SelectContent>
                                  </Select>
                                </>
                              );
                            })()}
                            <Button
                              className="w-full"
                              onClick={() => {
                                const pid = selectedProvider[lead.id];
                                if (pid) assignLead.mutate({ leadId: lead.id, providerId: parseInt(pid) });
                              }}
                              disabled={!selectedProvider[lead.id] || assignLead.isPending}
                              data-testid={`button-assign-${lead.id}`}
                            >
                              <UserPlus className="w-4 h-4 mr-2" />
                              Assign Lead
                            </Button>
                          </div>
                        )}

                        {lead.status !== "new" && lead.status !== "closed" && lead.status !== "cancelled" && (
                          <div className="space-y-2">
                            <Select
                              value={lead.priority || "normal"}
                              onValueChange={(value) => updatePriority.mutate({ leadId: lead.id, priority: value })}
                            >
                              <SelectTrigger data-testid={`select-priority-${lead.id}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="urgent">Urgent</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="normal">Normal</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="outline"
                              className="w-full"
                              onClick={() => openReassignDialog(lead)}
                              data-testid={`button-reassign-${lead.id}`}
                            >
                              <RefreshCw className="w-4 h-4 mr-2" />
                              Reassign Lead
                            </Button>
                          </div>
                        )}

                        {(lead.status === "closed" || lead.status === "cancelled") && (
                          <Badge variant="outline" className="justify-center py-2">
                            {lead.status === "closed" ? "Lead Closed" : "Lead Cancelled"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filteredLeads?.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <Filter className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== "all" || priorityFilter !== "all"
                    ? "No leads match your filters" 
                    : "No leads yet"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="text-sm text-muted-foreground">
          Showing {filteredLeads?.length || 0} of {leads?.length || 0} leads
        </div>
      </div>

      {/* Lead Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Lead #{selectedLead?.id} Details</DialogTitle>
          </DialogHeader>
          
          {selectedLead && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="workflow">Workflow</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4 mt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Customer Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div><span className="text-muted-foreground">Name:</span> {selectedLead.customerName}</div>
                      <div><span className="text-muted-foreground">Phone:</span> {selectedLead.customerPhone}</div>
                      <div><span className="text-muted-foreground">City:</span> {selectedLead.customerCity}</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Provider Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div><span className="text-muted-foreground">Name:</span> {selectedLead.providerName || "Not assigned"}</div>
                      <div><span className="text-muted-foreground">Phone:</span> {selectedLead.providerPhone || "-"}</div>
                    </CardContent>
                  </Card>
                </div>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Lead Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><span className="text-muted-foreground">Description:</span> {selectedLead.description}</div>
                    <div><span className="text-muted-foreground">Status:</span> <Badge className={statusConfig[selectedLead.status]?.color}>{statusConfig[selectedLead.status]?.label}</Badge></div>
                    <div><span className="text-muted-foreground">Priority:</span> <Badge className={priorityConfig[selectedLead.priority || "normal"]?.color}>{priorityConfig[selectedLead.priority || "normal"]?.label}</Badge></div>
                    <div><span className="text-muted-foreground">Source:</span> {selectedLead.source || "web"}</div>
                  </CardContent>
                </Card>

                {(selectedLead.quotationAmount || selectedLead.paymentAmount) && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Financial Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      {selectedLead.quotationAmount && (
                        <div><span className="text-muted-foreground">Quotation Amount:</span> ₹{Number(selectedLead.quotationAmount).toLocaleString()}</div>
                      )}
                      {selectedLead.quotationNotes && (
                        <div><span className="text-muted-foreground">Quotation Notes:</span> {selectedLead.quotationNotes}</div>
                      )}
                      {selectedLead.paymentAmount && (
                        <div><span className="text-muted-foreground">Payment Amount:</span> ₹{Number(selectedLead.paymentAmount).toLocaleString()}</div>
                      )}
                      {selectedLead.paymentMethod && (
                        <div><span className="text-muted-foreground">Payment Method:</span> {selectedLead.paymentMethod}</div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {selectedLead.customerRating && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Customer Feedback</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star} 
                            className={`w-5 h-5 ${star <= selectedLead.customerRating! ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                      {selectedLead.customerFeedback && (
                        <p className="text-sm">{selectedLead.customerFeedback}</p>
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
              
              <TabsContent value="workflow" className="space-y-4 mt-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Update Status</span>
                        <Select
                          value={selectedLead.status}
                          onValueChange={(value) => {
                            updateStatus.mutate({ leadId: selectedLead.id, status: value });
                            setSelectedLead({ ...selectedLead, status: value });
                          }}
                          disabled={selectedLead.status === "closed" || selectedLead.status === "cancelled"}
                        >
                          <SelectTrigger className="w-[200px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">New</SelectItem>
                            <SelectItem value="assigned">Assigned</SelectItem>
                            <SelectItem value="site_visit_scheduled">Site Visit Scheduled</SelectItem>
                            <SelectItem value="site_visit_done">Site Visit Done</SelectItem>
                            <SelectItem value="quotation_sent">Quotation Sent</SelectItem>
                            <SelectItem value="quotation_approved">Quotation Approved</SelectItem>
                            <SelectItem value="work_in_progress">Work in Progress</SelectItem>
                            <SelectItem value="work_completed">Work Completed</SelectItem>
                            <SelectItem value="payment_pending">Payment Pending</SelectItem>
                            <SelectItem value="payment_collected">Payment Collected</SelectItem>
                            <SelectItem value="closed">Closed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="text-sm space-y-2 pt-4 border-t">
                        <p className="font-medium">Workflow Timeline</p>
                        <div className="space-y-1 text-muted-foreground">
                          {selectedLead.createdAt && <div>Created: {format(new Date(selectedLead.createdAt), "PPp")}</div>}
                          {selectedLead.assignedAt && <div>Assigned: {format(new Date(selectedLead.assignedAt), "PPp")}</div>}
                          {selectedLead.siteVisitScheduledAt && <div>Visit Scheduled: {format(new Date(selectedLead.siteVisitScheduledAt), "PPp")}</div>}
                          {selectedLead.siteVisitCompletedAt && <div>Visit Completed: {format(new Date(selectedLead.siteVisitCompletedAt), "PPp")}</div>}
                          {selectedLead.quotationSentAt && <div>Quotation Sent: {format(new Date(selectedLead.quotationSentAt), "PPp")}</div>}
                          {selectedLead.quotationApprovedAt && <div>Quotation Approved: {format(new Date(selectedLead.quotationApprovedAt), "PPp")}</div>}
                          {selectedLead.actualCompletionDate && <div>Work Completed: {format(new Date(selectedLead.actualCompletionDate), "PPp")}</div>}
                          {selectedLead.paymentCollectedAt && <div>Payment Collected: {format(new Date(selectedLead.paymentCollectedAt), "PPp")}</div>}
                          {selectedLead.closedAt && <div>Closed: {format(new Date(selectedLead.closedAt), "PPp")}</div>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="activity" className="space-y-4 mt-4">
                <Card>
                  <CardContent className="pt-6">
                    {activities && activities.length > 0 ? (
                      <div className="space-y-4">
                        {activities.map((activity) => (
                          <div key={activity.id} className="flex gap-3 pb-4 border-b last:border-0">
                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                              <MessageSquare className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium">{getActivityTypeLabel(activity.activityType)}</p>
                              {activity.notes && <p className="text-sm text-muted-foreground">{activity.notes}</p>}
                              {activity.previousValue && activity.newValue && (
                                <p className="text-xs text-muted-foreground">
                                  Changed from "{activity.previousValue}" to "{activity.newValue}"
                                </p>
                              )}
                              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                <span>{activity.userName || "System"}</span>
                                <span>•</span>
                                <span>{format(new Date(activity.createdAt), "PPp")}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-8">No activity recorded yet</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Reassign Dialog */}
      <Dialog open={reassignDialogOpen} onOpenChange={setReassignDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reassign Lead</DialogTitle>
            <DialogDescription>
              Reassign Lead #{reassignLead?.id} to a different service provider. Please provide a reason for the reassignment.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {reassignLead?.providerName && (
              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-sm text-muted-foreground">Currently assigned to:</p>
                <p className="font-medium">{reassignLead.providerName}</p>
              </div>
            )}

            {reassignLead?.customerDistrict && (
              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-sm text-muted-foreground">Customer Location:</p>
                <p className="font-medium">{[reassignLead.customerCity, reassignLead.customerDistrict].filter(Boolean).join(", ")}</p>
              </div>
            )}
            
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <Label htmlFor="new-provider">New Provider</Label>
                {reassignLead?.customerDistrict && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAllReassignProviders(!showAllReassignProviders)}
                    data-testid="button-toggle-all-providers"
                  >
                    {showAllReassignProviders ? "Show same district only" : "Show all providers"}
                  </Button>
                )}
              </div>
              <Select
                value={reassignProviderId}
                onValueChange={setReassignProviderId}
              >
                <SelectTrigger id="new-provider" data-testid="select-reassign-provider">
                  <SelectValue placeholder="Select a new provider" />
                </SelectTrigger>
                <SelectContent>
                  {(() => {
                    const filtered = allProviders
                      .filter((p) => p.id !== reassignLead?.providerId)
                      .filter((p) => {
                        if (showAllReassignProviders || !reassignLead?.customerDistrict) return true;
                        return p.shopDistrict?.toLowerCase() === reassignLead.customerDistrict?.toLowerCase();
                      });
                    if (filtered.length === 0) {
                      return <SelectItem value="__none" disabled>No providers found in this district</SelectItem>;
                    }
                    return filtered.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.shopName || `Provider #${p.id}`} - {p.shopDistrict}{p.shopCity ? `, ${p.shopCity}` : ''}
                      </SelectItem>
                    ));
                  })()}
                </SelectContent>
              </Select>
              {!showAllReassignProviders && reassignLead?.customerDistrict && (
                <p className="text-xs text-muted-foreground">
                  Showing providers from {reassignLead.customerDistrict} district
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="reason">Reassignment Reason</Label>
              <Textarea
                id="reason"
                placeholder="Enter the reason for reassigning this lead..."
                value={reassignReason}
                onChange={(e) => setReassignReason(e.target.value)}
                rows={3}
                data-testid="textarea-reassign-reason"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReassignDialogOpen(false)}
              data-testid="button-cancel-reassign"
            >
              Cancel
            </Button>
            <Button
              onClick={handleReassign}
              disabled={!reassignProviderId || !reassignReason.trim() || reassignLeadMutation.isPending}
              data-testid="button-confirm-reassign"
            >
              {reassignLeadMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              Reassign Lead
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Lead</DialogTitle>
            <DialogDescription>
              Add a new lead manually with customer details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name *</Label>
                <Input
                  id="customerName"
                  placeholder="Enter customer name"
                  value={createFormData.customerName}
                  onChange={(e) => setCreateFormData({ ...createFormData, customerName: e.target.value })}
                  data-testid="input-customer-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPhone">Phone Number *</Label>
                <div className="flex gap-2">
                  <Input
                    id="customerPhone"
                    placeholder="Enter phone number"
                    value={createFormData.customerPhone}
                    onChange={(e) => {
                      setCreateFormData({ ...createFormData, customerPhone: e.target.value });
                      if (foundCustomer && e.target.value !== foundCustomer.phone) {
                        setFoundCustomer(null);
                      }
                    }}
                    data-testid="input-customer-phone"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => searchCustomerByPhone(createFormData.customerPhone)}
                    disabled={customerSearching || !createFormData.customerPhone}
                    data-testid="button-search-customer"
                  >
                    {customerSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  </Button>
                </div>
                {foundCustomer && (
                  <p className="text-sm text-green-600 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Found: {foundCustomer.name}
                  </p>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>District</Label>
                <Select
                  value={createFormData.customerDistrict}
                  onValueChange={(value) => setCreateFormData({ 
                    ...createFormData, 
                    customerDistrict: value,
                    customerCity: "" 
                  })}
                >
                  <SelectTrigger data-testid="select-customer-district">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {districtsList.map((district) => (
                      <SelectItem key={district} value={district}>
                        {district}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Select
                  value={createFormData.customerCity}
                  onValueChange={(value) => setCreateFormData({ ...createFormData, customerCity: value })}
                  disabled={!createFormData.customerDistrict}
                >
                  <SelectTrigger data-testid="select-customer-city">
                    <SelectValue placeholder={createFormData.customerDistrict ? "Select city" : "Select district first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {getCitiesForDistrict(createFormData.customerDistrict).map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Service Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe the CCTV service requirement..."
                value={createFormData.description}
                onChange={(e) => setCreateFormData({ ...createFormData, description: e.target.value })}
                rows={3}
                data-testid="textarea-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={createFormData.priority}
                  onValueChange={(value) => setCreateFormData({ ...createFormData, priority: value })}
                >
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assign to Partner (Optional)</Label>
                <Popover open={createProviderPopoverOpen} onOpenChange={setCreateProviderPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={createProviderPopoverOpen}
                      className="w-full justify-between"
                      data-testid="select-assign-provider"
                    >
                      {selectedCreateProvider
                        ? selectedCreateProvider.shopName || selectedCreateProvider.ownerName
                        : "Select partner..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command shouldFilter={false}>
                      <CommandInput 
                        placeholder="Search partners..." 
                        value={createProviderSearch}
                        onValueChange={setCreateProviderSearch}
                      />
                      <CommandList>
                        <CommandEmpty>No partner found.</CommandEmpty>
                        <CommandGroup className="max-h-48 overflow-auto">
                          <CommandItem
                            value=""
                            onSelect={() => {
                              setCreateFormData({ ...createFormData, providerId: "" });
                              setCreateProviderPopoverOpen(false);
                              setCreateProviderSearch("");
                            }}
                          >
                            <Check className={cn("mr-2 h-4 w-4", !createFormData.providerId ? "opacity-100" : "opacity-0")} />
                            <span className="text-muted-foreground">No assignment (New lead)</span>
                          </CommandItem>
                          {filteredCreateProviders.slice(0, 50).map((provider: Provider) => (
                            <CommandItem
                              key={provider.id}
                              value={String(provider.id)}
                              onSelect={() => {
                                setCreateFormData({ ...createFormData, providerId: String(provider.id) });
                                setCreateProviderPopoverOpen(false);
                                setCreateProviderSearch("");
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  createFormData.providerId === String(provider.id) ? "opacity-100" : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span className="font-medium">{provider.shopName || provider.ownerName || 'Unnamed'}</span>
                                <span className="text-xs text-muted-foreground">
                                  {provider.shopContact} {provider.shopCity && `• ${provider.shopCity}`}
                                </span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
              data-testid="button-cancel-create"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateLead}
              disabled={createLeadMutation.isPending}
              data-testid="button-confirm-create"
            >
              {createLeadMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Create Lead
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Lead #{deleteLead?.id}</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this lead? This action cannot be undone. All associated activity history will be removed.
            </DialogDescription>
          </DialogHeader>
          {deleteLead && (
            <div className="space-y-3">
              <div className="text-sm space-y-1">
                <div><span className="text-muted-foreground">Customer:</span> {deleteLead.customerName || "Unknown"}</div>
                <div><span className="text-muted-foreground">Description:</span> {deleteLead.description}</div>
                <div><span className="text-muted-foreground">Status:</span> {statusConfig[deleteLead.status]?.label || deleteLead.status}</div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="delete-lead-reason">Reason for deletion *</Label>
                <Textarea
                  id="delete-lead-reason"
                  placeholder="Enter the reason for deleting this lead..."
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  data-testid="input-delete-lead-reason"
                />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              data-testid="button-cancel-delete-lead"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteLead}
              disabled={!deleteReason.trim() || deleteLeadMutation.isPending}
              data-testid="button-confirm-delete-lead"
            >
              {deleteLeadMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete Lead
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
