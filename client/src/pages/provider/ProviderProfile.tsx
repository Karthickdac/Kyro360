import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { User, Briefcase, Loader2, Save, Lock, CreditCard, Calendar, AlertCircle, CheckCircle2 } from "lucide-react";
import { districtsList, getCitiesForDistrict } from "@/lib/tamilnadu-locations";
import type { Provider } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface SubscriptionStatusData {
  hasActiveSubscription: boolean;
  subscription: {
    id: number;
    status: string;
    startDate: string;
    endDate: string;
    plan: {
      id: number;
      name: string;
      description: string | null;
      priceInr: string;
      billingPeriod: string;
      durationDays: number;
      leadLimit: number | null;
      messageAccess: boolean | null;
    };
  } | null;
  canAccessLeads: boolean;
  canAccessMessages: boolean;
  leadLimit: number | null;
}

const SERVICE_TYPE_OPTIONS = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industry", label: "Industry" },
];

interface ProfileFormData {
  fullName: string;
  dob: string;
  address: string;
  district: string;
  city: string;
  pinCode: string;
  shopName: string;
  shopAddress: string;
  shopContact: string;
  gstNumber: string;
  serviceTypes: string[];
}

export default function ProviderProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [cities, setCities] = useState<string[]>([]);
  
  const [formData, setFormData] = useState<ProfileFormData>({
    fullName: "",
    dob: "",
    address: "",
    district: "",
    city: "",
    pinCode: "",
    shopName: "",
    shopAddress: "",
    shopContact: "",
    gstNumber: "",
    serviceTypes: [],
  });

  const { data: provider, isLoading } = useQuery<Provider>({
    queryKey: ["/api/providers/me"],
    enabled: !!user,
  });

  const { data: subscriptionStatus } = useQuery<SubscriptionStatusData>({
    queryKey: ["/api/provider/subscription/status"],
    enabled: !!user,
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.fullName || "",
        dob: user.dob || "",
        address: user.address || "",
        district: user.district || "",
        city: user.city || "",
        pinCode: user.pinCode || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (provider) {
      setFormData(prev => ({
        ...prev,
        shopName: provider.shopName || "",
        shopAddress: provider.shopAddress || "",
        shopContact: provider.shopContact || "",
        gstNumber: provider.gstNumber || "",
        serviceTypes: provider.requestTypes || [],
        district: provider.shopDistrict || prev.district,
        city: provider.shopCity || prev.city,
        pinCode: provider.shopPinCode || prev.pinCode,
      }));
    }
  }, [provider]);

  useEffect(() => {
    if (formData.district) {
      setCities(getCitiesForDistrict(formData.district));
    }
  }, [formData.district]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      const [userRes, providerRes] = await Promise.all([
        apiRequest("PATCH", "/api/users/me", {
          fullName: data.fullName,
          dob: data.dob,
          address: data.address,
          district: data.district,
          city: data.city,
          pinCode: data.pinCode,
        }),
        apiRequest("PATCH", "/api/providers/me", {
          shopName: data.shopName,
          shopAddress: data.shopAddress,
          shopContact: data.shopContact,
          gstNumber: data.gstNumber || null,
          shopDistrict: data.district,
          shopCity: data.city,
          shopPinCode: data.pinCode,
          requestTypes: data.serviceTypes,
        }),
      ]);
      return { user: await userRes.json(), provider: await providerRes.json() };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/providers/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update profile", variant: "destructive" });
    },
  });

  const handleServiceTypeChange = (value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      serviceTypes: checked 
        ? [...prev.serviceTypes, value] 
        : prev.serviceTypes.filter(t => t !== value)
    }));
  };

  const handleSave = () => {
    if (!formData.fullName.trim()) {
      toast({ title: "Please enter your full name", variant: "destructive" });
      return;
    }
    if (formData.serviceTypes.length === 0) {
      toast({ title: "Please select at least one service type", variant: "destructive" });
      return;
    }
    updateProfileMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">My Profile</h1>
          <p className="text-muted-foreground">Manage your provider profile</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Current Subscription
            </CardTitle>
          </CardHeader>
          <CardContent>
            {subscriptionStatus?.hasActiveSubscription && subscriptionStatus.subscription ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold" data-testid="text-plan-name">
                      {subscriptionStatus.subscription.plan.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {subscriptionStatus.subscription.plan.description}
                    </p>
                  </div>
                  <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Active
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Start Date</p>
                      <p className="font-medium" data-testid="text-subscription-start">
                        {format(new Date(subscriptionStatus.subscription.startDate), "dd MMM yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Valid Until</p>
                      <p className="font-medium" data-testid="text-subscription-end">
                        {format(new Date(subscriptionStatus.subscription.endDate), "dd MMM yyyy")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">Price:</span>
                    <span className="font-medium">₹{parseFloat(subscriptionStatus.subscription.plan.priceInr).toLocaleString("en-IN")}</span>
                    <span className="text-muted-foreground">/ {subscriptionStatus.subscription.plan.billingPeriod}</span>
                  </div>
                  {subscriptionStatus.leadLimit && (
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">Lead Limit:</span>
                      <span className="font-medium">{subscriptionStatus.leadLimit} leads</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">Message Access:</span>
                    <span className="font-medium">{subscriptionStatus.canAccessMessages ? "Yes" : "No"}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-900 rounded-lg">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                <div>
                  <p className="font-medium text-yellow-700 dark:text-yellow-400">No Active Subscription</p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-500">
                    Contact admin to activate your subscription to access leads and messages.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                placeholder="Enter your full name"
                data-testid="input-edit-fullname"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Phone Number
                <Lock className="w-3 h-3 text-muted-foreground" />
              </Label>
              <Input
                value={user?.phoneNumber || ""}
                disabled
                className="bg-muted"
                data-testid="input-phone-readonly"
              />
              <p className="text-xs text-muted-foreground">Phone number cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Email
                <Lock className="w-3 h-3 text-muted-foreground" />
              </Label>
              <Input
                value={user?.email || ""}
                disabled
                className="bg-muted"
                data-testid="input-email-readonly"
              />
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData(prev => ({ ...prev, dob: e.target.value }))}
                data-testid="input-edit-dob"
              />
            </div>

            <div className="space-y-2">
              <Label>Address</Label>
              <Textarea
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Enter your address"
                data-testid="input-edit-address"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>District</Label>
                <Select
                  value={formData.district}
                  onValueChange={(val) => setFormData(prev => ({ ...prev, district: val, city: "" }))}
                >
                  <SelectTrigger data-testid="select-edit-district">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {districtsList.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>City</Label>
                <Select
                  value={formData.city}
                  onValueChange={(val) => setFormData(prev => ({ ...prev, city: val }))}
                  disabled={!formData.district}
                >
                  <SelectTrigger data-testid="select-edit-city">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Pin Code</Label>
              <Input
                value={formData.pinCode}
                onChange={(e) => setFormData(prev => ({ ...prev, pinCode: e.target.value.replace(/\D/g, "").slice(0, 6) }))}
                placeholder="Enter pin code"
                data-testid="input-edit-pincode"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Business Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Shop/Business Name</Label>
              <Input
                value={formData.shopName}
                onChange={(e) => setFormData(prev => ({ ...prev, shopName: e.target.value }))}
                placeholder="Enter shop name"
                data-testid="input-edit-shopname"
              />
            </div>

            <div className="space-y-2">
              <Label>Shop Address</Label>
              <Textarea
                value={formData.shopAddress}
                onChange={(e) => setFormData(prev => ({ ...prev, shopAddress: e.target.value }))}
                placeholder="Enter shop address"
                data-testid="input-edit-shopaddress"
              />
            </div>

            <div className="space-y-2">
              <Label>Shop Contact Number</Label>
              <Input
                value={formData.shopContact}
                onChange={(e) => setFormData(prev => ({ ...prev, shopContact: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                placeholder="Enter shop contact"
                data-testid="input-edit-shopcontact"
              />
            </div>

            <div className="space-y-2">
              <Label>GST Number (Optional)</Label>
              <Input
                value={formData.gstNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, gstNumber: e.target.value.toUpperCase().slice(0, 15) }))}
                placeholder="e.g., 33AABCU9603R1ZM"
                maxLength={15}
                data-testid="input-edit-gstnumber"
              />
              <p className="text-xs text-muted-foreground">15-character GST Identification Number</p>
            </div>

            <div className="space-y-3">
              <Label>Service Types</Label>
              <div className="space-y-2">
                {SERVICE_TYPE_OPTIONS.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`edit-service-${option.value}`}
                      checked={formData.serviceTypes.includes(option.value)}
                      onCheckedChange={(checked) => handleServiceTypeChange(option.value, !!checked)}
                      data-testid={`checkbox-edit-service-${option.value}`}
                    />
                    <label
                      htmlFor={`edit-service-${option.value}`}
                      className="text-sm font-medium leading-none cursor-pointer"
                    >
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Button 
          onClick={handleSave} 
          disabled={updateProfileMutation.isPending}
          size="lg"
          className="w-full"
          data-testid="button-save-profile"
        >
          {updateProfileMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save All Changes
        </Button>
      </div>
    </AppShell>
  );
}
