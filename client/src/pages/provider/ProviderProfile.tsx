import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { User, Briefcase, Loader2, Save } from "lucide-react";
import type { Provider } from "@shared/schema";

const SERVICE_TYPE_OPTIONS = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industry", label: "Industry" },
];

export default function ProviderProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedServiceTypes, setSelectedServiceTypes] = useState<string[]>([]);

  const { data: provider, isLoading } = useQuery<Provider>({
    queryKey: ["/api/providers/me"],
    enabled: !!user,
  });

  useEffect(() => {
    if (provider?.requestTypes) {
      setSelectedServiceTypes(provider.requestTypes);
    }
  }, [provider]);

  const updateMutation = useMutation({
    mutationFn: async (serviceTypes: string[]) => {
      const res = await apiRequest("PATCH", "/api/providers/me", { requestTypes: serviceTypes });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/providers/me"] });
      toast({ title: "Service types updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update service types", variant: "destructive" });
    },
  });

  const handleServiceTypeChange = (value: string, checked: boolean) => {
    setSelectedServiceTypes(prev => 
      checked ? [...prev, value] : prev.filter(t => t !== value)
    );
  };

  const handleSave = () => {
    if (selectedServiceTypes.length === 0) {
      toast({ title: "Please select at least one service type", variant: "destructive" });
      return;
    }
    updateMutation.mutate(selectedServiceTypes);
  };

  const formatServiceTypes = (types: string[] | null | undefined) => {
    if (!types || types.length === 0) return "Not set";
    return types.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(", ");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="text-muted-foreground">Manage your provider profile</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Account Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">Name</label>
              <p className="font-medium">{user?.fullName || user?.firstName || user?.username || "Not set"}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Phone Number</label>
              <p className="font-medium">{user?.phoneNumber || "Not set"}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Email</label>
              <p className="font-medium">{user?.email || "Not set"}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Business Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <div>
                  <label className="text-sm text-muted-foreground">Shop Name</label>
                  <p className="font-medium">{provider?.shopName || "Not set"}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Shop Address</label>
                  <p className="font-medium">{provider?.shopAddress || "Not set"}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Location</label>
                  <p className="font-medium">
                    {provider?.shopCity && provider?.shopDistrict 
                      ? `${provider.shopCity}, ${provider.shopDistrict}` 
                      : "Not set"}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Current Service Types</label>
                  <p className="font-medium">{formatServiceTypes(provider?.requestTypes)}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Status</label>
                  <p className="font-medium text-green-600">
                    {provider?.isAvailable ? "Available" : "Unavailable"}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Update Service Types</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Select the types of clients you serve:
            </p>
            <div className="space-y-3">
              {SERVICE_TYPE_OPTIONS.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`edit-service-${option.value}`}
                    checked={selectedServiceTypes.includes(option.value)}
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
            <Button 
              onClick={handleSave} 
              disabled={updateMutation.isPending}
              data-testid="button-save-service-types"
            >
              {updateMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
