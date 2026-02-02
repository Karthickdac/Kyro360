import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Pencil, Trash2, CreditCard, Loader2, Users, Calendar, MessageSquare, Target, Check, ChevronsUpDown, Search } from "lucide-react";
import type { SubscriptionPlan, PartnerSubscription, Provider } from "@shared/schema";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PartnerSubscriptionWithDetails extends PartnerSubscription {
  plan: SubscriptionPlan;
  providerName: string;
}

export default function AdminPlans() {
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    priceInr: "",
    billingPeriod: "monthly",
    durationDays: 30,
    leadLimit: "",
    messageAccess: true,
    isActive: true,
  });
  const [assignData, setAssignData] = useState({
    providerId: "",
    planId: "",
    paymentReference: "",
  });
  const [partnerPopoverOpen, setPartnerPopoverOpen] = useState(false);
  const [partnerSearch, setPartnerSearch] = useState("");

  const { data: plans, isLoading } = useQuery<SubscriptionPlan[]>({
    queryKey: ["/api/admin/subscription-plans"],
  });

  const { data: subscriptions } = useQuery<PartnerSubscriptionWithDetails[]>({
    queryKey: ["/api/admin/partner-subscriptions"],
  });

  const { data: providersResponse } = useQuery<{ data: Provider[]; total: number }>({
    queryKey: ["/api/admin/partners", "all"],
    queryFn: async () => {
      const response = await fetch("/api/admin/partners?limit=1000", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch partners");
      return response.json();
    },
  });
  const providers = providersResponse?.data || [];

  const filteredProviders = useMemo(() => {
    if (!partnerSearch) return providers;
    const search = partnerSearch.toLowerCase();
    return providers.filter((p: Provider) => 
      p.shopName?.toLowerCase().includes(search) ||
      p.ownerName?.toLowerCase().includes(search) ||
      p.shopContact?.includes(search)
    );
  }, [providers, partnerSearch]);

  const selectedPartner = providers.find((p: Provider) => String(p.id) === assignData.providerId);

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/admin/subscription-plans", {
        name: data.name,
        description: data.description || null,
        priceInr: data.priceInr,
        billingPeriod: data.billingPeriod,
        durationDays: data.durationDays,
        leadLimit: data.leadLimit ? Number(data.leadLimit) : null,
        messageAccess: data.messageAccess,
        isActive: data.isActive,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-plans"] });
      setIsAddOpen(false);
      resetForm();
      toast({ title: "Plan created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create plan", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      return apiRequest("PATCH", `/api/admin/subscription-plans/${id}`, {
        name: data.name,
        description: data.description || null,
        priceInr: data.priceInr,
        billingPeriod: data.billingPeriod,
        durationDays: data.durationDays,
        leadLimit: data.leadLimit ? Number(data.leadLimit) : null,
        messageAccess: data.messageAccess,
        isActive: data.isActive,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-plans"] });
      setEditingPlan(null);
      resetForm();
      toast({ title: "Plan updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update plan", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/subscription-plans/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-plans"] });
      toast({ title: "Plan deactivated" });
    },
    onError: () => {
      toast({ title: "Failed to deactivate plan", variant: "destructive" });
    },
  });

  const assignMutation = useMutation({
    mutationFn: async (data: typeof assignData) => {
      return apiRequest("POST", "/api/admin/partner-subscriptions", {
        providerId: Number(data.providerId),
        planId: Number(data.planId),
        paymentReference: data.paymentReference || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partner-subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners"] });
      setIsAssignOpen(false);
      setAssignData({ providerId: "", planId: "", paymentReference: "" });
      toast({ title: "Subscription assigned successfully" });
    },
    onError: () => {
      toast({ title: "Failed to assign subscription", variant: "destructive" });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      return apiRequest("PATCH", `/api/admin/partner-subscriptions/${id}/cancel`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partner-subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partners"] });
      toast({ title: "Subscription cancelled" });
    },
    onError: () => {
      toast({ title: "Failed to cancel subscription", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      priceInr: "",
      billingPeriod: "monthly",
      durationDays: 30,
      leadLimit: "",
      messageAccess: true,
      isActive: true,
    });
  };

  const openEdit = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      description: plan.description || "",
      priceInr: plan.priceInr,
      billingPeriod: plan.billingPeriod,
      durationDays: plan.durationDays,
      leadLimit: plan.leadLimit?.toString() || "",
      messageAccess: plan.messageAccess ?? true,
      isActive: plan.isActive ?? true,
    });
  };

  const handleSubmit = () => {
    if (editingPlan) {
      updateMutation.mutate({ id: editingPlan.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const getBillingLabel = (period: string) => {
    switch (period) {
      case "monthly": return "Monthly";
      case "quarterly": return "Quarterly";
      case "yearly": return "Yearly";
      default: return period;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Active</Badge>;
      case "expired":
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">Expired</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold" data-testid="text-page-title">Subscription Plans</h1>
            <p className="text-muted-foreground text-sm md:text-base">Manage partner subscription plans</p>
          </div>
        </div>

        <Tabs defaultValue="plans" className="w-full">
          <TabsList>
            <TabsTrigger value="plans" data-testid="tab-plans">
              <CreditCard className="w-4 h-4 mr-2" />
              Plans
            </TabsTrigger>
            <TabsTrigger value="subscriptions" data-testid="tab-subscriptions">
              <Users className="w-4 h-4 mr-2" />
              Partner Subscriptions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => { resetForm(); setIsAddOpen(true); }} data-testid="button-add-plan">
                <Plus className="w-4 h-4 mr-2" />
                Add Plan
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {plans?.map((plan) => (
                <Card key={plan.id} data-testid={`card-plan-${plan.id}`} className={!plan.isActive ? "opacity-60" : ""}>
                  <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                    <div>
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      <Badge variant="outline" className="mt-1">{getBillingLabel(plan.billingPeriod)}</Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => openEdit(plan)} data-testid={`button-edit-plan-${plan.id}`}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(plan.id)} data-testid={`button-delete-plan-${plan.id}`}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-2xl font-bold">
                      Rs. {Number(plan.priceInr).toLocaleString("en-IN")}
                    </div>
                    {plan.description && (
                      <p className="text-sm text-muted-foreground">{plan.description}</p>
                    )}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span>{plan.durationDays} days</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-muted-foreground" />
                        <span>{plan.leadLimit ? `${plan.leadLimit} leads` : "Unlimited leads"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-muted-foreground" />
                        <span>{plan.messageAccess ? "Messaging enabled" : "No messaging"}</span>
                      </div>
                    </div>
                    {!plan.isActive && (
                      <Badge variant="secondary">Inactive</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {(!plans || plans.length === 0) && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <CreditCard className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No subscription plans yet</p>
                  <Button className="mt-4" onClick={() => { resetForm(); setIsAddOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Plan
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="subscriptions" className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => setIsAssignOpen(true)} data-testid="button-assign-subscription">
                <Plus className="w-4 h-4 mr-2" />
                Assign Subscription
              </Button>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b bg-muted/50">
                      <tr>
                        <th className="text-left p-4 font-medium">Partner</th>
                        <th className="text-left p-4 font-medium">Plan</th>
                        <th className="text-left p-4 font-medium">Status</th>
                        <th className="text-left p-4 font-medium">Start Date</th>
                        <th className="text-left p-4 font-medium">End Date</th>
                        <th className="text-left p-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subscriptions?.map((sub) => (
                        <tr key={sub.id} className="border-b" data-testid={`row-subscription-${sub.id}`}>
                          <td className="p-4">{sub.providerName}</td>
                          <td className="p-4">{sub.plan.name}</td>
                          <td className="p-4">{getStatusBadge(sub.status)}</td>
                          <td className="p-4">{sub.startDate ? format(new Date(sub.startDate), "dd MMM yyyy") : "-"}</td>
                          <td className="p-4">{format(new Date(sub.endDate), "dd MMM yyyy")}</td>
                          <td className="p-4">
                            {sub.status === "active" && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  const reason = prompt("Enter revocation reason:");
                                  if (reason) {
                                    cancelMutation.mutate({ id: sub.id, reason });
                                  }
                                }}
                                data-testid={`button-revoke-subscription-${sub.id}`}
                              >
                                Revoke
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {(!subscriptions || subscriptions.length === 0) && (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-muted-foreground">
                            No partner subscriptions yet
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={isAddOpen || !!editingPlan} onOpenChange={(open) => {
          if (!open) {
            setIsAddOpen(false);
            setEditingPlan(null);
            resetForm();
          }
        }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingPlan ? "Edit Plan" : "Add Subscription Plan"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Plan Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Basic, Pro, Enterprise"
                  data-testid="input-plan-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Plan description..."
                  data-testid="input-plan-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="priceInr">Price (Rs.)</Label>
                  <Input
                    id="priceInr"
                    type="number"
                    value={formData.priceInr}
                    onChange={(e) => setFormData({ ...formData, priceInr: e.target.value })}
                    placeholder="999"
                    data-testid="input-plan-price"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingPeriod">Billing Period</Label>
                  <Select
                    value={formData.billingPeriod}
                    onValueChange={(value) => {
                      let days = 30;
                      if (value === "quarterly") days = 90;
                      if (value === "yearly") days = 365;
                      setFormData({ ...formData, billingPeriod: value, durationDays: days });
                    }}
                  >
                    <SelectTrigger data-testid="select-billing-period">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="durationDays">Duration (days)</Label>
                  <Input
                    id="durationDays"
                    type="number"
                    value={formData.durationDays}
                    onChange={(e) => setFormData({ ...formData, durationDays: Number(e.target.value) })}
                    data-testid="input-duration-days"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="leadLimit">Lead Limit (empty = unlimited)</Label>
                  <Input
                    id="leadLimit"
                    type="number"
                    value={formData.leadLimit}
                    onChange={(e) => setFormData({ ...formData, leadLimit: e.target.value })}
                    placeholder="Unlimited"
                    data-testid="input-lead-limit"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="messageAccess">Message Access</Label>
                <Switch
                  id="messageAccess"
                  checked={formData.messageAccess}
                  onCheckedChange={(checked) => setFormData({ ...formData, messageAccess: checked })}
                  data-testid="switch-message-access"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Active</Label>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  data-testid="switch-is-active"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsAddOpen(false); setEditingPlan(null); resetForm(); }}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-plan"
              >
                {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editingPlan ? "Update Plan" : "Create Plan"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Assign Subscription to Partner</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Select Partner ({providers.length} total)</Label>
                <Popover open={partnerPopoverOpen} onOpenChange={setPartnerPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={partnerPopoverOpen}
                      className="w-full justify-between"
                      data-testid="select-provider"
                    >
                      {selectedPartner
                        ? `${selectedPartner.shopName || selectedPartner.ownerName} - ${selectedPartner.shopContact || ''}`
                        : "Search partner by name or phone..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command shouldFilter={false}>
                      <CommandInput 
                        placeholder="Type to search partners..." 
                        value={partnerSearch}
                        onValueChange={setPartnerSearch}
                        data-testid="input-partner-search"
                      />
                      <CommandList>
                        <CommandEmpty>No partner found.</CommandEmpty>
                        <CommandGroup className="max-h-64 overflow-auto">
                          {filteredProviders.slice(0, 50).map((provider: Provider) => (
                            <CommandItem
                              key={provider.id}
                              value={String(provider.id)}
                              onSelect={() => {
                                setAssignData({ ...assignData, providerId: String(provider.id) });
                                setPartnerPopoverOpen(false);
                                setPartnerSearch("");
                              }}
                              data-testid={`option-provider-${provider.id}`}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  assignData.providerId === String(provider.id) ? "opacity-100" : "opacity-0"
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
                          {filteredProviders.length > 50 && (
                            <div className="p-2 text-xs text-center text-muted-foreground">
                              Showing 50 of {filteredProviders.length} results. Type to narrow down.
                            </div>
                          )}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Select Plan</Label>
                <Select
                  value={assignData.planId}
                  onValueChange={(value) => setAssignData({ ...assignData, planId: value })}
                >
                  <SelectTrigger data-testid="select-plan">
                    <SelectValue placeholder="Choose a plan..." />
                  </SelectTrigger>
                  <SelectContent>
                    {plans?.filter(p => p.isActive).map((plan) => (
                      <SelectItem key={plan.id} value={String(plan.id)}>
                        {plan.name} - Rs. {Number(plan.priceInr).toLocaleString("en-IN")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentReference">Payment Reference (optional)</Label>
                <Input
                  id="paymentReference"
                  value={assignData.paymentReference}
                  onChange={(e) => setAssignData({ ...assignData, paymentReference: e.target.value })}
                  placeholder="Transaction ID, receipt number, etc."
                  data-testid="input-payment-reference"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => assignMutation.mutate(assignData)}
                disabled={!assignData.providerId || !assignData.planId || assignMutation.isPending}
                data-testid="button-assign"
              >
                {assignMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Assign Subscription
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
