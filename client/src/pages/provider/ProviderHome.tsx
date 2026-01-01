import { useLeads } from "@/hooks/use-leads";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Loader2, CheckCircle, Clock } from "lucide-react";
import { useUpdateLeadStatus } from "@/hooks/use-leads";
import { format } from "date-fns";

export default function ProviderHome() {
  const { data: leads, isLoading } = useLeads();
  // Filter leads assigned to current provider (backend should filter, but for now we do client side or show all for demo)
  // In real app, the endpoint /api/leads would return only relevant leads for provider.

  const myLeads = leads?.filter((l: any) => l.providerId !== null) || [];

  if (isLoading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold font-display">Provider Dashboard</h1>
        <p className="text-muted-foreground">Manage your assigned jobs and status.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/20 border-0">
          <CardContent className="p-6">
             <div className="text-blue-100 text-sm font-medium uppercase tracking-wider">Active Jobs</div>
             <div className="text-4xl font-bold mt-2">{myLeads.filter((l: any) => l.status !== 'completed').length}</div>
          </CardContent>
        </Card>
        <Card>
           <CardContent className="p-6">
             <div className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Completed</div>
             <div className="text-4xl font-bold mt-2 text-foreground">{myLeads.filter((l: any) => l.status === 'completed').length}</div>
           </CardContent>
        </Card>
        <Card>
           <CardContent className="p-6">
             <div className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Rating</div>
             <div className="text-4xl font-bold mt-2 text-foreground">4.9</div>
           </CardContent>
        </Card>
        <Card>
           <CardContent className="p-6">
             <div className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Subscription</div>
             <div className="text-xl font-bold mt-3 text-green-600 flex items-center gap-2">
               <CheckCircle className="w-5 h-5" /> Active
             </div>
           </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold font-display">Assigned Jobs</h2>
        <div className="grid gap-4">
          {myLeads.map((lead: any) => (
            <JobCard key={lead.id} lead={lead} />
          ))}
          {myLeads.length === 0 && (
            <div className="text-center p-12 bg-muted/20 rounded-xl border border-dashed">
              <p className="text-muted-foreground">No jobs assigned yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function JobCard({ lead }: { lead: any }) {
  const { mutate: updateStatus, isPending } = useUpdateLeadStatus();

  return (
    <Card className="overflow-hidden border-l-4 border-l-primary hover:shadow-md transition-all">
      <div className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <h3 className="font-bold text-lg">Job #{lead.id}</h3>
             <StatusBadge status={lead.status} />
          </div>
          <p className="text-muted-foreground max-w-2xl">{lead.description}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
             <Clock className="w-3 h-3" />
             {lead.createdAt ? format(new Date(lead.createdAt), 'PPp') : 'Recently'}
          </div>
        </div>

        <div className="flex gap-2">
          {lead.status === 'assigned' && (
            <Button 
              size="sm" 
              onClick={() => updateStatus({ id: lead.id, status: 'in_progress' })}
              disabled={isPending}
            >
              Start Job
            </Button>
          )}
          {lead.status === 'in_progress' && (
            <Button 
              size="sm" 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => updateStatus({ id: lead.id, status: 'completed' })}
              disabled={isPending}
            >
              Complete Job
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
