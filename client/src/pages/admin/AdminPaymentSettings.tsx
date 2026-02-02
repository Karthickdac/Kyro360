import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Settings, Save, Percent, IndianRupee, MessageSquare, Mail, CreditCard, Phone } from "lucide-react";

interface BillingSetting {
  id: number;
  settingKey: string;
  settingValue: string;
  settingLabel: string | null;
  settingDescription: string | null;
  isActive: boolean;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function AdminPaymentSettings() {
  const { toast } = useToast();
  const [serviceChargePercent, setServiceChargePercent] = useState<string>("");
  const [processingFee, setProcessingFee] = useState<string>("");

  const { data: settings, isLoading } = useQuery<BillingSetting[]>({
    queryKey: ["/api/admin/billing-settings"],
    select: (data) => {
      const serviceCharge = data.find((s) => s.settingKey === "service_charge_percent");
      const fee = data.find((s) => s.settingKey === "processing_fee");
      if (serviceCharge && serviceChargePercent === "") {
        setServiceChargePercent(serviceCharge.settingValue);
      }
      if (fee && processingFee === "") {
        setProcessingFee(fee.settingValue);
      }
      return data;
    },
  });

  const updateSettingMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: number }) => {
      await apiRequest("PATCH", `/api/admin/billing-settings/${key}`, { value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing-settings"] });
      toast({ title: "Setting updated successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update setting",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveServiceCharge = () => {
    const value = parseFloat(serviceChargePercent);
    if (isNaN(value) || value < 0 || value > 100) {
      toast({
        title: "Invalid value",
        description: "Service charge must be between 0 and 100 percent",
        variant: "destructive",
      });
      return;
    }
    updateSettingMutation.mutate({ key: "service_charge_percent", value });
  };

  const handleSaveProcessingFee = () => {
    const value = parseFloat(processingFee);
    if (isNaN(value) || value < 0) {
      toast({
        title: "Invalid value",
        description: "Processing fee must be 0 or greater",
        variant: "destructive",
      });
      return;
    }
    updateSettingMutation.mutate({ key: "processing_fee", value });
  };

  const serviceChargeSetting = settings?.find((s) => s.settingKey === "service_charge_percent");
  const processingFeeSetting = settings?.find((s) => s.settingKey === "processing_fee");

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Settings className="w-5 h-5 md:w-6 md:h-6" />
            Settings
          </h1>
          <p className="text-muted-foreground">
            Configure platform settings for charges, notifications, and payments
          </p>
        </div>

        <Tabs defaultValue="charges" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="charges" className="flex items-center gap-1" data-testid="tab-charges">
              <Percent className="w-4 h-4" />
              <span className="hidden sm:inline">Charges</span>
            </TabsTrigger>
            <TabsTrigger value="whatsapp" className="flex items-center gap-1" data-testid="tab-whatsapp">
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">WhatsApp/SMS</span>
            </TabsTrigger>
            <TabsTrigger value="email" className="flex items-center gap-1" data-testid="tab-email">
              <Mail className="w-4 h-4" />
              <span className="hidden sm:inline">Email</span>
            </TabsTrigger>
            <TabsTrigger value="payment" className="flex items-center gap-1" data-testid="tab-payment">
              <CreditCard className="w-4 h-4" />
              <span className="hidden sm:inline">Payment</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="charges" className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Percent className="w-5 h-5" />
                      Service Charge
                    </CardTitle>
                    <CardDescription>
                      Percentage charged on top of the partner's bill amount
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="service-charge">Service Charge Percentage</Label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id="service-charge"
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={serviceChargePercent}
                            onChange={(e) => setServiceChargePercent(e.target.value)}
                            className="pr-8"
                            data-testid="input-service-charge"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                            %
                          </span>
                        </div>
                        <Button
                          onClick={handleSaveServiceCharge}
                          disabled={updateSettingMutation.isPending}
                          data-testid="button-save-service-charge"
                        >
                          {updateSettingMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Current: {serviceChargeSetting?.settingValue || "5"}%
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <IndianRupee className="w-5 h-5" />
                      Processing Fee
                    </CardTitle>
                    <CardDescription>
                      Fixed fee added to every customer bill
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="processing-fee">Processing Fee (₹)</Label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                            ₹
                          </span>
                          <Input
                            id="processing-fee"
                            type="number"
                            min="0"
                            step="1"
                            value={processingFee}
                            onChange={(e) => setProcessingFee(e.target.value)}
                            className="pl-7"
                            data-testid="input-processing-fee"
                          />
                        </div>
                        <Button
                          onClick={handleSaveProcessingFee}
                          disabled={updateSettingMutation.isPending}
                          data-testid="button-save-processing-fee"
                        >
                          {updateSettingMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Current: ₹{parseFloat(processingFeeSetting?.settingValue || "0").toLocaleString("en-IN")}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle>Bill Calculation Preview</CardTitle>
                    <CardDescription>
                      How a customer bill is calculated with current settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Partner Amount (Example)</span>
                        <span>₹10,000</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>+ Service Charge ({serviceChargePercent || "5"}%)</span>
                        <span>₹{((10000 * parseFloat(serviceChargePercent || "5")) / 100).toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>+ Processing Fee</span>
                        <span>₹{parseFloat(processingFee || "0").toLocaleString("en-IN")}</span>
                      </div>
                      <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                        <span>Customer Total</span>
                        <span>
                          ₹{(
                            10000 +
                            (10000 * parseFloat(serviceChargePercent || "5")) / 100 +
                            parseFloat(processingFee || "0")
                          ).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="whatsapp" className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    WhatsApp Configuration
                  </CardTitle>
                  <CardDescription>
                    Configure WhatsApp Business API for sending notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Instance ID</Label>
                    <Input
                      type="text"
                      placeholder="WHATSAPP_INSTANCE_ID"
                      disabled
                      value="••••••••"
                      data-testid="input-whatsapp-instance"
                    />
                    <p className="text-xs text-muted-foreground">
                      Configured via environment secrets
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Access Token</Label>
                    <Input
                      type="password"
                      placeholder="WHATSAPP_ACCESS_TOKEN"
                      disabled
                      value="••••••••••••"
                      data-testid="input-whatsapp-token"
                    />
                    <p className="text-xs text-muted-foreground">
                      Configured via environment secrets
                    </p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 p-3 rounded-lg">
                    <p className="text-sm text-green-700 dark:text-green-400 font-medium">WhatsApp Connected</p>
                    <p className="text-xs text-green-600 dark:text-green-500">API is configured and ready to send messages</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="w-5 h-5" />
                    SMS Configuration
                  </CardTitle>
                  <CardDescription>
                    Configure SMS gateway for OTP and notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>API Key</Label>
                    <Input
                      type="password"
                      placeholder="PINGSMS_API_KEY"
                      disabled
                      value="Not configured"
                      data-testid="input-sms-api-key"
                    />
                    <p className="text-xs text-muted-foreground">
                      PingSMS API key for sending SMS
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Sender ID</Label>
                    <Input
                      type="text"
                      placeholder="PINGSMS_SENDER_ID"
                      disabled
                      value="Not configured"
                      data-testid="input-sms-sender"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Template ID</Label>
                    <Input
                      type="text"
                      placeholder="PINGSMS_TEMPLATE_ID"
                      disabled
                      value="Not configured"
                      data-testid="input-sms-template"
                    />
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-900 p-3 rounded-lg">
                    <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">SMS Not Configured</p>
                    <p className="text-xs text-yellow-600 dark:text-yellow-500">Add PINGSMS secrets to enable SMS notifications</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="email" className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    IMAP Configuration
                  </CardTitle>
                  <CardDescription>
                    Email ingestion settings for NVR issue monitoring
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>IMAP Host</Label>
                    <Input
                      type="text"
                      value="imap.hostinger.com"
                      disabled
                      data-testid="input-imap-host"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>IMAP Port</Label>
                    <Input
                      type="text"
                      value="993"
                      disabled
                      data-testid="input-imap-port"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input
                      type="email"
                      value="nvrsupport@kyro360.com"
                      disabled
                      data-testid="input-imap-user"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input
                      type="password"
                      value="••••••••"
                      disabled
                      data-testid="input-imap-password"
                    />
                    <p className="text-xs text-muted-foreground">
                      Configured via IMAP_PASSWORD secret
                    </p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 p-3 rounded-lg">
                    <p className="text-sm text-green-700 dark:text-green-400 font-medium">Email Ingestion Active</p>
                    <p className="text-xs text-green-600 dark:text-green-500">Syncing every 15 minutes for NVR alerts</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    Outgoing Email (SMTP)
                  </CardTitle>
                  <CardDescription>
                    Configure SMTP for sending email notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>SMTP Host</Label>
                    <Input
                      type="text"
                      placeholder="smtp.example.com"
                      disabled
                      value="Not configured"
                      data-testid="input-smtp-host"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>SMTP Port</Label>
                    <Input
                      type="text"
                      placeholder="587"
                      disabled
                      value="Not configured"
                      data-testid="input-smtp-port"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>From Email</Label>
                    <Input
                      type="email"
                      placeholder="noreply@kyro360.com"
                      disabled
                      value="Not configured"
                      data-testid="input-smtp-from"
                    />
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-900 p-3 rounded-lg">
                    <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">SMTP Not Configured</p>
                    <p className="text-xs text-yellow-600 dark:text-yellow-500">Add SMTP secrets to enable email notifications</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="payment" className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Razorpay Configuration
                  </CardTitle>
                  <CardDescription>
                    Payment gateway settings for online bill payments
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Key ID</Label>
                    <Input
                      type="text"
                      placeholder="RAZORPAY_KEY_ID"
                      disabled
                      value="Not configured"
                      data-testid="input-razorpay-key"
                    />
                    <p className="text-xs text-muted-foreground">
                      Your Razorpay API Key ID
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Key Secret</Label>
                    <Input
                      type="password"
                      placeholder="RAZORPAY_KEY_SECRET"
                      disabled
                      value="Not configured"
                      data-testid="input-razorpay-secret"
                    />
                    <p className="text-xs text-muted-foreground">
                      Your Razorpay API Key Secret
                    </p>
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-900 p-3 rounded-lg">
                    <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">Razorpay Not Configured</p>
                    <p className="text-xs text-yellow-600 dark:text-yellow-500">Add Razorpay secrets to enable online payments</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                  <CardDescription>
                    Available payment options for customers
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Online Payment (Razorpay)</p>
                        <p className="text-xs text-muted-foreground">Cards, UPI, Net Banking, Wallets</p>
                      </div>
                    </div>
                    <span className="text-xs text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 px-2 py-1 rounded">
                      Not Ready
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <IndianRupee className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Cash Payment</p>
                        <p className="text-xs text-muted-foreground">Pay directly to service provider</p>
                      </div>
                    </div>
                    <span className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded">
                      Available
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">UPI Direct</p>
                        <p className="text-xs text-muted-foreground">Direct UPI transfer to provider</p>
                      </div>
                    </div>
                    <span className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded">
                      Available
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
