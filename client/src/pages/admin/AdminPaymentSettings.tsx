import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Settings, Save, Percent, IndianRupee } from "lucide-react";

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
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Settings className="w-6 h-6" />
            Payment Settings
          </h1>
          <p className="text-muted-foreground">
            Configure service charges and processing fees for customer bills
          </p>
        </div>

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
                <div className="bg-muted/50 p-3 rounded-lg text-sm">
                  <p className="font-medium mb-1">Example Calculation</p>
                  <p className="text-muted-foreground">
                    If partner charges ₹10,000 and service charge is {serviceChargePercent || "5"}%:
                  </p>
                  <p className="text-muted-foreground">
                    Service charge = ₹{((10000 * parseFloat(serviceChargePercent || "5")) / 100).toLocaleString("en-IN")}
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
                <div className="bg-muted/50 p-3 rounded-lg text-sm">
                  <p className="font-medium mb-1">About Processing Fee</p>
                  <p className="text-muted-foreground">
                    This fixed amount covers payment gateway charges and is added to every bill sent to customers.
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
      </div>
    </AppShell>
  );
}
