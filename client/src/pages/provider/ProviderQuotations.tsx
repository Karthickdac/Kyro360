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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  FileText,
  Loader2,
  Eye,
  Edit,
  Trash2,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Download,
  MessageCircle,
} from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import type { Quotation, QuotationItem, Lead } from "@shared/schema";

interface QuotationWithItems extends Quotation {
  items: QuotationItem[];
  providerName: string;
}

interface QuotationItemInput {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: string;
  amount: string;
}

export default function ProviderQuotations() {
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState<QuotationWithItems | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const [customerType, setCustomerType] = useState<"internal" | "external">("external");
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [items, setItems] = useState<QuotationItemInput[]>([
    { description: "", quantity: 1, unit: "nos", unitPrice: "", amount: "" },
  ]);
  const [taxRate, setTaxRate] = useState("18");
  const [discountAmount, setDiscountAmount] = useState("0");
  const [notes, setNotes] = useState("");
  const [termsAndConditions, setTermsAndConditions] = useState(
    "1. Validity: This quotation is valid for 15 days from the date of issue.\n2. Payment: 50% advance, 50% on completion.\n3. Warranty: 1 year manufacturer warranty on all equipment.\n4. Installation: Professional installation included."
  );
  const [validUntil, setValidUntil] = useState("");

  const { data: quotations, isLoading } = useQuery<QuotationWithItems[]>({
    queryKey: ["/api/quotations"],
  });

  const { data: leads } = useQuery<Lead[]>({
    queryKey: ["/api/leads/provider"],
  });

  const createQuotation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/quotations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
      toast({ title: "Quotation created successfully" });
      closeCreateDialog();
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to create quotation" });
    },
  });

  const updateQuotation = useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & any) => {
      return await apiRequest("PATCH", `/api/quotations/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
      toast({ title: "Quotation updated successfully" });
      setEditDialogOpen(false);
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to update quotation" });
    },
  });

  const deleteQuotation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/quotations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
      toast({ title: "Quotation deleted" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to delete quotation" });
    },
  });

  const sendWhatsApp = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("POST", `/api/quotations/${id}/send-whatsapp`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
      toast({ title: "Quotation sent via WhatsApp" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to send WhatsApp message" });
    },
  });

  const downloadPdf = async (id: number, quotationNumber: string) => {
    try {
      const response = await fetch(`/api/quotations/${id}/pdf`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to download PDF");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Quotation-${quotationNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({ title: "PDF downloaded" });
    } catch (error) {
      toast({ variant: "destructive", description: "Failed to download PDF" });
    }
  };

  const resetForm = () => {
    setCustomerType("external");
    setSelectedLeadId("");
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setCustomerAddress("");
    setProjectDescription("");
    setItems([{ description: "", quantity: 1, unit: "nos", unitPrice: "", amount: "" }]);
    setTaxRate("18");
    setDiscountAmount("0");
    setNotes("");
    setValidUntil("");
  };

  const closeCreateDialog = () => {
    setCreateDialogOpen(false);
    resetForm();
  };

  const addItem = () => {
    setItems([...items, { description: "", quantity: 1, unit: "nos", unitPrice: "", amount: "" }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof QuotationItemInput, value: string | number) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    
    if (field === "quantity" || field === "unitPrice") {
      const qty = field === "quantity" ? Number(value) : updated[index].quantity;
      const price = field === "unitPrice" ? value : updated[index].unitPrice;
      updated[index].amount = (qty * Number(price || 0)).toFixed(2);
    }
    
    setItems(updated);
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  };

  const calculateTax = () => {
    return (calculateSubtotal() * Number(taxRate)) / 100;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() - Number(discountAmount || 0);
  };

  const handleSubmit = () => {
    if (!customerName.trim()) {
      toast({ variant: "destructive", description: "Customer name is required" });
      return;
    }
    if (items.some(item => !item.description.trim() || !item.unitPrice)) {
      toast({ variant: "destructive", description: "Please fill in all item details" });
      return;
    }

    createQuotation.mutate({
      leadId: customerType === "internal" && selectedLeadId ? Number(selectedLeadId) : null,
      customerType,
      customerName,
      customerPhone: customerPhone || null,
      customerEmail: customerEmail || null,
      customerAddress: customerAddress || null,
      projectDescription: projectDescription || null,
      subtotal: calculateSubtotal().toFixed(2),
      taxRate,
      taxAmount: calculateTax().toFixed(2),
      discountAmount: discountAmount || "0",
      totalAmount: calculateTotal().toFixed(2),
      validUntil: validUntil || null,
      notes: notes || null,
      termsAndConditions: termsAndConditions || null,
      items: items.map(item => ({
        description: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        amount: item.amount,
      })),
    });
  };

  const handleLeadSelect = (leadId: string) => {
    setSelectedLeadId(leadId);
    const lead = leads?.find(l => l.id === Number(leadId));
    if (lead) {
      setCustomerName((lead as any).customerName || "");
      setCustomerPhone((lead as any).customerPhone || "");
      setProjectDescription(lead.description || "");
    }
  };

  const statusConfig: Record<string, { color: string; icon: typeof CheckCircle; label: string }> = {
    draft: { color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300", icon: FileText, label: "Draft" },
    sent: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300", icon: Send, label: "Sent" },
    approved: { color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300", icon: CheckCircle, label: "Approved" },
    rejected: { color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300", icon: XCircle, label: "Rejected" },
    expired: { color: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300", icon: Clock, label: "Expired" },
  };

  const filteredQuotations = quotations?.filter(q => 
    statusFilter === "all" || q.status === statusFilter
  );

  const statusCounts = {
    all: quotations?.length || 0,
    draft: quotations?.filter(q => q.status === "draft").length || 0,
    sent: quotations?.filter(q => q.status === "sent").length || 0,
    approved: quotations?.filter(q => q.status === "approved").length || 0,
    rejected: quotations?.filter(q => q.status === "rejected").length || 0,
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

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold" data-testid="text-page-title">Quotations</h1>
            <p className="text-muted-foreground">Create and manage quotations for your customers</p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-quotation">
            <Plus className="w-4 h-4 mr-2" />
            Create Quotation
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Object.entries(statusCounts).map(([key, count]) => (
            <Card
              key={key}
              className={`cursor-pointer transition-all ${statusFilter === key ? "ring-2 ring-primary" : ""}`}
              onClick={() => setStatusFilter(key)}
              data-testid={`filter-${key}`}
            >
              <CardContent className="p-3 text-center">
                <p className="text-2xl font-bold">{count}</p>
                <p className="text-xs text-muted-foreground capitalize">{key === "all" ? "All" : key}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          {filteredQuotations?.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No quotations found</p>
                <Button className="mt-4" onClick={() => setCreateDialogOpen(true)}>
                  Create your first quotation
                </Button>
              </CardContent>
            </Card>
          ) : (
            filteredQuotations?.map(quotation => {
              const status = statusConfig[quotation.status] || statusConfig.draft;
              const StatusIcon = status.icon;
              
              return (
                <Card key={quotation.id} className="hover-elevate" data-testid={`quotation-card-${quotation.id}`}>
                  <CardContent className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold">{quotation.quotationNumber}</span>
                          <Badge className={status.color}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {status.label}
                          </Badge>
                          <Badge variant="outline">
                            {quotation.customerType === "internal" ? "Lead" : "External"}
                          </Badge>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            {quotation.customerName}
                          </span>
                          {quotation.customerPhone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-4 h-4" />
                              {quotation.customerPhone}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {format(new Date(quotation.createdAt!), "dd MMM yyyy")}
                          </span>
                        </div>
                        
                        {quotation.projectDescription && (
                          <p className="text-sm text-muted-foreground truncate max-w-md">
                            {quotation.projectDescription}
                          </p>
                        )}
                      </div>
                      
                      <div className="text-right space-y-2">
                        <p className="text-2xl font-bold">₹{Number(quotation.totalAmount).toLocaleString("en-IN")}</p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedQuotation(quotation);
                              setViewDialogOpen(true);
                            }}
                            data-testid={`button-view-${quotation.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadPdf(quotation.id, quotation.quotationNumber)}
                            data-testid={`button-download-pdf-${quotation.id}`}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          {quotation.customerPhone && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => sendWhatsApp.mutate(quotation.id)}
                              disabled={sendWhatsApp.isPending}
                              data-testid={`button-whatsapp-${quotation.id}`}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </Button>
                          )}
                          {quotation.status === "draft" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedQuotation(quotation);
                                  setEditDialogOpen(true);
                                }}
                                data-testid={`button-edit-${quotation.id}`}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => updateQuotation.mutate({ id: quotation.id, status: "sent" })}
                                data-testid={`button-send-${quotation.id}`}
                              >
                                <Send className="w-4 h-4 mr-1" />
                                Send
                              </Button>
                            </>
                          )}
                          {quotation.status === "sent" && (
                            <>
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => updateQuotation.mutate({ id: quotation.id, status: "approved" })}
                                data-testid={`button-approve-${quotation.id}`}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approved
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateQuotation.mutate({ id: quotation.id, status: "rejected" })}
                                data-testid={`button-reject-${quotation.id}`}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Rejected
                              </Button>
                            </>
                          )}
                          {quotation.status === "draft" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                if (confirm("Are you sure you want to delete this quotation?")) {
                                  deleteQuotation.mutate(quotation.id);
                                }
                              }}
                              data-testid={`button-delete-${quotation.id}`}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Quotation</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Customer Type</Label>
                <Select value={customerType} onValueChange={(v: "internal" | "external") => setCustomerType(v)}>
                  <SelectTrigger data-testid="select-customer-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="external">External Customer</SelectItem>
                    <SelectItem value="internal">From Lead</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {customerType === "internal" && (
                <div className="space-y-2">
                  <Label>Select Lead</Label>
                  <Select value={selectedLeadId} onValueChange={handleLeadSelect}>
                    <SelectTrigger data-testid="select-lead">
                      <SelectValue placeholder="Select a lead" />
                    </SelectTrigger>
                    <SelectContent>
                      {leads?.filter(l => l.status !== "cancelled" && l.status !== "closed").map(lead => (
                        <SelectItem key={lead.id} value={String(lead.id)}>
                          #{lead.id} - {(lead as any).customerName || "Customer"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Customer Name *</Label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter customer name"
                  data-testid="input-customer-name"
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Enter phone number"
                  data-testid="input-customer-phone"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Enter email address"
                  data-testid="input-customer-email"
                />
              </div>
              <div className="space-y-2">
                <Label>Valid Until</Label>
                <Input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  data-testid="input-valid-until"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Customer Address</Label>
              <Textarea
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Enter customer address"
                rows={2}
                data-testid="textarea-customer-address"
              />
            </div>

            <div className="space-y-2">
              <Label>Project Description</Label>
              <Textarea
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Describe the project/work"
                rows={2}
                data-testid="textarea-project-description"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-lg font-semibold">Items</Label>
                <Button type="button" size="sm" variant="outline" onClick={addItem} data-testid="button-add-item">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Item
                </Button>
              </div>
              
              <div className="space-y-4">
                {items.map((item, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <Label className="text-sm font-medium">Item {index + 1}</Label>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                          data-testid={`button-remove-item-${index}`}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                      
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Description</Label>
                        <Input
                          value={item.description}
                          onChange={(e) => updateItem(index, "description", e.target.value)}
                          placeholder="Item description"
                          data-testid={`input-item-description-${index}`}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">Qty</Label>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                            data-testid={`input-item-qty-${index}`}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">Unit</Label>
                          <Select value={item.unit} onValueChange={(v) => updateItem(index, "unit", v)}>
                            <SelectTrigger data-testid={`select-item-unit-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="nos">Nos</SelectItem>
                              <SelectItem value="meters">Meters</SelectItem>
                              <SelectItem value="sq.ft">Sq.ft</SelectItem>
                              <SelectItem value="set">Set</SelectItem>
                              <SelectItem value="lot">Lot</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">Unit Price</Label>
                          <Input
                            type="number"
                            min="0"
                            value={item.unitPrice}
                            onChange={(e) => updateItem(index, "unitPrice", e.target.value)}
                            placeholder="0.00"
                            data-testid={`input-item-price-${index}`}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">Amount</Label>
                          <div className="h-9 flex items-center px-3 bg-muted rounded-md font-medium">
                            ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <div className="w-full md:w-72 space-y-2">
                <div className="flex justify-between gap-2">
                  <span>Subtotal:</span>
                  <span className="font-medium">₹{calculateSubtotal().toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Tax Rate (%):</span>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-20"
                    data-testid="input-tax-rate"
                  />
                </div>
                <div className="flex justify-between gap-2">
                  <span>Tax Amount:</span>
                  <span className="font-medium">₹{calculateTax().toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Discount:</span>
                  <Input
                    type="number"
                    min="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    className="w-24"
                    data-testid="input-discount"
                  />
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t text-lg font-bold">
                  <span>Total:</span>
                  <span>₹{calculateTotal().toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional notes"
                rows={2}
                data-testid="textarea-notes"
              />
            </div>

            <div className="space-y-2">
              <Label>Terms & Conditions</Label>
              <Textarea
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
                rows={4}
                data-testid="textarea-terms"
              />
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={closeCreateDialog} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createQuotation.isPending}
              data-testid="button-save-quotation"
              className="w-full sm:w-auto"
            >
              {createQuotation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Quotation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Quotation {selectedQuotation?.quotationNumber}</DialogTitle>
          </DialogHeader>
          
          {selectedQuotation && (
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold">{selectedQuotation.providerName}</h3>
                  <p className="text-muted-foreground">Quotation #{selectedQuotation.quotationNumber}</p>
                </div>
                <Badge className={statusConfig[selectedQuotation.status]?.color}>
                  {statusConfig[selectedQuotation.status]?.label || selectedQuotation.status}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedQuotation.customerName}</p>
                  {selectedQuotation.customerPhone && <p className="text-sm">{selectedQuotation.customerPhone}</p>}
                  {selectedQuotation.customerEmail && <p className="text-sm">{selectedQuotation.customerEmail}</p>}
                  {selectedQuotation.customerAddress && <p className="text-sm">{selectedQuotation.customerAddress}</p>}
                </div>
                <div className="md:text-right">
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">{format(new Date(selectedQuotation.createdAt!), "dd MMM yyyy")}</p>
                  {selectedQuotation.validUntil && (
                    <>
                      <p className="text-sm text-muted-foreground mt-2">Valid Until</p>
                      <p className="font-medium">{format(new Date(selectedQuotation.validUntil), "dd MMM yyyy")}</p>
                    </>
                  )}
                </div>
              </div>

              {selectedQuotation.projectDescription && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Project Description</p>
                  <p>{selectedQuotation.projectDescription}</p>
                </div>
              )}

              <div className="overflow-x-auto -mx-4 md:mx-0">
                <div className="min-w-[500px] px-4 md:px-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-center">Qty</TableHead>
                        <TableHead className="text-center">Unit</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedQuotation.items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.description}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-center">{item.unit}</TableCell>
                          <TableCell className="text-right">₹{Number(item.unitPrice).toLocaleString("en-IN")}</TableCell>
                          <TableCell className="text-right">₹{Number(item.amount).toLocaleString("en-IN")}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div className="flex justify-end">
                <div className="w-full md:w-64 space-y-2">
                  <div className="flex justify-between gap-2">
                    <span>Subtotal:</span>
                    <span>₹{Number(selectedQuotation.subtotal).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Tax ({selectedQuotation.taxRate}%):</span>
                    <span>₹{Number(selectedQuotation.taxAmount).toLocaleString("en-IN")}</span>
                  </div>
                  {Number(selectedQuotation.discountAmount) > 0 && (
                    <div className="flex justify-between gap-2 text-green-600">
                      <span>Discount:</span>
                      <span>-₹{Number(selectedQuotation.discountAmount).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2 pt-2 border-t text-lg font-bold">
                    <span>Total:</span>
                    <span>₹{Number(selectedQuotation.totalAmount).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {selectedQuotation.notes && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Notes</p>
                  <p className="text-sm">{selectedQuotation.notes}</p>
                </div>
              )}

              {selectedQuotation.termsAndConditions && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Terms & Conditions</p>
                  <p className="text-sm whitespace-pre-line">{selectedQuotation.termsAndConditions}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
