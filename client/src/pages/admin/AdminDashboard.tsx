import { useLeads } from "@/hooks/use-leads";
import { useProviders } from "@/hooks/use-providers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Loader2, UserPlus, CheckCircle } from "lucide-react";
import { useAssignLead } from "@/hooks/use-leads";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { data: leads, isLoading: leadsLoading } = useLeads();
  const { data: providers, isLoading: providersLoading } = useProviders();

  if (leadsLoading || providersLoading) {
    return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold font-display tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">Manage leads and service assignments.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Leads" value={leads?.length || 0} />
        <StatCard title="New Requests" value={leads?.filter((l: any) => l.status === 'new').length || 0} />
        <StatCard title="Active Providers" value={providers?.length || 0} />
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold font-display">Recent Leads</h2>
        <div className="grid gap-4">
          {leads && leads.map((lead: any) => (
            <LeadCard key={lead.id} lead={lead} providers={providers || []} />
          ))}
          {leads?.length === 0 && (
            <div className="text-center p-12 bg-muted/20 rounded-xl border border-dashed">
              <p className="text-muted-foreground">No leads found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string, value: number }) {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-foreground">{value}</div>
      </CardContent>
    </Card>
  );
}

function LeadCard({ lead, providers }: { lead: any, providers: any[] }) {
  const { mutate: assign, isPending } = useAssignLead();
  const [selectedProvider, setSelectedProvider] = useState<string>("");

  const handleAssign = () => {
    if (selectedProvider) {
      assign({ leadId: lead.id, providerId: parseInt(selectedProvider) });
    }
  };

  return (
    <Card className="overflow-hidden border-l-4 border-l-primary/50">
      <div className="p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-lg">Lead #{lead.id}</span>
            <StatusBadge status={lead.status} />
            <span className="text-xs text-muted-foreground">
              {lead.createdAt ? format(new Date(lead.createdAt), 'MMM d, yyyy') : 'Just now'}
            </span>
          </div>
          <p className="text-muted-foreground">{lead.description}</p>
        </div>

        {lead.status === 'new' && (
          <div className="flex items-center gap-3 w-full md:w-auto bg-muted/30 p-3 rounded-lg">
            <Select onValueChange={setSelectedProvider}>
              <SelectTrigger className="w-[200px] bg-background">
                <SelectValue placeholder="Select Provider" />
              </SelectTrigger>
              <SelectContent>
                {providers?.map((p: any) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.user?.name || `Provider #${p.id}`} (Rating: {p.rating})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleAssign} disabled={!selectedProvider || isPending} size="sm">
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
              Assign
            </Button>
          </div>
        )}
        
        {lead.providerId && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-green-50 text-green-700 px-4 py-2 rounded-full border border-green-200">
            <CheckCircle className="w-4 h-4" />
            Assigned to Provider #{lead.providerId}
          </div>
        )}
      </div>
    </Card>
  );
}
