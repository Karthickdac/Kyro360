import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Phone, Video, CalendarDays, Clock, User, MessageSquare, ExternalLink, Search, Filter, RefreshCw, CheckCircle, XCircle, AlertCircle, Play, UserCog, Upload } from "lucide-react";
import { format, formatDistanceToNow, addMinutes } from "date-fns";

interface EnrichedTicket {
  id: number;
  ticketNumber: string;
  providerId: number;
  tariffId: number;
  status: string;
  description: string;
  attachments: string[] | null;
  priority: string;
  assignedTo: string | null;
  scheduledAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  resolution: string | null;
  amountCharged: string | null;
  walletTransactionId: number | null;
  roomId: string | null;
  recordingUrl: string | null;
  screenRecordingUrl: string | null;
  recordingDuration: number | null;
  createdAt: string;
  updatedAt: string;
  providerName: string;
  providerPhone: string;
  shopName: string;
  tariffName: string;
  tariffCategory: string;
  tariffDuration: number;
  tariffPrice: string;
  assignedToName: string | null;
}

interface SupportAppointment {
  id: number;
  ticketId: number;
  proposedBy: string;
  startTime: string;
  endTime: string;
  status: string;
  confirmedAt: string | null;
  rescheduleReason: string | null;
  notes: string | null;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_progress: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
};

const PRIORITY_COLORS: Record<string, string> = {
  urgent: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  normal: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  low: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
};

interface SupportTeamMember {
  id: number;
  userId: string;
  specializations: string[] | null;
  status: string;
  isAvailable: boolean;
  maxConcurrentTickets: number;
  currentTicketCount: number;
  totalTicketsHandled: number;
  createdAt: string;
  userName: string;
}

export default function AdminSupportQueue() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<EnrichedTicket | null>(null);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState<Date | undefined>(new Date());
  const [scheduleTime, setScheduleTime] = useState("10:00");
  const [selectedTeamMemberId, setSelectedTeamMemberId] = useState<string>("self");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [resolution, setResolution] = useState("");
  const [reassignDialogOpen, setReassignDialogOpen] = useState(false);
  const [reassignReason, setReassignReason] = useState("");
  const [newAssigneeId, setNewAssigneeId] = useState<string>("");

  const { data: tickets = [], isLoading, refetch } = useQuery<EnrichedTicket[]>({
    queryKey: ["/api/admin/support/tickets", statusFilter, priorityFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (priorityFilter !== "all") params.append("priority", priorityFilter);
      const response = await fetch(`/api/admin/support/tickets?${params.toString()}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch tickets");
      return response.json();
    },
  });

  const { data: appointments = [] } = useQuery<SupportAppointment[]>({
    queryKey: ["/api/admin/support/tickets", selectedTicket?.id, "appointments"],
    enabled: !!selectedTicket,
    queryFn: async () => {
      const response = await fetch(`/api/admin/support/tickets/${selectedTicket?.id}/appointments`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch appointments");
      return response.json();
    },
  });

  const { data: teamMembers = [] } = useQuery<SupportTeamMember[]>({
    queryKey: ["/api/admin/support/team"],
    queryFn: async () => {
      const response = await fetch("/api/admin/support/team", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch team members");
      return response.json();
    },
  });

  const availableTeamMembers = teamMembers.filter(
    (m) => m.status === "active" && m.isAvailable && m.currentTicketCount < m.maxConcurrentTickets
  );

  const scheduleMutation = useMutation({
    mutationFn: async (data: { ticketId: number; startTime: Date; endTime: Date; assignedToUserId?: string }) => {
      return apiRequest("POST", `/api/admin/support/tickets/${data.ticketId}/schedule`, {
        startTime: data.startTime.toISOString(),
        endTime: data.endTime.toISOString(),
        assignedToUserId: data.assignedToUserId,
      });
    },
    onSuccess: () => {
      toast({ title: "Appointment scheduled", description: "The support session has been scheduled." });
      setScheduleDialogOpen(false);
      setSelectedTeamMemberId("self");
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/team"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to schedule appointment", variant: "destructive" });
    },
  });

  const startSessionMutation = useMutation({
    mutationFn: async (ticketId: number) => {
      return apiRequest("POST", `/api/admin/support/tickets/${ticketId}/start`, {});
    },
    onSuccess: (_, ticketId) => {
      toast({ title: "Session started", description: "Video call room is ready." });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tickets"] });
      window.open(`/support/call/${ticketId}`, "_blank");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start session", variant: "destructive" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async (data: { ticketId: number; resolution: string }) => {
      return apiRequest("POST", `/api/admin/support/tickets/${data.ticketId}/complete`, {
        resolution: data.resolution,
      });
    },
    onSuccess: () => {
      toast({ title: "Ticket completed", description: "The support ticket has been marked as completed." });
      setCompleteDialogOpen(false);
      setResolution("");
      setSelectedTicket(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tickets"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete ticket", variant: "destructive" });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (data: { ticketId: number; reason: string }) => {
      return apiRequest("POST", `/api/admin/support/tickets/${data.ticketId}/cancel`, {
        reason: data.reason,
      });
    },
    onSuccess: () => {
      toast({ title: "Ticket cancelled", description: "The support ticket has been cancelled." });
      setCancelDialogOpen(false);
      setCancelReason("");
      setSelectedTicket(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tickets"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to cancel ticket", variant: "destructive" });
    },
  });

  const reassignMutation = useMutation({
    mutationFn: async (data: { ticketId: number; newAssigneeId: string; reason: string }) => {
      return apiRequest("PATCH", `/api/admin/support/tickets/${data.ticketId}/reassign`, {
        newAssigneeId: data.newAssigneeId,
        reason: data.reason,
      });
    },
    onSuccess: () => {
      toast({ title: "Ticket reassigned", description: "The support ticket has been reassigned to another team member." });
      setReassignDialogOpen(false);
      setReassignReason("");
      setNewAssigneeId("");
      setSelectedTicket(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/team"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error?.message || "Failed to reassign ticket", variant: "destructive" });
    },
  });

  const filteredTickets = tickets.filter((ticket) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      ticket.ticketNumber.toLowerCase().includes(query) ||
      ticket.providerName.toLowerCase().includes(query) ||
      ticket.shopName?.toLowerCase().includes(query) ||
      ticket.providerPhone?.includes(query)
    );
  });

  const handleSchedule = () => {
    if (!selectedTicket || !scheduleDate) return;
    const [hours, minutes] = scheduleTime.split(":").map(Number);
    const startTime = new Date(scheduleDate);
    startTime.setHours(hours, minutes, 0, 0);
    const endTime = addMinutes(startTime, selectedTicket.tariffDuration);
    scheduleMutation.mutate({ 
      ticketId: selectedTicket.id, 
      startTime, 
      endTime,
      assignedToUserId: selectedTeamMemberId && selectedTeamMemberId !== "self" ? selectedTeamMemberId : undefined 
    });
  };

  const pendingCount = tickets.filter((t) => t.status === "pending").length;
  const scheduledCount = tickets.filter((t) => t.status === "scheduled").length;
  const inProgressCount = tickets.filter((t) => t.status === "in_progress").length;

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-4 md:space-y-6" data-testid="admin-support-queue">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold" data-testid="text-page-title">Support Queue</h1>
            <p className="text-muted-foreground text-sm md:text-base">Manage remote support requests</p>
        </div>
        <Button onClick={() => refetch()} variant="outline" data-testid="button-refresh" className="w-full sm:w-auto">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <AlertCircle className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-count">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <CalendarDays className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-scheduled-count">{scheduledCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Video className="w-4 h-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-inprogress-count">{inProgressCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Today</CardTitle>
            <Clock className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-count">{tickets.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Support Tickets</CardTitle>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search tickets..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px]" data-testid="select-priority-filter">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No support tickets found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket #</TableHead>
                    <TableHead>Partner</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets.map((ticket) => (
                    <TableRow key={ticket.id} data-testid={`row-ticket-${ticket.id}`}>
                      <TableCell className="font-mono font-medium">
                        {ticket.ticketNumber}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{ticket.providerName}</div>
                          <div className="text-sm text-muted-foreground">{ticket.shopName}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{ticket.tariffName}</div>
                          <div className="text-sm text-muted-foreground capitalize">
                            {ticket.tariffCategory?.replace(/_/g, " ") || "N/A"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={PRIORITY_COLORS[ticket.priority] || ""}>
                          {ticket.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={STATUS_COLORS[ticket.status] || ""}>
                          {ticket.status?.replace(/_/g, " ") || "Unknown"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {ticket.scheduledAt ? (
                          <div className="text-sm">
                            {format(new Date(ticket.scheduledAt), "MMM d, h:mm a")}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Not scheduled</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedTicket(ticket)}
                                data-testid={`button-view-${ticket.id}`}
                              >
                                View
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Ticket {ticket.ticketNumber}</DialogTitle>
                                <DialogDescription>
                                  {ticket.tariffName} - {ticket.tariffCategory?.replace(/_/g, " ") || "N/A"}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label className="text-muted-foreground">Partner</Label>
                                    <p className="font-medium">{ticket.providerName}</p>
                                    <p className="text-sm text-muted-foreground">{ticket.shopName}</p>
                                    <p className="text-sm">{ticket.providerPhone}</p>
                                  </div>
                                  <div>
                                    <Label className="text-muted-foreground">Service Details</Label>
                                    <p className="font-medium">{ticket.tariffName}</p>
                                    <p className="text-sm text-muted-foreground">
                                      Duration: {ticket.tariffDuration} mins
                                    </p>
                                    <p className="text-sm">Price: Rs. {ticket.tariffPrice}</p>
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-muted-foreground">Description</Label>
                                  <p className="text-sm">{ticket.description}</p>
                                </div>
                                {ticket.attachments && ticket.attachments.length > 0 && (
                                  <div>
                                    <Label className="text-muted-foreground">Attachments</Label>
                                    <div className="flex gap-2 mt-2">
                                      {ticket.attachments.map((url, idx) => (
                                        <a
                                          key={idx}
                                          href={url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-primary hover:underline flex items-center gap-1"
                                        >
                                          <ExternalLink className="w-3 h-3" />
                                          Attachment {idx + 1}
                                        </a>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {/* Call Recording Playback */}
                                {ticket.recordingUrl && (
                                  <div className="border-t pt-4" data-testid="recording-section">
                                    <Label className="text-muted-foreground flex items-center gap-2">
                                      <Play className="w-4 h-4" />
                                      Call Recording
                                      {ticket.recordingDuration && (
                                        <span className="text-xs">
                                          ({Math.floor(ticket.recordingDuration / 60)}:{(ticket.recordingDuration % 60).toString().padStart(2, '0')})
                                        </span>
                                      )}
                                    </Label>
                                    <div className="mt-2 bg-muted rounded-lg p-3">
                                      <video
                                        controls
                                        className="w-full rounded max-h-64"
                                        data-testid="video-recording"
                                      >
                                        <source src={ticket.recordingUrl} type="video/webm" />
                                        Your browser does not support video playback.
                                      </video>
                                    </div>
                                  </div>
                                )}
                                {ticket.screenRecordingUrl && (
                                  <div className="border-t pt-4" data-testid="screen-recording-section">
                                    <Label className="text-muted-foreground flex items-center gap-2">
                                      <Video className="w-4 h-4" />
                                      Screen Recording
                                    </Label>
                                    <div className="mt-2 bg-muted rounded-lg p-3">
                                      <video
                                        controls
                                        className="w-full rounded max-h-64"
                                        data-testid="video-screen-recording"
                                      >
                                        <source src={ticket.screenRecordingUrl} type="video/webm" />
                                        Your browser does not support video playback.
                                      </video>
                                    </div>
                                  </div>
                                )}
                                <div className="flex items-center gap-2 pt-4 border-t">
                                  <Badge className={STATUS_COLORS[ticket.status] || ""}>
                                    {ticket.status?.replace(/_/g, " ") || "Unknown"}
                                  </Badge>
                                  <Badge className={PRIORITY_COLORS[ticket.priority] || ""}>
                                    {ticket.priority}
                                  </Badge>
                                </div>
                              </div>
                              <DialogFooter className="flex-wrap gap-2">
                                {ticket.status === "pending" && (
                                  <Button
                                    onClick={() => {
                                      setSelectedTicket(ticket);
                                      setScheduleDialogOpen(true);
                                    }}
                                    data-testid="button-schedule"
                                  >
                                    <CalendarDays className="w-4 h-4 mr-2" />
                                    Schedule
                                  </Button>
                                )}
                                {ticket.status === "scheduled" && (
                                  <Button
                                    onClick={() => startSessionMutation.mutate(ticket.id)}
                                    disabled={startSessionMutation.isPending}
                                    data-testid="button-start-call"
                                  >
                                    <Video className="w-4 h-4 mr-2" />
                                    Start Session
                                  </Button>
                                )}
                                {ticket.status === "in_progress" && (
                                  <>
                                    <Button
                                      variant="outline"
                                      onClick={() => window.open(`/support/call/${ticket.id}`, "_blank")}
                                      data-testid="button-rejoin-call"
                                    >
                                      <Video className="w-4 h-4 mr-2" />
                                      Rejoin Call
                                    </Button>
                                    <Button
                                      onClick={() => {
                                        setSelectedTicket(ticket);
                                        setCompleteDialogOpen(true);
                                      }}
                                      data-testid="button-complete"
                                    >
                                      <CheckCircle className="w-4 h-4 mr-2" />
                                      Complete
                                    </Button>
                                  </>
                                )}
                                {(ticket.status === "pending" || ticket.status === "scheduled") && (
                                  <>
                                    {ticket.assignedTo && (
                                      <Button
                                        variant="outline"
                                        onClick={() => {
                                          setSelectedTicket(ticket);
                                          setReassignDialogOpen(true);
                                        }}
                                        data-testid="button-reassign"
                                      >
                                        <UserCog className="w-4 h-4 mr-2" />
                                        Reassign
                                      </Button>
                                    )}
                                    <Button
                                      variant="destructive"
                                      onClick={() => {
                                        setSelectedTicket(ticket);
                                        setCancelDialogOpen(true);
                                      }}
                                      data-testid="button-cancel"
                                    >
                                      <XCircle className="w-4 h-4 mr-2" />
                                      Cancel
                                    </Button>
                                  </>
                                )}
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                          {ticket.status === "scheduled" && (
                            <Button
                              size="sm"
                              onClick={() => startSessionMutation.mutate(ticket.id)}
                              disabled={startSessionMutation.isPending}
                              data-testid={`button-call-${ticket.id}`}
                            >
                              <Video className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={scheduleDialogOpen} onOpenChange={(open) => {
        setScheduleDialogOpen(open);
        if (!open) setSelectedTeamMemberId("self");
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Support Session</DialogTitle>
            <DialogDescription>
              Select a date and time for the support session with {selectedTicket?.providerName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Date</Label>
              <Calendar
                mode="single"
                selected={scheduleDate}
                onSelect={setScheduleDate}
                disabled={(date) => date < new Date()}
                className="rounded-md border mt-2"
              />
            </div>
            <div>
              <Label>Time</Label>
              <Input
                type="time"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="mt-2"
                data-testid="input-schedule-time"
              />
            </div>
            <div>
              <Label>Assign To (Optional)</Label>
              <Select value={selectedTeamMemberId} onValueChange={setSelectedTeamMemberId}>
                <SelectTrigger className="mt-2" data-testid="select-team-member">
                  <SelectValue placeholder="Assign to yourself" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="self">Assign to me</SelectItem>
                  {availableTeamMembers.filter(member => member.userId && member.userId.trim() !== "").map((member) => (
                    <SelectItem key={member.userId} value={member.userId}>
                      {member.userName} ({member.currentTicketCount}/{member.maxConcurrentTickets} tickets)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {availableTeamMembers.length === 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  No available team members. Ticket will be assigned to you.
                </p>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Session duration: {selectedTicket?.tariffDuration} minutes
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSchedule}
              disabled={scheduleMutation.isPending || !scheduleDate}
              data-testid="button-confirm-schedule"
            >
              {scheduleMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirm Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Support Ticket</DialogTitle>
            <DialogDescription>
              Please provide a reason for cancelling this support request.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Cancellation Reason</Label>
              <Textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Enter the reason for cancellation..."
                className="mt-2"
                data-testid="input-cancel-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              Go Back
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedTicket && cancelReason) {
                  cancelMutation.mutate({ ticketId: selectedTicket.id, reason: cancelReason });
                }
              }}
              disabled={cancelMutation.isPending || !cancelReason}
              data-testid="button-confirm-cancel"
            >
              {cancelMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirm Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={completeDialogOpen} onOpenChange={setCompleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Support Ticket</DialogTitle>
            <DialogDescription>
              Provide a resolution summary for this support session.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Resolution</Label>
              <Textarea
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                placeholder="Describe how the issue was resolved..."
                className="mt-2"
                data-testid="input-resolution"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompleteDialogOpen(false)}>
              Go Back
            </Button>
            <Button
              onClick={() => {
                if (selectedTicket) {
                  completeMutation.mutate({ ticketId: selectedTicket.id, resolution });
                }
              }}
              disabled={completeMutation.isPending}
              data-testid="button-confirm-complete"
            >
              {completeMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Mark Complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reassignDialogOpen} onOpenChange={(open) => {
        setReassignDialogOpen(open);
        if (!open) {
          setReassignReason("");
          setNewAssigneeId("");
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reassign Support Ticket</DialogTitle>
            <DialogDescription>
              Reassign this ticket to a different team member. Currently assigned to: {selectedTicket?.assignedToName || "Unknown"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>New Assignee</Label>
              <Select value={newAssigneeId} onValueChange={setNewAssigneeId}>
                <SelectTrigger className="mt-2" data-testid="select-new-assignee">
                  <SelectValue placeholder="Select a team member" />
                </SelectTrigger>
                <SelectContent>
                  {teamMembers
                    .filter(m => m.status === "active" && m.userId !== selectedTicket?.assignedTo)
                    .map((member) => (
                      <SelectItem 
                        key={member.userId} 
                        value={member.userId}
                        disabled={member.currentTicketCount >= member.maxConcurrentTickets}
                      >
                        {member.userName} ({member.currentTicketCount}/{member.maxConcurrentTickets} tickets)
                        {member.currentTicketCount >= member.maxConcurrentTickets && " - Full"}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Reason for Reassignment</Label>
              <Textarea
                value={reassignReason}
                onChange={(e) => setReassignReason(e.target.value)}
                placeholder="Enter the reason for reassignment..."
                className="mt-2"
                data-testid="input-reassign-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReassignDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedTicket && newAssigneeId) {
                  reassignMutation.mutate({ 
                    ticketId: selectedTicket.id, 
                    newAssigneeId, 
                    reason: reassignReason 
                  });
                }
              }}
              disabled={reassignMutation.isPending || !newAssigneeId}
              data-testid="button-confirm-reassign"
            >
              {reassignMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirm Reassign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </AppShell>
  );
}
