import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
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
import { Label } from "@/components/ui/label";
import { AppShell } from "@/components/AppShell";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Clock, UserPlus, Loader2, Phone, MapPin, User, Store, Search, Filter, CheckCircle, XCircle, AlertCircle, RefreshCw } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { Lead, Provider, User as UserType } from "@shared/schema";

interface LeadWithDetails extends Lead {
  customerName?: string;
  customerPhone?: string;
  customerCity?: string;
  providerName?: string;
  providerPhone?: string;
}

export default function AdminLeads() {
  const { toast } = useToast();
  const [selectedProvider, setSelectedProvider] = useState<Record<number, string>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [reassignDialogOpen, setReassignDialogOpen] = useState(false);
  const [reassignLead, setReassignLead] = useState<LeadWithDetails | null>(null);
  const [reassignProviderId, setReassignProviderId] = useState<string>("");
  const [reassignReason, setReassignReason] = useState("");

  const { data: leads, isLoading: leadsLoading } = useQuery<LeadWithDetails[]>({
    queryKey: ["/api/admin/leads/detailed"],
  });

  const { data: providers } = useQuery<Provider[]>({
    queryKey: ["/api/providers"],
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
      await apiRequest("PATCH", `/api/leads/${leadId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads/detailed"] });
      toast({ title: "Status updated" });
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

  const openReassignDialog = (lead: LeadWithDetails) => {
    setReassignLead(lead);
    setReassignProviderId("");
    setReassignReason("");
    setReassignDialogOpen(true);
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
    in_progress: { color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300", icon: Clock, label: "In Progress" },
    completed: { color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300", icon: CheckCircle, label: "Completed" },
    cancelled: { color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300", icon: XCircle, label: "Cancelled" },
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
    
    if (statusFilter === "all") return matchesSearch;
    return matchesSearch && lead.status === statusFilter;
  });

  const statusCounts = {
    all: leads?.length || 0,
    new: leads?.filter(l => l.status === "new").length || 0,
    assigned: leads?.filter(l => l.status === "assigned").length || 0,
    in_progress: leads?.filter(l => l.status === "in_progress").length || 0,
    completed: leads?.filter(l => l.status === "completed").length || 0,
    cancelled: leads?.filter(l => l.status === "cancelled").length || 0,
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
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Leads Management</h1>
          <p className="text-muted-foreground">View, assign, and track all customer leads</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(statusCounts).map(([status, count]) => (
            <Card 
              key={status} 
              className={`cursor-pointer transition-all ${statusFilter === status ? 'ring-2 ring-primary' : ''}`}
              onClick={() => setStatusFilter(status)}
              data-testid={`filter-${status}`}
            >
              <CardContent className="p-3 text-center">
                <p className="text-2xl font-bold">{count}</p>
                <p className="text-xs text-muted-foreground capitalize">{status === "all" ? "Total" : status.replace("_", " ")}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex gap-4 flex-wrap">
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
        </div>

        <div className="space-y-4">
          {filteredLeads?.map((lead) => {
            const config = statusConfig[lead.status] || statusConfig.new;
            const StatusIcon = config.icon;
            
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
                              {lead.customerCity && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-3 h-3 text-muted-foreground" />
                                  <span>{lead.customerCity}</span>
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

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          Created: {lead.createdAt ? format(new Date(lead.createdAt), "PPp") : "Recently"}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 min-w-[200px]">
                        {lead.status === "new" && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Assign to Provider</p>
                            <Select
                              value={selectedProvider[lead.id] || ""}
                              onValueChange={(value) => setSelectedProvider({ ...selectedProvider, [lead.id]: value })}
                            >
                              <SelectTrigger data-testid={`select-provider-${lead.id}`}>
                                <SelectValue placeholder="Select provider" />
                              </SelectTrigger>
                              <SelectContent>
                                {providers?.map((p) => (
                                  <SelectItem key={p.id} value={String(p.id)}>
                                    {p.shopName || `Provider #${p.id}`}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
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

                        {lead.status !== "new" && lead.status !== "completed" && lead.status !== "cancelled" && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Update Status</p>
                            <Select
                              value={lead.status}
                              onValueChange={(value) => updateStatus.mutate({ leadId: lead.id, status: value })}
                            >
                              <SelectTrigger data-testid={`select-status-${lead.id}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="assigned">Assigned</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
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

                        {(lead.status === "completed" || lead.status === "cancelled") && (
                          <Badge variant="outline" className="justify-center py-2">
                            {lead.status === "completed" ? "Lead Closed" : "Lead Cancelled"}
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
                  {searchTerm || statusFilter !== "all" 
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
            
            <div className="space-y-2">
              <Label htmlFor="new-provider">New Provider</Label>
              <Select
                value={reassignProviderId}
                onValueChange={setReassignProviderId}
              >
                <SelectTrigger id="new-provider" data-testid="select-reassign-provider">
                  <SelectValue placeholder="Select a new provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers
                    ?.filter((p) => p.id !== reassignLead?.providerId)
                    .map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.shopName || `Provider #${p.id}`}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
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
    </AppShell>
  );
}
