import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { AppShell } from "@/components/AppShell";
import { Users, FileText, CheckCircle, Clock } from "lucide-react";
import { Loader2 } from "lucide-react";
import type { Lead } from "@shared/schema";

interface LeadsResponse {
  leads?: Lead[];
  subscriptionRequired?: boolean;
  message?: string;
}

export default function ProviderDashboard() {
  const { data, isLoading } = useQuery<Lead[] | LeadsResponse>({
    queryKey: ["/api/leads/provider"],
  });

  // Handle both array response (subscribed) and object response (not subscribed)
  const leads = Array.isArray(data) ? data : (data?.leads || []);
  const subscriptionRequired = !Array.isArray(data) && data?.subscriptionRequired;

  const stats = {
    total: leads?.length || 0,
    new: leads?.filter((l) => l.status === "assigned").length || 0,
    inProgress: leads?.filter((l) => l.status === "in_progress").length || 0,
    completed: leads?.filter((l) => l.status === "completed").length || 0,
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
      <div className="space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Provider Dashboard</h1>
          <p className="text-muted-foreground">Manage your leads and services</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card data-testid="stat-total">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Leads</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-new">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <FileText className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.new}</p>
                <p className="text-sm text-muted-foreground">New Leads</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-in-progress">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-completed">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.completed}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
