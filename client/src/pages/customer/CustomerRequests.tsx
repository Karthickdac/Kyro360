import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AppShell } from "@/components/AppShell";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Loader2, Clock } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { Lead } from "@shared/schema";

export default function CustomerRequests() {
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);
  const { toast } = useToast();

  const { data: leads, isLoading } = useQuery<Lead[]>({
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

  const statusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-700",
    assigned: "bg-yellow-100 text-yellow-700",
    in_progress: "bg-purple-100 text-purple-700",
    completed: "bg-green-100 text-green-700",
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">My Service Requests</h1>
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
              <Card key={lead.id} data-testid={`card-request-${lead.id}`}>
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
                      {lead.status.replace("_", " ")}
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
      </div>
    </AppShell>
  );
}
