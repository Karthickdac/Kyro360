import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Phone, Video, Plus, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { AppShell } from "@/components/AppShell";

interface SupportTicket {
  id: number;
  ticketNumber: string;
  status: string;
  description: string;
  priority: string;
  createdAt: string;
  scheduledAt?: string;
  tariffId: number;
}

interface SupportTariff {
  id: number;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  price: string;
  isActive: boolean;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500",
  scheduled: "bg-blue-500",
  in_progress: "bg-purple-500",
  completed: "bg-green-500",
  cancelled: "bg-gray-500",
};

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="h-4 w-4" />,
  scheduled: <AlertCircle className="h-4 w-4" />,
  in_progress: <Video className="h-4 w-4" />,
  completed: <CheckCircle className="h-4 w-4" />,
  cancelled: <XCircle className="h-4 w-4" />,
};

const formatScheduledTime = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function SupportDashboard() {
  const { data: tickets = [], isLoading: loadingTickets } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support/tickets"],
  });

  const { data: tariffs = [], isLoading: loadingTariffs } = useQuery<SupportTariff[]>({
    queryKey: ["/api/support/tariffs"],
  });

  if (loadingTickets || loadingTariffs) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AppShell>
    );
  }

  const activeTariffs = tariffs.filter(t => t.isActive);
  const activeTickets = tickets.filter(t => ["pending", "scheduled", "in_progress"].includes(t.status));
  const recentTickets = tickets.slice(0, 10);

  return (
    <AppShell>
      <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Remote Technical Support</h1>
          <p className="text-muted-foreground mt-1">Get expert CCTV technical assistance via video/audio call</p>
        </div>
        <Link href="/support/new">
          <Button data-testid="button-new-support-request">
            <Plus className="h-4 w-4 mr-2" />
            New Support Request
          </Button>
        </Link>
      </div>

      {activeTickets.length > 0 && (
        <Card className="mb-8 border-blue-500/50 bg-blue-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-blue-500" />
              Active Support Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-background border"
                  data-testid={`ticket-active-${ticket.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Badge className={statusColors[ticket.status]}>
                      {statusIcons[ticket.status]}
                      <span className="ml-1 capitalize">{ticket.status.replace("_", " ")}</span>
                    </Badge>
                    <div>
                      <p className="font-medium">{ticket.ticketNumber}</p>
                      <p className="text-sm text-muted-foreground line-clamp-1">{ticket.description}</p>
                      {ticket.scheduledAt && ticket.status === "scheduled" && (
                        <p className="text-xs text-primary">Scheduled: {formatScheduledTime(ticket.scheduledAt)}</p>
                      )}
                    </div>
                  </div>
                  {(ticket.status === "in_progress" || ticket.status === "scheduled") ? (
                    <Link href={`/support/call/${ticket.id}`}>
                      <Button size="sm" data-testid={`button-join-call-${ticket.id}`}>
                        <Video className="h-4 w-4 mr-2" />
                        {ticket.status === "in_progress" ? "Join Call" : "Join Session"}
                      </Button>
                    </Link>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      {ticket.status === "pending" && "Waiting for admin to schedule"}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              Video Support
            </CardTitle>
            <CardDescription>Get visual assistance with screen sharing</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/support/new?type=video">
              <Button className="w-full" data-testid="button-video-support">
                Start Video Session
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Audio Support
            </CardTitle>
            <CardDescription>Quick troubleshooting over voice call</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/support/new?type=audio">
              <Button variant="outline" className="w-full" data-testid="button-audio-support">
                Start Audio Call
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Support Categories</CardTitle>
            <CardDescription>{activeTariffs.length} services available</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Array.from(new Set(activeTariffs.map(t => t.category))).map((category) => (
                <Badge key={category} variant="secondary" data-testid={`badge-category-${category}`}>
                  {category}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Support History</CardTitle>
          <CardDescription>Your past support requests</CardDescription>
        </CardHeader>
        <CardContent>
          {recentTickets.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No support requests yet. Create your first request to get technical assistance.
            </p>
          ) : (
            <div className="space-y-3">
              {recentTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                  data-testid={`ticket-history-${ticket.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Badge className={statusColors[ticket.status]}>
                      {statusIcons[ticket.status]}
                    </Badge>
                    <div>
                      <p className="font-medium">{ticket.ticketNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(ticket.createdAt).toLocaleDateString()} - {ticket.status.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                  {ticket.status === "in_progress" && (
                    <Link href={`/support/call/${ticket.id}`}>
                      <Button size="sm" data-testid={`button-join-history-${ticket.id}`}>
                        <Video className="h-4 w-4 mr-2" />
                        Join
                      </Button>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </AppShell>
  );
}
