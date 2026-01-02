import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell } from "@/components/AppShell";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Clock, UserPlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { Lead, Provider, User } from "@shared/schema";

type ProviderWithUser = Provider & { user?: User };

export default function AdminLeads() {
  const { toast } = useToast();
  const [selectedProvider, setSelectedProvider] = useState<Record<number, string>>({});

  const { data: leads, isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });
  const { data: providers } = useQuery<ProviderWithUser[]>({
    queryKey: ["/api/providers"],
  });

  const assignLead = useMutation({
    mutationFn: async ({ leadId, providerId }: { leadId: number; providerId: number }) => {
      await apiRequest("PATCH", `/api/leads/${leadId}/assign`, { providerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({ title: "Lead assigned successfully" });
    },
  });

  const statusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-700",
    assigned: "bg-yellow-100 text-yellow-700",
    in_progress: "bg-purple-100 text-purple-700",
    completed: "bg-green-100 text-green-700",
  };

  if (leadsLoading) {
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
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Manage Leads</h1>
          <p className="text-muted-foreground">Assign leads to service providers</p>
        </div>

        <div className="space-y-4">
          {leads?.map((lead) => (
            <Card key={lead.id} data-testid={`card-lead-${lead.id}`}>
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">Lead #{lead.id}</span>
                      <Badge className={statusColors[lead.status] || ""}>
                        {lead.status.replace("_", " ")}
                      </Badge>
                      {lead.providerId && (
                        <Badge variant="outline">Assigned to Provider #{lead.providerId}</Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">{lead.description}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {lead.createdAt ? format(new Date(lead.createdAt), "PPp") : "Recently"}
                    </div>
                  </div>
                  {lead.status === "new" && (
                    <div className="flex items-center gap-2">
                      <Select
                        value={selectedProvider[lead.id] || ""}
                        onValueChange={(value) => setSelectedProvider({ ...selectedProvider, [lead.id]: value })}
                      >
                        <SelectTrigger className="w-[180px]" data-testid={`select-provider-${lead.id}`}>
                          <SelectValue placeholder="Select provider" />
                        </SelectTrigger>
                        <SelectContent>
                          {providers?.map((p) => (
                            <SelectItem key={p.id} value={String(p.id)}>
                              {p.user?.firstName || `Provider #${p.id}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        onClick={() => {
                          const pid = selectedProvider[lead.id];
                          if (pid) assignLead.mutate({ leadId: lead.id, providerId: parseInt(pid) });
                        }}
                        disabled={!selectedProvider[lead.id] || assignLead.isPending}
                        data-testid={`button-assign-${lead.id}`}
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        Assign
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {leads?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No leads yet.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
