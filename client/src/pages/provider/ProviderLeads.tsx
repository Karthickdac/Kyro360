import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AppShell } from "@/components/AppShell";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Clock, CheckCircle, Play, Loader2, AlertCircle, Calendar, FileText, 
  DollarSign, Star, Eye, Phone, User, MapPin, Send, Briefcase, XCircle,
  AlertTriangle
} from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import type { Lead } from "@shared/schema";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface QuotationItemDetails {
  description: string;
  quantity: number;
  unit?: string;
  unitPrice: string;
  amount: string;
}

interface QuotationDetails {
  id: number;
  quotationNumber: string;
  subtotal: string;
  taxAmount: string;
  discountAmount?: string;
  totalAmount: string;
  taxRate: string;
  notes?: string;
  status: string;
  createdAt: string;
  items: QuotationItemDetails[];
}

type LeadWithQuotation = Lead & {
  quotationDetails?: QuotationDetails | null;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerCity?: string;
  customerDistrict?: string;
  customerPinCode?: string;
  customerEmail?: string;
};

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

export default function ProviderLeads() {
  const { toast } = useToast();
  const [selectedLead, setSelectedLead] = useState<LeadWithQuotation | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<string>("");
  const [siteVisitDate, setSiteVisitDate] = useState("");
  const [siteVisitNotes, setSiteVisitNotes] = useState("");
  const [quotationAmount, setQuotationAmount] = useState("");
  const [quotationNotes, setQuotationNotes] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [satisfactionCode, setSatisfactionCode] = useState("");
  const [customerRating, setCustomerRating] = useState<number>(5);
  const [customerFeedback, setCustomerFeedback] = useState("");

  // Response can be array (subscribed) or object with leads array (unsubscribed/masked)
  const { data: leadsResponse, isLoading, error } = useQuery<Lead[] | { leads: Lead[]; subscriptionRequired: boolean; message: string }>({
    queryKey: ["/api/leads/provider"],
    retry: (failureCount, error: any) => {
      if (error?.subscriptionRequired) return false;
      return failureCount < 3;
    },
  });

  // Normalize response - check if it's the new object format or legacy array
  const leads = Array.isArray(leadsResponse) ? leadsResponse : leadsResponse?.leads;
  const subscriptionRequired = !Array.isArray(leadsResponse) && leadsResponse?.subscriptionRequired;
  const isMaskedData = leads?.some((lead: any) => lead._isMasked);

  const { data: activities } = useQuery<LeadActivity[]>({
    queryKey: [`/api/leads/${selectedLead?.id}/activities`],
    enabled: !!selectedLead && detailsDialogOpen && !isMaskedData,
  });

  const scheduleSiteVisit = useMutation({
    mutationFn: async ({ leadId, siteVisitScheduledAt, notes }: { leadId: number; siteVisitScheduledAt: string; notes?: string }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/schedule-visit`, { siteVisitScheduledAt, notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Site visit scheduled" });
      closeActionDialog();
    },
  });

  const completeSiteVisit = useMutation({
    mutationFn: async ({ leadId, notes }: { leadId: number; notes?: string }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/complete-visit`, { notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Site visit completed" });
      closeActionDialog();
    },
  });

  const sendQuotation = useMutation({
    mutationFn: async ({ leadId, quotationAmount, quotationNotes }: { leadId: number; quotationAmount: number; quotationNotes?: string }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/quotation`, { quotationAmount, quotationNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Quotation sent" });
      closeActionDialog();
    },
  });

  const startWork = useMutation({
    mutationFn: async (leadId: number) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/start-work`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Work started" });
    },
  });

  const completeWork = useMutation({
    mutationFn: async ({ leadId, notes }: { leadId: number; notes?: string }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/complete-work`, { notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Work completed" });
      closeActionDialog();
    },
  });

  const requestPayment = useMutation({
    mutationFn: async ({ leadId, paymentAmount }: { leadId: number; paymentAmount: number }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/request-payment`, { paymentAmount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Payment requested" });
      closeActionDialog();
    },
  });

  const collectPayment = useMutation({
    mutationFn: async ({ leadId, paymentMethod }: { leadId: number; paymentMethod: string }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/collect-payment`, { paymentMethod });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Payment collected" });
      closeActionDialog();
    },
  });

  const requestSatisfactionCode = useMutation({
    mutationFn: async (leadId: number) => {
      await apiRequest("POST", `/api/leads/${leadId}/request-satisfaction-code`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Satisfaction code sent to customer via WhatsApp" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Failed to send satisfaction code" });
    },
  });

  const verifySatisfactionCode = useMutation({
    mutationFn: async ({ leadId, code, customerRating, customerFeedback }: { leadId: number; code: string; customerRating?: number; customerFeedback?: string }) => {
      await apiRequest("POST", `/api/leads/${leadId}/verify-satisfaction-code`, { code, customerRating, customerFeedback });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Lead closed successfully" });
      closeActionDialog();
    },
    onError: () => {
      toast({ variant: "destructive", title: "Invalid satisfaction code" });
    },
  });

  const closeActionDialog = () => {
    setActionDialogOpen(false);
    setActionType("");
    setSiteVisitDate("");
    setSiteVisitNotes("");
    setQuotationAmount("");
    setQuotationNotes("");
    setPaymentAmount("");
    setPaymentMethod("");
    setSatisfactionCode("");
    setCustomerRating(5);
    setCustomerFeedback("");
  };

  const openActionDialog = (lead: Lead, action: string) => {
    setSelectedLead(lead);
    setActionType(action);
    if (action === "request_payment" && lead.quotationAmount) {
      setPaymentAmount(lead.quotationAmount.toString());
    }
    setActionDialogOpen(true);
  };

  const handleAction = () => {
    if (!selectedLead) return;

    switch (actionType) {
      case "schedule_visit":
        if (!siteVisitDate) {
          toast({ variant: "destructive", description: "Please select a date" });
          return;
        }
        scheduleSiteVisit.mutate({ leadId: selectedLead.id, siteVisitScheduledAt: siteVisitDate, notes: siteVisitNotes });
        break;
      case "complete_visit":
        completeSiteVisit.mutate({ leadId: selectedLead.id, notes: siteVisitNotes });
        break;
      case "send_quotation":
        if (!quotationAmount || Number(quotationAmount) <= 0) {
          toast({ variant: "destructive", description: "Please enter a valid amount" });
          return;
        }
        sendQuotation.mutate({ leadId: selectedLead.id, quotationAmount: Number(quotationAmount), quotationNotes });
        break;
      case "complete_work":
        completeWork.mutate({ leadId: selectedLead.id, notes: siteVisitNotes });
        break;
      case "request_payment":
        if (!paymentAmount || Number(paymentAmount) <= 0) {
          toast({ variant: "destructive", description: "Please enter a valid amount" });
          return;
        }
        requestPayment.mutate({ leadId: selectedLead.id, paymentAmount: Number(paymentAmount) });
        break;
      case "collect_payment":
        if (!paymentMethod) {
          toast({ variant: "destructive", description: "Please select a payment method" });
          return;
        }
        collectPayment.mutate({ leadId: selectedLead.id, paymentMethod });
        break;
      case "verify_code":
        if (!satisfactionCode || satisfactionCode.length !== 6) {
          toast({ variant: "destructive", description: "Please enter a valid 6-digit code" });
          return;
        }
        verifySatisfactionCode.mutate({ leadId: selectedLead.id, code: satisfactionCode, customerRating, customerFeedback });
        break;
    }
  };

  const statusConfig: Record<string, { color: string; icon: typeof CheckCircle; label: string }> = {
    new: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300", icon: AlertCircle, label: "New" },
    assigned: { color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300", icon: Clock, label: "Assigned" },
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

  const getNextActions = (lead: Lead) => {
    const actions: { label: string; action: string; icon: typeof CheckCircle; variant?: "default" | "outline" }[] = [];
    
    switch (lead.status) {
      case "assigned":
        actions.push({ label: "Schedule Visit", action: "schedule_visit", icon: Calendar, variant: "default" });
        break;
      case "site_visit_scheduled":
        actions.push({ label: "Complete Visit", action: "complete_visit", icon: CheckCircle, variant: "default" });
        break;
      case "site_visit_done":
        actions.push({ label: "Send Quotation", action: "send_quotation", icon: FileText, variant: "default" });
        break;
      case "quotation_approved":
        actions.push({ label: "Start Work", action: "start_work", icon: Play, variant: "default" });
        break;
      case "work_in_progress":
        actions.push({ label: "Complete Work", action: "complete_work", icon: CheckCircle, variant: "default" });
        break;
      case "work_completed":
        actions.push({ label: "Request Payment", action: "request_payment", icon: DollarSign, variant: "default" });
        break;
      case "payment_pending":
        actions.push({ label: "Collect Payment", action: "collect_payment", icon: DollarSign, variant: "default" });
        break;
      case "payment_collected":
        actions.push({ label: "Request Satisfaction Code", action: "request_code", icon: Send, variant: "default" });
        actions.push({ label: "Verify Code & Close", action: "verify_code", icon: CheckCircle, variant: "outline" });
        break;
    }
    
    return actions;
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

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  // Show subscription alert banner for masked data but continue to show leads
  const SubscriptionBanner = () => (
    subscriptionRequired || isMaskedData ? (
      <Alert className="bg-yellow-50 border-yellow-200" data-testid="alert-subscription-required">
        <AlertTriangle className="h-4 w-4 text-yellow-600" />
        <AlertTitle className="text-yellow-800">Limited Access - Subscription Required</AlertTitle>
        <AlertDescription className="text-yellow-700">
          You are viewing leads with masked details. Subscribe to view full customer information (name, phone, address) and manage leads. Contact admin to activate your subscription.
        </AlertDescription>
      </Alert>
    ) : null
  );

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">My Leads</h1>
          <p className="text-muted-foreground text-sm md:text-base">Manage assigned service requests through their lifecycle</p>
        </div>

        <SubscriptionBanner />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
          <Card>
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-xl md:text-2xl font-bold">{leads?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Total Leads</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-xl md:text-2xl font-bold text-yellow-600">
                {leads?.filter(l => ["assigned", "site_visit_scheduled", "site_visit_done", "quotation_sent"].includes(l.status)).length || 0}
              </p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-xl md:text-2xl font-bold text-purple-600">
                {leads?.filter(l => ["quotation_approved", "work_in_progress", "work_completed", "payment_pending", "payment_collected"].includes(l.status)).length || 0}
              </p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-2 md:p-3 text-center">
              <p className="text-xl md:text-2xl font-bold text-green-600">
                {leads?.filter(l => l.status === "closed").length || 0}
              </p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {leads?.map((lead) => {
            const config = statusConfig[lead.status] || statusConfig.assigned;
            const StatusIcon = config.icon;
            const prioConfig = priorityConfig[lead.priority || "normal"] || priorityConfig.normal;
            const nextActions = getNextActions(lead);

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
                        </div>

                        <p className="text-foreground">{lead.description || "No description provided"}</p>

                        {(lead.quotationAmount || lead.siteVisitScheduledAt || lead.paymentAmount) && (
                          <div className="flex flex-wrap gap-4 text-sm">
                            {lead.siteVisitScheduledAt && (
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                <span>Visit: {format(new Date(lead.siteVisitScheduledAt), "PP")}</span>
                              </div>
                            )}
                            {lead.quotationAmount && (
                              <div className="flex items-center gap-1">
                                <FileText className="w-4 h-4 text-muted-foreground" />
                                <span>Quote: ₹{Number(lead.quotationAmount).toLocaleString()}</span>
                              </div>
                            )}
                            {lead.paymentAmount && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4 text-muted-foreground" />
                                <span>₹{Number(lead.paymentAmount).toLocaleString()}</span>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {lead.createdAt ? format(new Date(lead.createdAt), "PPp") : "Recently"}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 min-w-[180px]">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedLead(lead);
                            setDetailsDialogOpen(true);
                          }}
                          data-testid={`button-view-details-${lead.id}`}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                        
                        {nextActions.map((action, idx) => (
                          <Button
                            key={idx}
                            variant={action.variant || "default"}
                            size="sm"
                            onClick={() => {
                              if (isMaskedData) {
                                toast({ title: "Subscription required", description: "Subscribe to manage leads", variant: "destructive" });
                                return;
                              }
                              if (action.action === "start_work") {
                                startWork.mutate(lead.id);
                              } else if (action.action === "request_code") {
                                requestSatisfactionCode.mutate(lead.id);
                              } else {
                                openActionDialog(lead, action.action);
                              }
                            }}
                            disabled={startWork.isPending || requestSatisfactionCode.isPending || isMaskedData}
                            data-testid={`button-${action.action}-${lead.id}`}
                          >
                            <action.icon className="w-4 h-4 mr-2" />
                            {action.label}
                          </Button>
                        ))}

                        {lead.status === "closed" && (
                          <Badge variant="outline" className="justify-center py-2">
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Completed
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {leads?.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No leads assigned yet.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Lead Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Lead #{selectedLead?.id} Details</DialogTitle>
          </DialogHeader>
          
          {selectedLead && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Lead Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><span className="text-muted-foreground">Description:</span> {selectedLead.description}</div>
                    <div><span className="text-muted-foreground">Status:</span> <Badge className={statusConfig[selectedLead.status]?.color}>{statusConfig[selectedLead.status]?.label}</Badge></div>
                    <div><span className="text-muted-foreground">Priority:</span> <Badge className={priorityConfig[selectedLead.priority || "normal"]?.color}>{priorityConfig[selectedLead.priority || "normal"]?.label}</Badge></div>
                    <div><span className="text-muted-foreground">Created:</span> {selectedLead.createdAt ? format(new Date(selectedLead.createdAt), "PPp") : "N/A"}</div>
                  </CardContent>
                </Card>

                {(selectedLead.customerName || selectedLead.customerPhone) && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <User className="w-4 h-4" /> Customer Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      {selectedLead.customerName && (
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span>{selectedLead.customerName}</span>
                        </div>
                      )}
                      {selectedLead.customerPhone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <a href={`tel:${selectedLead.customerPhone}`} className="text-primary hover:underline" data-testid="link-customer-phone">{selectedLead.customerPhone}</a>
                        </div>
                      )}
                      {selectedLead.customerEmail && (
                        <div className="flex items-center gap-2">
                          <Send className="w-4 h-4 text-muted-foreground" />
                          <a href={`mailto:${selectedLead.customerEmail}`} className="text-primary hover:underline" data-testid="link-customer-email">{selectedLead.customerEmail}</a>
                        </div>
                      )}
                      {(selectedLead.customerAddress || selectedLead.customerCity || selectedLead.customerDistrict) && (
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                          <span>
                            {[selectedLead.customerAddress, selectedLead.customerCity, selectedLead.customerDistrict, selectedLead.customerPinCode].filter(Boolean).join(", ")}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {(selectedLead.quotationAmount || selectedLead.quotationDetails || selectedLead.paymentAmount) && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        Financial Details
                        {selectedLead.quotationDetails && (
                          <span className="text-xs text-muted-foreground font-normal">
                            Quotation #{selectedLead.quotationDetails.quotationNumber}
                          </span>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      {selectedLead.quotationDetails ? (
                        <>
                          <div className="space-y-1">
                            {selectedLead.quotationDetails.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between gap-2 py-1 border-b last:border-0">
                                <div className="flex-1">
                                  <p className="text-sm">{item.description}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {item.quantity} {item.unit || 'unit'} × ₹{Number(item.unitPrice).toLocaleString()}
                                  </p>
                                </div>
                                <p className="font-medium">₹{Number(item.amount).toLocaleString()}</p>
                              </div>
                            ))}
                          </div>
                          <div className="pt-2 border-t space-y-1">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Subtotal</span>
                              <span>₹{Number(selectedLead.quotationDetails.subtotal).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">GST ({selectedLead.quotationDetails.taxRate}%)</span>
                              <span>₹{Number(selectedLead.quotationDetails.taxAmount).toLocaleString()}</span>
                            </div>
                            {selectedLead.quotationDetails.discountAmount && Number(selectedLead.quotationDetails.discountAmount) > 0 && (
                              <div className="flex justify-between text-green-600">
                                <span>Discount</span>
                                <span>-₹{Number(selectedLead.quotationDetails.discountAmount).toLocaleString()}</span>
                              </div>
                            )}
                            <div className="flex justify-between font-semibold text-base pt-1 border-t">
                              <span>Total</span>
                              <span>₹{Number(selectedLead.quotationDetails.totalAmount).toLocaleString()}</span>
                            </div>
                          </div>
                        </>
                      ) : selectedLead.quotationAmount && (
                        <>
                          <div><span className="text-muted-foreground">Quotation:</span> ₹{Number(selectedLead.quotationAmount).toLocaleString()}</div>
                          {selectedLead.quotationNotes && (
                            <div><span className="text-muted-foreground">Quote Notes:</span> {selectedLead.quotationNotes}</div>
                          )}
                        </>
                      )}
                      {selectedLead.paymentAmount && (
                        <div className="pt-2 border-t">
                          <div><span className="text-muted-foreground">Payment Collected:</span> ₹{Number(selectedLead.paymentAmount).toLocaleString()}</div>
                          {selectedLead.paymentMethod && (
                            <div><span className="text-muted-foreground">Payment Method:</span> {selectedLead.paymentMethod}</div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Timeline</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm text-muted-foreground">
                    {selectedLead.createdAt && <div>Created: {format(new Date(selectedLead.createdAt), "PPp")}</div>}
                    {selectedLead.assignedAt && <div>Assigned: {format(new Date(selectedLead.assignedAt), "PPp")}</div>}
                    {selectedLead.siteVisitScheduledAt && <div>Visit Scheduled: {format(new Date(selectedLead.siteVisitScheduledAt), "PPp")}</div>}
                    {selectedLead.siteVisitCompletedAt && <div>Visit Completed: {format(new Date(selectedLead.siteVisitCompletedAt), "PPp")}</div>}
                    {selectedLead.quotationSentAt && <div>Quotation Sent: {format(new Date(selectedLead.quotationSentAt), "PPp")}</div>}
                    {selectedLead.quotationApprovedAt && <div>Quotation Approved: {format(new Date(selectedLead.quotationApprovedAt), "PPp")}</div>}
                    {selectedLead.actualCompletionDate && <div>Work Completed: {format(new Date(selectedLead.actualCompletionDate), "PPp")}</div>}
                    {selectedLead.paymentCollectedAt && <div>Payment Collected: {format(new Date(selectedLead.paymentCollectedAt), "PPp")}</div>}
                    {selectedLead.closedAt && <div>Closed: {format(new Date(selectedLead.closedAt), "PPp")}</div>}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="activity" className="space-y-4 mt-4">
                {activities && activities.length > 0 ? (
                  <div className="space-y-3">
                    {activities.map((activity) => (
                      <div key={activity.id} className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{getActivityTypeLabel(activity.activityType)}</p>
                          {activity.notes && <p className="text-sm text-muted-foreground">{activity.notes}</p>}
                          <p className="text-xs text-muted-foreground mt-1">
                            {activity.userName || "System"} • {format(new Date(activity.createdAt), "PPp")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">No activity recorded yet</p>
                )}
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Action Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={() => closeActionDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {actionType === "schedule_visit" && "Schedule Site Visit"}
              {actionType === "complete_visit" && "Complete Site Visit"}
              {actionType === "send_quotation" && "Send Quotation"}
              {actionType === "complete_work" && "Complete Work"}
              {actionType === "request_payment" && "Request Payment"}
              {actionType === "collect_payment" && "Collect Payment"}
              {actionType === "verify_code" && "Verify Satisfaction Code"}
            </DialogTitle>
            <DialogDescription>
              Lead #{selectedLead?.id}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {actionType === "schedule_visit" && (
              <>
                <div className="space-y-2">
                  <Label>Visit Date & Time</Label>
                  <Input
                    type="datetime-local"
                    value={siteVisitDate}
                    onChange={(e) => setSiteVisitDate(e.target.value)}
                    data-testid="input-site-visit-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Notes (optional)</Label>
                  <Textarea
                    value={siteVisitNotes}
                    onChange={(e) => setSiteVisitNotes(e.target.value)}
                    placeholder="Any notes about the visit..."
                    rows={3}
                  />
                </div>
              </>
            )}

            {actionType === "complete_visit" && (
              <div className="space-y-2">
                <Label>Visit Notes (optional)</Label>
                <Textarea
                  value={siteVisitNotes}
                  onChange={(e) => setSiteVisitNotes(e.target.value)}
                  placeholder="Notes from the site visit..."
                  rows={3}
                />
              </div>
            )}

            {actionType === "send_quotation" && (
              <>
                <div className="space-y-2">
                  <Label>Quotation Amount (₹)</Label>
                  <Input
                    type="number"
                    value={quotationAmount}
                    onChange={(e) => setQuotationAmount(e.target.value)}
                    placeholder="Enter amount"
                    data-testid="input-quotation-amount"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Notes (optional)</Label>
                  <Textarea
                    value={quotationNotes}
                    onChange={(e) => setQuotationNotes(e.target.value)}
                    placeholder="Quotation details, breakdown, etc."
                    rows={3}
                  />
                </div>
              </>
            )}

            {actionType === "complete_work" && (
              <div className="space-y-2">
                <Label>Completion Notes (optional)</Label>
                <Textarea
                  value={siteVisitNotes}
                  onChange={(e) => setSiteVisitNotes(e.target.value)}
                  placeholder="Notes about the work completed..."
                  rows={3}
                />
              </div>
            )}

            {actionType === "request_payment" && (
              <div className="space-y-2">
                <Label>Payment Amount (₹)</Label>
                <Input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount"
                  data-testid="input-payment-amount"
                />
              </div>
            )}

            {actionType === "collect_payment" && (
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger data-testid="select-payment-method">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {actionType === "verify_code" && (
              <>
                <div className="space-y-2">
                  <Label>Satisfaction Code</Label>
                  <Input
                    type="text"
                    maxLength={6}
                    value={satisfactionCode}
                    onChange={(e) => setSatisfactionCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter 6-digit code from customer"
                    data-testid="input-satisfaction-code"
                  />
                  <p className="text-xs text-muted-foreground">
                    Ask the customer for the code sent to their WhatsApp
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Customer Rating</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setCustomerRating(star)}
                        className="p-1"
                      >
                        <Star
                          className={`w-6 h-6 ${star <= customerRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Customer Feedback (optional)</Label>
                  <Textarea
                    value={customerFeedback}
                    onChange={(e) => setCustomerFeedback(e.target.value)}
                    placeholder="Any feedback from the customer..."
                    rows={3}
                  />
                </div>
              </>
            )}
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeActionDialog}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAction}
              disabled={
                scheduleSiteVisit.isPending || 
                completeSiteVisit.isPending || 
                sendQuotation.isPending || 
                completeWork.isPending ||
                requestPayment.isPending ||
                collectPayment.isPending ||
                verifySatisfactionCode.isPending
              }
            >
              {(scheduleSiteVisit.isPending || completeSiteVisit.isPending || sendQuotation.isPending || 
                completeWork.isPending || requestPayment.isPending || collectPayment.isPending || 
                verifySatisfactionCode.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
