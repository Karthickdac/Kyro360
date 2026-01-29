import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Settings, Save, MessageSquare, Phone, Send, Eye, EyeOff, RefreshCw, Mail, Inbox } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SystemSetting {
  id: number;
  category: string;
  settingKey: string;
  settingValue: string | null;
  settingLabel: string | null;
  settingDescription: string | null;
  isEncrypted: boolean;
  isActive: boolean;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function AdminSystemSettings() {
  const { toast } = useToast();
  const [showTokens, setShowTokens] = useState<Record<string, boolean>>({});
  const [testPhone, setTestPhone] = useState("");
  const [localSettings, setLocalSettings] = useState<Record<string, string>>({});

  const { data: settings, isLoading } = useQuery<SystemSetting[]>({
    queryKey: ["/api/admin/system-settings"],
  });

  useEffect(() => {
    if (settings && Object.keys(localSettings).length === 0) {
      const initial: Record<string, string> = {};
      settings.forEach(s => {
        initial[`${s.category}:${s.settingKey}`] = s.settingValue || "";
      });
      setLocalSettings(initial);
    }
  }, [settings]);

  const updateSettingMutation = useMutation({
    mutationFn: async ({ category, key, value }: { category: string; key: string; value: string }) => {
      await apiRequest("PATCH", `/api/admin/system-settings/${category}/${key}`, { value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/system-settings"] });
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

  const testWhatsAppMutation = useMutation({
    mutationFn: async (phoneNumber: string) => {
      const response = await apiRequest("POST", "/api/admin/system-settings/test-whatsapp", { phoneNumber });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: data.success ? "Test message sent!" : "Test failed",
        description: data.message,
        variant: data.success ? "default" : "destructive",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Test failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = (category: string, key: string) => {
    const value = localSettings[`${category}:${key}`] || "";
    updateSettingMutation.mutate({ category, key, value });
  };

  const handleInputChange = (category: string, key: string, value: string) => {
    setLocalSettings(prev => ({
      ...prev,
      [`${category}:${key}`]: value,
    }));
  };

  const getSettingValue = (category: string, key: string) => {
    return localSettings[`${category}:${key}`] || "";
  };

  const toggleShowToken = (key: string) => {
    setShowTokens(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const whatsappSettings = settings?.filter(s => s.category === "whatsapp") || [];
  const smsSettings = settings?.filter(s => s.category === "sms") || [];
  const otpSettings = settings?.filter(s => s.category === "otp") || [];
  const smtpSettings = settings?.filter(s => s.category === "smtp") || [];
  const imapSettings = settings?.filter(s => s.category === "imap") || [];

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Settings className="h-5 w-5 md:h-6 md:w-6" />
            System Settings
          </h1>
          <p className="text-muted-foreground text-sm md:text-base">Configure SMS, WhatsApp, Email, and OTP</p>
        </div>

        <Tabs defaultValue="whatsapp" className="w-full">
          <TabsList data-testid="tabs-settings" className="flex-wrap">
            <TabsTrigger value="whatsapp" data-testid="tab-whatsapp">
              <MessageSquare className="h-4 w-4 mr-2" />
              WhatsApp
            </TabsTrigger>
            <TabsTrigger value="sms" data-testid="tab-sms">
              <Phone className="h-4 w-4 mr-2" />
              SMS
            </TabsTrigger>
            <TabsTrigger value="smtp" data-testid="tab-smtp">
              <Mail className="h-4 w-4 mr-2" />
              SMTP
            </TabsTrigger>
            <TabsTrigger value="imap" data-testid="tab-imap">
              <Inbox className="h-4 w-4 mr-2" />
              IMAP
            </TabsTrigger>
            <TabsTrigger value="otp" data-testid="tab-otp">
              <RefreshCw className="h-4 w-4 mr-2" />
              OTP
            </TabsTrigger>
          </TabsList>

          <TabsContent value="whatsapp" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>WhatsApp API Configuration</CardTitle>
                <CardDescription>Configure your WhatsApp Business API settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {whatsappSettings.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <Label htmlFor={setting.settingKey}>{setting.settingLabel || setting.settingKey}</Label>
                    {setting.settingDescription && (
                      <p className="text-sm text-muted-foreground">{setting.settingDescription}</p>
                    )}
                    {setting.settingKey === "enabled" ? (
                      <div className="flex items-center gap-4">
                        <Switch
                          id={setting.settingKey}
                          checked={getSettingValue("whatsapp", setting.settingKey) === "true"}
                          onCheckedChange={(checked) => {
                            handleInputChange("whatsapp", setting.settingKey, checked ? "true" : "false");
                          }}
                          data-testid={`switch-whatsapp-${setting.settingKey}`}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSave("whatsapp", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-whatsapp-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id={setting.settingKey}
                            type={setting.isEncrypted && !showTokens[setting.settingKey] ? "password" : "text"}
                            value={getSettingValue("whatsapp", setting.settingKey)}
                            onChange={(e) => handleInputChange("whatsapp", setting.settingKey, e.target.value)}
                            data-testid={`input-whatsapp-${setting.settingKey}`}
                          />
                          {setting.isEncrypted && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                              onClick={() => toggleShowToken(setting.settingKey)}
                              data-testid={`button-toggle-${setting.settingKey}`}
                            >
                              {showTokens[setting.settingKey] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          )}
                        </div>
                        <Button
                          onClick={() => handleSave("whatsapp", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-whatsapp-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Test WhatsApp</CardTitle>
                <CardDescription>Send a test message to verify your configuration</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter phone number (10 digits)"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    data-testid="input-test-phone"
                  />
                  <Button
                    onClick={() => testWhatsAppMutation.mutate(testPhone)}
                    disabled={testWhatsAppMutation.isPending || testPhone.length < 10}
                    data-testid="button-test-whatsapp"
                  >
                    {testWhatsAppMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    Send Test
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sms" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>SMS API Configuration (PingSMS)</CardTitle>
                <CardDescription>Configure your SMS gateway settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {smsSettings.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <Label htmlFor={setting.settingKey}>{setting.settingLabel || setting.settingKey}</Label>
                    {setting.settingDescription && (
                      <p className="text-sm text-muted-foreground">{setting.settingDescription}</p>
                    )}
                    {setting.settingKey === "enabled" ? (
                      <div className="flex items-center gap-4">
                        <Switch
                          id={setting.settingKey}
                          checked={getSettingValue("sms", setting.settingKey) === "true"}
                          onCheckedChange={(checked) => {
                            handleInputChange("sms", setting.settingKey, checked ? "true" : "false");
                          }}
                          data-testid={`switch-sms-${setting.settingKey}`}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSave("sms", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-sms-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id={setting.settingKey}
                            type={setting.isEncrypted && !showTokens[setting.settingKey] ? "password" : "text"}
                            value={getSettingValue("sms", setting.settingKey)}
                            onChange={(e) => handleInputChange("sms", setting.settingKey, e.target.value)}
                            data-testid={`input-sms-${setting.settingKey}`}
                          />
                          {setting.isEncrypted && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                              onClick={() => toggleShowToken(setting.settingKey)}
                              data-testid={`button-toggle-sms-${setting.settingKey}`}
                            >
                              {showTokens[setting.settingKey] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          )}
                        </div>
                        <Button
                          onClick={() => handleSave("sms", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-sms-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="smtp" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>SMTP Configuration</CardTitle>
                <CardDescription>Configure outgoing email settings for sending notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {smtpSettings.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <Label htmlFor={`smtp-${setting.settingKey}`}>{setting.settingLabel || setting.settingKey}</Label>
                    {setting.settingDescription && (
                      <p className="text-sm text-muted-foreground">{setting.settingDescription}</p>
                    )}
                    {setting.settingKey === "enabled" || setting.settingKey === "secure" ? (
                      <div className="flex items-center gap-4">
                        <Switch
                          id={`smtp-${setting.settingKey}`}
                          checked={getSettingValue("smtp", setting.settingKey) === "true"}
                          onCheckedChange={(checked) => {
                            handleInputChange("smtp", setting.settingKey, checked ? "true" : "false");
                          }}
                          data-testid={`switch-smtp-${setting.settingKey}`}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSave("smtp", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-smtp-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id={`smtp-${setting.settingKey}`}
                            type={setting.isEncrypted && !showTokens[`smtp-${setting.settingKey}`] ? "password" : "text"}
                            value={getSettingValue("smtp", setting.settingKey)}
                            onChange={(e) => handleInputChange("smtp", setting.settingKey, e.target.value)}
                            data-testid={`input-smtp-${setting.settingKey}`}
                          />
                          {setting.isEncrypted && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                              onClick={() => toggleShowToken(`smtp-${setting.settingKey}`)}
                              data-testid={`button-toggle-smtp-${setting.settingKey}`}
                            >
                              {showTokens[`smtp-${setting.settingKey}`] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          )}
                        </div>
                        <Button
                          onClick={() => handleSave("smtp", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-smtp-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="imap" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>IMAP Configuration</CardTitle>
                <CardDescription>Configure incoming email settings for NVR issue ingestion</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {imapSettings.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <Label htmlFor={`imap-${setting.settingKey}`}>{setting.settingLabel || setting.settingKey}</Label>
                    {setting.settingDescription && (
                      <p className="text-sm text-muted-foreground">{setting.settingDescription}</p>
                    )}
                    {setting.settingKey === "enabled" || setting.settingKey === "tls" ? (
                      <div className="flex items-center gap-4">
                        <Switch
                          id={`imap-${setting.settingKey}`}
                          checked={getSettingValue("imap", setting.settingKey) === "true"}
                          onCheckedChange={(checked) => {
                            handleInputChange("imap", setting.settingKey, checked ? "true" : "false");
                          }}
                          data-testid={`switch-imap-${setting.settingKey}`}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSave("imap", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-imap-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id={`imap-${setting.settingKey}`}
                            type={setting.isEncrypted && !showTokens[`imap-${setting.settingKey}`] ? "password" : "text"}
                            value={getSettingValue("imap", setting.settingKey)}
                            onChange={(e) => handleInputChange("imap", setting.settingKey, e.target.value)}
                            data-testid={`input-imap-${setting.settingKey}`}
                          />
                          {setting.isEncrypted && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                              onClick={() => toggleShowToken(`imap-${setting.settingKey}`)}
                              data-testid={`button-toggle-imap-${setting.settingKey}`}
                            >
                              {showTokens[`imap-${setting.settingKey}`] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          )}
                        </div>
                        <Button
                          onClick={() => handleSave("imap", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-imap-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="otp" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>OTP Configuration</CardTitle>
                <CardDescription>Configure OTP delivery channel and expiry settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {otpSettings.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <Label htmlFor={setting.settingKey}>{setting.settingLabel || setting.settingKey}</Label>
                    {setting.settingDescription && (
                      <p className="text-sm text-muted-foreground">{setting.settingDescription}</p>
                    )}
                    {setting.settingKey === "channel" ? (
                      <div className="flex gap-2">
                        <Select
                          value={getSettingValue("otp", "channel") || "whatsapp"}
                          onValueChange={(value) => handleInputChange("otp", "channel", value)}
                        >
                          <SelectTrigger className="w-[200px]" data-testid="select-otp-channel">
                            <SelectValue placeholder="Select channel" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="whatsapp">WhatsApp Only</SelectItem>
                            <SelectItem value="sms">SMS Only</SelectItem>
                            <SelectItem value="both">Both WhatsApp and SMS</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          onClick={() => handleSave("otp", "channel")}
                          disabled={updateSettingMutation.isPending}
                          data-testid="button-save-otp-channel"
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          id={setting.settingKey}
                          value={getSettingValue("otp", setting.settingKey)}
                          onChange={(e) => handleInputChange("otp", setting.settingKey, e.target.value)}
                          data-testid={`input-otp-${setting.settingKey}`}
                        />
                        <Button
                          onClick={() => handleSave("otp", setting.settingKey)}
                          disabled={updateSettingMutation.isPending}
                          data-testid={`button-save-otp-${setting.settingKey}`}
                        >
                          {updateSettingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
