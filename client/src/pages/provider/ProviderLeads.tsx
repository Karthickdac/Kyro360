import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppShell } from "@/components/AppShell";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Clock, CheckCircle, Play, Loader2, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import type { Lead } from "@shared/schema";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function ProviderLeads() {
  const { toast } = useToast();
  const { data: leads, isLoading, error } = useQuery<Lead[]>({
    queryKey: ["/api/leads/provider"],
    retry: (failureCount, error: any) => {
      if (error?.subscriptionRequired) return false;
      return failureCount < 3;
    },
  });

  const subscriptionRequired = (error as any)?.data?.subscriptionRequired || (error as any)?.subscriptionRequired;

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await apiRequest("PATCH", `/api/leads/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/provider"] });
      toast({ title: "Status updated" });
    },
  });

  const statusColors: Record<string, string> = {
    assigned: "bg-yellow-100 text-yellow-700",
    in_progress: "bg-purple-100 text-purple-700",
    completed: "bg-green-100 text-green-700",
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

  if (subscriptionRequired) {
    return (
      <AppShell>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold">My Leads</h1>
            <p className="text-muted-foreground">Manage assigned service requests</p>
          </div>
          <Alert variant="destructive" data-testid="alert-subscription-required">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Subscription Required</AlertTitle>
            <AlertDescription>
              You need an active subscription to view and manage leads. Please contact admin to activate your subscription.
            </AlertDescription>
          </Alert>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Leads</h1>
          <p className="text-muted-foreground">Manage assigned service requests</p>
        </div>

        <div className="space-y-4">
          {leads?.map((lead) => (
            <Card key={lead.id} data-testid={`card-lead-${lead.id}`}>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Lead #{lead.id}</span>
                      <Badge className={statusColors[lead.status] || ""}>
                        {lead.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground">{lead.description}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {lead.createdAt ? format(new Date(lead.createdAt), "PPp") : "Recently"}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {lead.status === "assigned" && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus.mutate({ id: lead.id, status: "in_progress" })}
                        disabled={updateStatus.isPending}
                        data-testid={`button-start-${lead.id}`}
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Start
                      </Button>
                    )}
                    {lead.status === "in_progress" && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus.mutate({ id: lead.id, status: "completed" })}
                        disabled={updateStatus.isPending}
                        data-testid={`button-complete-${lead.id}`}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Complete
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {leads?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No leads assigned yet.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
