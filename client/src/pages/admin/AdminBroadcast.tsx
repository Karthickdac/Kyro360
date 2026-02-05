import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Send, Users, MessageSquare, Phone, Plus, Trash2, Eye, Radio, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface BroadcastTemplate {
  id: number;
  name: string;
  content: string;
  channel: string;
  category: string | null;
  isActive: boolean;
  createdAt: string;
}

interface BroadcastCampaign {
  id: number;
  name: string;
  message: string;
  channel: string;
  audienceType: string;
  audienceFilter: any;
  status: string;
  scheduledAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  failedCount: number;
  createdAt: string;
}

interface BroadcastRecipient {
  id: number;
  phoneNumber: string;
  recipientName: string | null;
  recipientType: string | null;
  whatsappStatus: string;
  smsStatus: string;
  errorMessage: string | null;
}

interface AudiencePreview {
  count: number;
  sample: { phoneNumber: string; name: string; type: string }[];
}

export default function AdminBroadcast() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("campaigns");
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [showNewTemplate, setShowNewTemplate] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<BroadcastCampaign | null>(null);
  const [customNumbers, setCustomNumbers] = useState("");

  const [campaignForm, setCampaignForm] = useState({
    name: "",
    message: "",
    channel: "both",
    audienceType: "all_partners",
    audienceFilter: {} as any,
  });

  const [templateForm, setTemplateForm] = useState({
    name: "",
    content: "",
    channel: "both",
    category: "promotional",
  });

  const { data: campaigns, isLoading: campaignsLoading } = useQuery<BroadcastCampaign[]>({
    queryKey: ["/api/admin/broadcast/campaigns"],
  });

  const { data: templates } = useQuery<BroadcastTemplate[]>({
    queryKey: ["/api/admin/broadcast/templates"],
  });

  const { data: audiencePreview, refetch: refetchPreview } = useQuery<AudiencePreview>({
    queryKey: ["/api/admin/broadcast/preview-audience", campaignForm.audienceType, campaignForm.audienceFilter],
    enabled: false,
  });

  const previewAudienceMutation = useMutation({
    mutationFn: async () => {
      const filter = campaignForm.audienceType === "custom_numbers" 
        ? { phoneNumbers: customNumbers.split("\n").map(n => n.trim()).filter(n => n) }
        : campaignForm.audienceFilter;
      const response = await apiRequest("POST", "/api/admin/broadcast/preview-audience", {
        audienceType: campaignForm.audienceType,
        audienceFilter: filter,
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({ 
        title: `Found ${data.count} recipients`,
        description: data.count > 0 ? `Sample: ${data.sample.slice(0, 3).map((r: any) => r.name).join(", ")}...` : "No recipients found"
      });
    },
  });

  const createCampaignMutation = useMutation({
    mutationFn: async () => {
      const filter = campaignForm.audienceType === "custom_numbers"
        ? { phoneNumbers: customNumbers.split("\n").map(n => n.trim()).filter(n => n) }
        : campaignForm.audienceFilter;
      const response = await apiRequest("POST", "/api/admin/broadcast/campaigns", {
        ...campaignForm,
        audienceFilter: filter,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/broadcast/campaigns"] });
      setShowNewCampaign(false);
      setCampaignForm({ name: "", message: "", channel: "both", audienceType: "all_partners", audienceFilter: {} });
      setCustomNumbers("");
      toast({ title: "Campaign created successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to create campaign", description: error.message, variant: "destructive" });
    },
  });

  const sendCampaignMutation = useMutation({
    mutationFn: async (campaignId: number) => {
      const response = await apiRequest("POST", `/api/admin/broadcast/campaigns/${campaignId}/send`, {});
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/broadcast/campaigns"] });
      toast({ 
        title: data.success ? "Campaign sent!" : "Campaign failed",
        description: data.message,
        variant: data.success ? "default" : "destructive"
      });
    },
    onError: (error: any) => {
      toast({ title: "Failed to send campaign", description: error.message, variant: "destructive" });
    },
  });

  const deleteCampaignMutation = useMutation({
    mutationFn: async (campaignId: number) => {
      await apiRequest("DELETE", `/api/admin/broadcast/campaigns/${campaignId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/broadcast/campaigns"] });
      toast({ title: "Campaign deleted" });
    },
  });

  const createTemplateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/admin/broadcast/templates", templateForm);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/broadcast/templates"] });
      setShowNewTemplate(false);
      setTemplateForm({ name: "", content: "", channel: "both", category: "promotional" });
      toast({ title: "Template created successfully" });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: number) => {
      await apiRequest("DELETE", `/api/admin/broadcast/templates/${templateId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/broadcast/templates"] });
      toast({ title: "Template deleted" });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft": return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Draft</Badge>;
      case "sending": return <Badge className="bg-blue-500"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Sending</Badge>;
      case "completed": return <Badge className="bg-green-600"><CheckCircle2 className="w-3 h-3 mr-1" />Completed</Badge>;
      case "failed": return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "whatsapp": return <MessageSquare className="w-4 h-4 text-green-600" />;
      case "sms": return <Phone className="w-4 h-4 text-blue-600" />;
      default: return <Radio className="w-4 h-4 text-purple-600" />;
    }
  };

  return (
    <AppShell>
      <div className="container mx-auto py-6 px-4 max-w-7xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Broadcast Notifications</h1>
            <p className="text-muted-foreground">Send messages to partners, customers, or specific users via WhatsApp and SMS</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="campaigns" data-testid="tab-campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="templates" data-testid="tab-templates">Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="campaigns">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle>Broadcast Campaigns</CardTitle>
                  <CardDescription>Create and manage broadcast campaigns</CardDescription>
                </div>
                <Dialog open={showNewCampaign} onOpenChange={setShowNewCampaign}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-new-campaign">
                      <Plus className="w-4 h-4 mr-2" />New Campaign
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Create New Campaign</DialogTitle>
                      <DialogDescription>Set up a new broadcast notification campaign</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Campaign Name</Label>
                        <Input
                          data-testid="input-campaign-name"
                          value={campaignForm.name}
                          onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                          placeholder="e.g., New Year Promotion"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Channel</Label>
                        <Select
                          value={campaignForm.channel}
                          onValueChange={(value) => setCampaignForm({ ...campaignForm, channel: value })}
                        >
                          <SelectTrigger data-testid="select-channel">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="both">Both (WhatsApp + SMS)</SelectItem>
                            <SelectItem value="whatsapp">WhatsApp Only</SelectItem>
                            <SelectItem value="sms">SMS Only</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Audience</Label>
                        <Select
                          value={campaignForm.audienceType}
                          onValueChange={(value) => setCampaignForm({ ...campaignForm, audienceType: value })}
                        >
                          <SelectTrigger data-testid="select-audience">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all_partners">All Partners</SelectItem>
                            <SelectItem value="all_customers">All Customers</SelectItem>
                            <SelectItem value="custom_numbers">Custom Phone Numbers</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {campaignForm.audienceType === "custom_numbers" && (
                        <div className="space-y-2">
                          <Label>Phone Numbers (one per line)</Label>
                          <Textarea
                            data-testid="textarea-custom-numbers"
                            value={customNumbers}
                            onChange={(e) => setCustomNumbers(e.target.value)}
                            placeholder="9876543210&#10;9876543211&#10;9876543212"
                            rows={5}
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Message</Label>
                          {templates && templates.length > 0 && (
                            <Select
                              onValueChange={(templateId) => {
                                const template = templates.find(t => t.id === parseInt(templateId));
                                if (template) {
                                  setCampaignForm({ ...campaignForm, message: template.content, channel: template.channel });
                                }
                              }}
                            >
                              <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Use template" />
                              </SelectTrigger>
                              <SelectContent>
                                {templates.map(t => (
                                  <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                        <Textarea
                          data-testid="textarea-message"
                          value={campaignForm.message}
                          onChange={(e) => setCampaignForm({ ...campaignForm, message: e.target.value })}
                          placeholder="Enter your message here. Use {name} for recipient's name."
                          rows={5}
                        />
                        <p className="text-xs text-muted-foreground">Variables: {"{name}"} - Recipient name, {"{phone}"} - Phone number</p>
                      </div>

                      <Button
                        variant="outline"
                        onClick={() => previewAudienceMutation.mutate()}
                        disabled={previewAudienceMutation.isPending}
                        data-testid="button-preview-audience"
                      >
                        {previewAudienceMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Eye className="w-4 h-4 mr-2" />}
                        Preview Audience
                      </Button>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowNewCampaign(false)}>Cancel</Button>
                      <Button
                        onClick={() => createCampaignMutation.mutate()}
                        disabled={!campaignForm.name || !campaignForm.message || createCampaignMutation.isPending}
                        data-testid="button-create-campaign"
                      >
                        {createCampaignMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Create Campaign
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {campaignsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                ) : campaigns && campaigns.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Channel</TableHead>
                        <TableHead>Audience</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Recipients</TableHead>
                        <TableHead>Sent/Failed</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {campaigns.map((campaign) => (
                        <TableRow key={campaign.id} data-testid={`row-campaign-${campaign.id}`}>
                          <TableCell className="font-medium">{campaign.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              {getChannelIcon(campaign.channel)}
                              <span className="capitalize">{campaign.channel}</span>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize">{campaign.audienceType.replace(/_/g, " ")}</TableCell>
                          <TableCell>{getStatusBadge(campaign.status)}</TableCell>
                          <TableCell>{campaign.totalRecipients}</TableCell>
                          <TableCell>
                            <span className="text-green-600">{campaign.sentCount}</span>
                            {" / "}
                            <span className="text-red-600">{campaign.failedCount}</span>
                          </TableCell>
                          <TableCell>{new Date(campaign.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {campaign.status === "draft" && (
                                <Button
                                  size="sm"
                                  onClick={() => sendCampaignMutation.mutate(campaign.id)}
                                  disabled={sendCampaignMutation.isPending}
                                  data-testid={`button-send-campaign-${campaign.id}`}
                                >
                                  <Send className="w-4 h-4 mr-1" />Send
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => deleteCampaignMutation.mutate(campaign.id)}
                                data-testid={`button-delete-campaign-${campaign.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Radio className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No campaigns yet. Create your first broadcast campaign.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="templates">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle>Message Templates</CardTitle>
                  <CardDescription>Create reusable message templates for your campaigns</CardDescription>
                </div>
                <Dialog open={showNewTemplate} onOpenChange={setShowNewTemplate}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-new-template">
                      <Plus className="w-4 h-4 mr-2" />New Template
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Template</DialogTitle>
                      <DialogDescription>Create a reusable message template</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Template Name</Label>
                        <Input
                          data-testid="input-template-name"
                          value={templateForm.name}
                          onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                          placeholder="e.g., Welcome Message"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Channel</Label>
                        <Select
                          value={templateForm.channel}
                          onValueChange={(value) => setTemplateForm({ ...templateForm, channel: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="both">Both</SelectItem>
                            <SelectItem value="whatsapp">WhatsApp</SelectItem>
                            <SelectItem value="sms">SMS</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Select
                          value={templateForm.category}
                          onValueChange={(value) => setTemplateForm({ ...templateForm, category: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="promotional">Promotional</SelectItem>
                            <SelectItem value="transactional">Transactional</SelectItem>
                            <SelectItem value="alert">Alert</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Message Content</Label>
                        <Textarea
                          data-testid="textarea-template-content"
                          value={templateForm.content}
                          onChange={(e) => setTemplateForm({ ...templateForm, content: e.target.value })}
                          placeholder="Enter your template message here..."
                          rows={5}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowNewTemplate(false)}>Cancel</Button>
                      <Button
                        onClick={() => createTemplateMutation.mutate()}
                        disabled={!templateForm.name || !templateForm.content || createTemplateMutation.isPending}
                        data-testid="button-create-template"
                      >
                        {createTemplateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Create Template
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {templates && templates.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {templates.map((template) => (
                      <Card key={template.id} data-testid={`card-template-${template.id}`}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">{template.name}</CardTitle>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteTemplateMutation.mutate(template.id)}
                              data-testid={`button-delete-template-${template.id}`}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                          <div className="flex items-center gap-2">
                            {getChannelIcon(template.channel)}
                            <Badge variant="secondary">{template.category}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-3">{template.content}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No templates yet. Create your first message template.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
