import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppShell } from "@/components/AppShell";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Loader2, Clock, Calendar, CheckCircle, IndianRupee, MapPin, Phone, User, MessageSquare, Key, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { format } from "date-fns";
import type { Lead } from "@shared/schema";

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
  termsAndConditions?: string;
  validUntil?: string;
  status: string;
  createdAt: string;
  items: QuotationItemDetails[];
}

type LeadWithProvider = Lead & { 
  providerName?: string | null; 
  providerPhone?: string | null;
  providerNotes?: string[];
  quotationDetails?: QuotationDetails | null;
};

export default function CustomerRequests() {
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadWithProvider | null>(null);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const { toast } = useToast();

  const { data: leads, isLoading } = useQuery<LeadWithProvider[]>({
    queryKey: ["/api/leads/my"],
  });

  const createLead = useMutation({
    mutationFn: async (data: { description: string }) => {
      await apiRequest("POST", "/api/leads", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/my"] });
      setDescription("");
      setShowForm(false);
      toast({ title: "Service request submitted!" });
    },
  });

  const submitRating = useMutation({
    mutationFn: async ({ leadId, rating, feedback }: { leadId: number; rating: number; feedback?: string }) => {
      await apiRequest("POST", `/api/leads/${leadId}/customer-rating`, { rating, feedback });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/my"] });
      toast({ title: "Thank you for your feedback!" });
      setRating(0);
      setFeedback("");
      setSelectedLead(null);
    },
    onError: () => {
      toast({ variant: "destructive", title: "Failed to submit rating" });
    },
  });

  const approveQuotation = useMutation({
    mutationFn: async (leadId: number) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/approve-quotation`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/my"] });
      toast({ title: "Quotation approved! Work will begin soon." });
      setSelectedLead(null);
    },
    onError: () => {
      toast({ variant: "destructive", title: "Failed to approve quotation" });
    },
  });

  const statusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-700",
    assigned: "bg-yellow-100 text-yellow-700",
    site_visit_scheduled: "bg-orange-100 text-orange-700",
    site_visit_done: "bg-indigo-100 text-indigo-700",
    quotation_sent: "bg-purple-100 text-purple-700",
    quotation_approved: "bg-teal-100 text-teal-700",
    work_in_progress: "bg-amber-100 text-amber-700",
    work_completed: "bg-emerald-100 text-emerald-700",
    payment_pending: "bg-rose-100 text-rose-700",
    payment_collected: "bg-lime-100 text-lime-700",
    closed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-700",
  };

  const customerStatusLabels: Record<string, string> = {
    new: "Submitted",
    assigned: "Provider Assigned",
    site_visit_scheduled: "Site Visit Scheduled",
    site_visit_done: "Site Visit Completed",
    quotation_sent: "Quotation Received",
    quotation_approved: "Quotation Approved",
    work_in_progress: "Work In Progress",
    work_completed: "Work Completed",
    payment_pending: "Payment Pending",
    payment_collected: "Payment Received",
    closed: "Completed",
    cancelled: "Cancelled",
  };

  const getStatusLabel = (status: string) => customerStatusLabels[status] || status.replace(/_/g, " ");

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">My Service Requests</h1>
            <p className="text-muted-foreground">Track your CCTV service requests</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} data-testid="button-new-request">
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Submit New Request</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Describe your CCTV service requirement..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                data-testid="input-request-description"
              />
              <div className="flex gap-2">
                <Button
                  onClick={() => createLead.mutate({ description })}
                  disabled={!description.trim() || createLead.isPending}
                  data-testid="button-submit-request"
                >
                  {createLead.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Request"}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-4">
            {leads?.map((lead) => (
              <Card 
                key={lead.id} 
                data-testid={`card-request-${lead.id}`}
                className="hover-elevate cursor-pointer"
                onClick={() => setSelectedLead(lead)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <p>{lead.description}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {lead.createdAt ? format(new Date(lead.createdAt), "PPp") : "Recently"}
                      </div>
                    </div>
                    <Badge className={statusColors[lead.status] || ""}>
                      {getStatusLabel(lead.status)}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
            {leads?.length === 0 && !showForm && (
              <div className="text-center py-12 text-muted-foreground">
                No requests yet. Click "New Request" to get started.
              </div>
            )}
          </div>
        )}

        <Dialog open={!!selectedLead} onOpenChange={(open) => !open && setSelectedLead(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Request Details</DialogTitle>
            </DialogHeader>
            {selectedLead && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge className={statusColors[selectedLead.status] || ""}>
                    {getStatusLabel(selectedLead.status)}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedLead.description}</p>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>Submitted: {selectedLead.createdAt ? format(new Date(selectedLead.createdAt), "PPp") : "-"}</span>
                </div>

                {selectedLead.providerName && (
                  <div className="border rounded-md p-3 space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Assigned Provider
                    </h4>
                    <p className="text-sm font-medium">{selectedLead.providerName}</p>
                    {selectedLead.providerPhone && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {selectedLead.providerPhone}
                      </p>
                    )}
                  </div>
                )}

                {selectedLead.siteVisitScheduledAt && (
                  <div className="border rounded-md p-3 space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Site Visit
                    </h4>
                    <p className="text-sm">
                      Scheduled: {format(new Date(selectedLead.siteVisitScheduledAt), "PPp")}
                    </p>
                    {selectedLead.siteVisitCompletedAt && (
                      <p className="text-sm text-green-600 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Completed: {format(new Date(selectedLead.siteVisitCompletedAt), "PPp")}
                      </p>
                    )}
                  </div>
                )}

                {selectedLead.providerId && (
                  <div className="border rounded-md p-3 space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      Provider Notes
                    </h4>
                    {selectedLead.providerNotes && selectedLead.providerNotes.length > 0 ? (
                      <ul className="space-y-1">
                        {selectedLead.providerNotes.map((note, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground">• {note}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No notes yet</p>
                    )}
                  </div>
                )}

                {(selectedLead.quotationAmount || selectedLead.quotationDetails) && (
                  <div className="border rounded-md p-3 space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <IndianRupee className="w-4 h-4" />
                      Quotation
                      {selectedLead.quotationDetails && (
                        <span className="text-xs text-muted-foreground ml-2">
                          #{selectedLead.quotationDetails.quotationNumber}
                        </span>
                      )}
                    </h4>
                    
                    {selectedLead.quotationDetails ? (
                      <>
                        <div className="space-y-2 text-sm">
                          {selectedLead.quotationDetails.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between gap-2 py-1 border-b last:border-0">
                              <div className="flex-1">
                                <p>{item.description}</p>
                                <p className="text-xs text-muted-foreground">
                                  {item.quantity} {item.unit || 'unit'} × ₹{Number(item.unitPrice).toLocaleString()}
                                </p>
                              </div>
                              <p className="font-medium">₹{Number(item.amount).toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t space-y-1 text-sm">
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
                        {selectedLead.quotationDetails.notes && (
                          <p className="text-sm text-muted-foreground">{selectedLead.quotationDetails.notes}</p>
                        )}
                        {selectedLead.quotationDetails.validUntil && (
                          <p className="text-xs text-muted-foreground">
                            Valid until: {format(new Date(selectedLead.quotationDetails.validUntil), "PP")}
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="text-lg font-semibold">₹{Number(selectedLead.quotationAmount).toLocaleString()}</p>
                        {selectedLead.quotationNotes && (
                          <p className="text-sm text-muted-foreground">{selectedLead.quotationNotes}</p>
                        )}
                      </>
                    )}
                    
                    {selectedLead.quotationSentAt && (
                      <p className="text-xs text-muted-foreground">
                        Sent: {format(new Date(selectedLead.quotationSentAt), "PPp")}
                      </p>
                    )}
                    {selectedLead.quotationApprovedAt ? (
                      <p className="text-sm text-green-600 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Approved: {format(new Date(selectedLead.quotationApprovedAt), "PPp")}
                      </p>
                    ) : selectedLead.status === "quotation_sent" && (
                      <div className="pt-2 border-t">
                        <p className="text-sm text-muted-foreground mb-2">
                          Please review the quotation above. If you're satisfied, approve it to proceed with the work.
                        </p>
                        <Button
                          onClick={() => approveQuotation.mutate(selectedLead.id)}
                          disabled={approveQuotation.isPending}
                          className="w-full"
                          data-testid="button-approve-quotation"
                        >
                          {approveQuotation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <CheckCircle className="w-4 h-4 mr-2" />
                          )}
                          Approve Quotation
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {selectedLead.paymentAmount && (
                  <div className="border rounded-md p-3 space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <IndianRupee className="w-4 h-4" />
                      Payment
                    </h4>
                    <p className="text-lg font-semibold">₹{Number(selectedLead.paymentAmount).toLocaleString()}</p>
                    {selectedLead.paymentMethod && (
                      <p className="text-sm text-muted-foreground capitalize">{selectedLead.paymentMethod}</p>
                    )}
                    {selectedLead.paymentCollectedAt && (
                      <p className="text-sm text-green-600 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Collected: {format(new Date(selectedLead.paymentCollectedAt), "PPp")}
                      </p>
                    )}
                  </div>
                )}

                {selectedLead.estimatedCompletionDate && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>Estimated Completion: {format(new Date(selectedLead.estimatedCompletionDate), "PP")}</span>
                  </div>
                )}

                {selectedLead.actualCompletionDate && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    <span>Completed: {format(new Date(selectedLead.actualCompletionDate), "PPp")}</span>
                  </div>
                )}

                {selectedLead.closedAt && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    <span>Closed: {format(new Date(selectedLead.closedAt), "PPp")}</span>
                  </div>
                )}

                {selectedLead.providerId && (
                  <div className="border rounded-md p-3 space-y-2 bg-amber-50 dark:bg-amber-950/30">
                    <h4 className="font-medium flex items-center gap-2">
                      <Key className="w-4 h-4" />
                      Satisfaction Code
                    </h4>
                    {selectedLead.satisfactionCode ? (
                      <>
                        <p className="text-lg font-mono font-bold tracking-wider">{selectedLead.satisfactionCode}</p>
                        <p className="text-xs text-muted-foreground">
                          Please share this code with the service provider once you are satisfied with the work.
                        </p>
                        {selectedLead.satisfactionCodeVerifiedAt && (
                          <p className="text-sm text-green-600 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Verified: {format(new Date(selectedLead.satisfactionCodeVerifiedAt), "PPp")}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">Not generated yet - will be sent after work completion</p>
                    )}
                  </div>
                )}

                {selectedLead.satisfactionCode && (
                  <div className="border rounded-md p-3 space-y-3 bg-blue-50 dark:bg-blue-950/30">
                    <h4 className="font-medium flex items-center gap-2">
                      <Star className="w-4 h-4" />
                      Rate Your Experience
                    </h4>
                    {selectedLead.customerRating ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-5 h-5 ${star <= selectedLead.customerRating! ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                            />
                          ))}
                          <span className="text-sm ml-2">{selectedLead.customerRating}/5</span>
                        </div>
                        {selectedLead.customerFeedback && (
                          <p className="text-sm text-muted-foreground">"{selectedLead.customerFeedback}"</p>
                        )}
                        <p className="text-xs text-green-600">Thank you for your feedback!</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className="p-1 hover:scale-110 transition-transform"
                              data-testid={`button-star-${star}`}
                            >
                              <Star
                                className={`w-6 h-6 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300 hover:text-yellow-300"}`}
                              />
                            </button>
                          ))}
                        </div>
                        <Textarea
                          placeholder="Share your experience (optional)..."
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          rows={2}
                          data-testid="input-feedback"
                        />
                        <Button
                          onClick={() => submitRating.mutate({ leadId: selectedLead.id, rating, feedback })}
                          disabled={rating === 0 || submitRating.isPending}
                          className="w-full"
                          data-testid="button-submit-rating"
                        >
                          {submitRating.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                          Submit Rating
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2">
                  <Button variant="outline" className="w-full" onClick={() => setSelectedLead(null)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
