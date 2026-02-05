import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  AlertTriangle, 
  Search, 
  Loader2, 
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
  Filter,
  ChevronDown,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Calendar
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
  DialogHeader,
  DialogTitle,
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AppShell } from "@/components/AppShell";
import type { NvrIssue, Nvr } from "@shared/schema";

type IssueWithDetails = NvrIssue & { 
  nvrSerial?: string;
  customerName?: string; 
  providerName?: string;
};

type PaginatedResponse = {
  data: IssueWithDetails[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  statusCounts: {
    open: number;
    resolved: number;
    unmatched: number;
  };
};

const STATUS_BADGES: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  open: { label: "Open", variant: "destructive" },
  resolved: { label: "Resolved", variant: "default" },
  unmatched: { label: "Unmatched", variant: "secondary" },
};

const SEVERITY_BADGES: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  high: { label: "High", variant: "destructive" },
  medium: { label: "Medium", variant: "secondary" },
  low: { label: "Low", variant: "outline" },
};

export default function AdminNvrIssues() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<IssueWithDetails | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const queryParams = new URLSearchParams();
  if (statusFilter && statusFilter !== "all") queryParams.set("status", statusFilter);
  if (severityFilter && severityFilter !== "all") queryParams.set("severity", severityFilter);
  if (fromDate) queryParams.set("fromDate", fromDate);
  if (toDate) queryParams.set("toDate", toDate);
  if (searchQuery) queryParams.set("search", searchQuery);
  queryParams.set("page", String(currentPage));
  queryParams.set("limit", String(pageSize));
  
  const queryString = queryParams.toString();
  const apiUrl = `/api/admin/nvr-issues?${queryString}`;

  const { data: response, isLoading, refetch } = useQuery<PaginatedResponse>({
    queryKey: ["/api/admin/nvr-issues", statusFilter, severityFilter, fromDate, toDate, searchQuery, currentPage, pageSize],
    queryFn: async () => {
      const res = await fetch(apiUrl);
      if (!res.ok) throw new Error("Failed to fetch issues");
      return res.json();
    },
  });

  const issues = response?.data || [];
  const totalPages = response?.totalPages || 1;
  const totalCount = response?.total || 0;
  const statusCounts = response?.statusCounts || { open: 0, resolved: 0, unmatched: 0 };

  const { data: nvrs = [] } = useQuery<(Nvr & { customerName: string; providerName: string })[]>({
    queryKey: ["/api/admin/nvrs"],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/admin/nvr-issues/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/nvr-issues"] });
      setShowDetailDialog(false);
      setResolutionNotes("");
      toast({ description: "Issue updated successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to update issue" });
    },
  });

  const checkEmailMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/check-email", {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/nvr-issues"] });
      toast({ description: "Email inbox checked successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to check email inbox" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/nvr-issues/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/nvr-issues"] });
      setShowDetailDialog(false);
      toast({ description: "Issue deleted successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to delete issue" });
    },
  });

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this issue?")) {
      deleteMutation.mutate(id);
    }
  };

  const openIssue = (issue: IssueWithDetails) => {
    setSelectedIssue(issue);
    setResolutionNotes(issue.resolutionNotes || "");
    setShowDetailDialog(true);
  };

  const handleResolve = () => {
    if (!selectedIssue) return;
    updateMutation.mutate({
      id: selectedIssue.id,
      data: { status: "resolved", resolutionNotes },
    });
  };

  const handleLinkToNvr = (nvrId: number) => {
    if (!selectedIssue) return;
    updateMutation.mutate({
      id: selectedIssue.id,
      data: { nvrId },
    });
  };

  const handleChangeSeverity = (severity: string) => {
    if (!selectedIssue) return;
    updateMutation.mutate({
      id: selectedIssue.id,
      data: { severity },
    });
  };

  const handleStatusFilterClick = (status: string) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setStatusFilter("all");
    setSeverityFilter("all");
    setFromDate("");
    setToDate("");
    setSearchQuery("");
    setCurrentPage(1);
  };

  const hasActiveFilters = statusFilter !== "all" || severityFilter !== "all" || fromDate || toDate || searchQuery;

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 md:h-6 md:w-6 text-orange-500" />
              NVR Issue Tracking
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">Monitor and resolve NVR issues</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              variant="default" 
              size="sm" 
              onClick={() => checkEmailMutation.mutate()} 
              disabled={checkEmailMutation.isPending}
              data-testid="button-check-inbox"
              className="flex-1 sm:flex-none"
            >
              {checkEmailMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Check Inbox
            </Button>
            <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh" className="flex-1 sm:flex-none">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className={statusFilter === "all" ? "ring-2 ring-primary" : "cursor-pointer hover-elevate"} onClick={() => handleStatusFilterClick("all")}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{statusCounts.open + statusCounts.resolved + statusCounts.unmatched}</div>
              <div className="text-sm text-muted-foreground">Total Issues</div>
            </CardContent>
          </Card>
          <Card className={statusFilter === "open" ? "ring-2 ring-primary" : "cursor-pointer hover-elevate"} onClick={() => handleStatusFilterClick("open")}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-red-500">{statusCounts.open}</div>
              <div className="text-sm text-muted-foreground">Open</div>
            </CardContent>
          </Card>
          <Card className={statusFilter === "resolved" ? "ring-2 ring-primary" : "cursor-pointer hover-elevate"} onClick={() => handleStatusFilterClick("resolved")}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-green-500">{statusCounts.resolved}</div>
              <div className="text-sm text-muted-foreground">Resolved</div>
            </CardContent>
          </Card>
          <Card className={statusFilter === "unmatched" ? "ring-2 ring-primary" : "cursor-pointer hover-elevate"} onClick={() => handleStatusFilterClick("unmatched")}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-orange-500">{statusCounts.unmatched}</div>
              <div className="text-sm text-muted-foreground">Unmatched</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CardTitle className="flex items-center gap-2">
                Issues List
                {totalCount > 0 && <Badge variant="secondary">{totalCount} total</Badge>}
              </CardTitle>
              <div className="flex gap-2 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search issues..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-9"
                    data-testid="input-search"
                  />
                </div>
                <Collapsible open={showFilters} onOpenChange={setShowFilters}>
                  <CollapsibleTrigger asChild>
                    <Button variant="outline" size="sm" data-testid="button-toggle-filters">
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                      {hasActiveFilters && <Badge variant="secondary" className="ml-2">Active</Badge>}
                      <ChevronDown className={`h-4 w-4 ml-2 transition-transform ${showFilters ? "rotate-180" : ""}`} />
                    </Button>
                  </CollapsibleTrigger>
                </Collapsible>
              </div>
            </div>
            <Collapsible open={showFilters} onOpenChange={setShowFilters}>
              <CollapsibleContent className="pt-4">
                <div className="flex gap-4 flex-wrap items-end">
                  <div className="w-40">
                    <Label className="text-sm">Severity</Label>
                    <Select value={severityFilter} onValueChange={(v) => { setSeverityFilter(v); setCurrentPage(1); }}>
                      <SelectTrigger data-testid="select-severity-filter">
                        <SelectValue placeholder="All severities" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Severities</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-40">
                    <Label className="text-sm flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      From Date
                    </Label>
                    <Input
                      type="date"
                      value={fromDate}
                      onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }}
                      data-testid="input-from-date"
                    />
                  </div>
                  <div className="w-40">
                    <Label className="text-sm flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      To Date
                    </Label>
                    <Input
                      type="date"
                      value={toDate}
                      onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }}
                      data-testid="input-to-date"
                    />
                  </div>
                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                      Clear Filters
                    </Button>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : issues.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No issues found</p>
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Severity</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>NVR</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Summary</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Provider</TableHead>
                        <TableHead>Reported</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {issues.map((issue) => {
                        const statusBadge = STATUS_BADGES[issue.status] || STATUS_BADGES.open;
                        const severityBadge = SEVERITY_BADGES[issue.severity] || SEVERITY_BADGES.medium;
                        return (
                          <TableRow key={issue.id} data-testid={`row-issue-${issue.id}`}>
                            <TableCell>
                              <Badge variant={severityBadge.variant}>{severityBadge.label}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                            </TableCell>
                            <TableCell className="font-mono text-sm">{issue.nvrSerial || issue.serialNumber || "-"}</TableCell>
                            <TableCell className="capitalize">{issue.incidentType.replace(/_/g, " ")}</TableCell>
                            <TableCell className="max-w-[200px] truncate" title={issue.summary}>{issue.summary}</TableCell>
                            <TableCell>{issue.customerName || "-"}</TableCell>
                            <TableCell>{issue.providerName || "-"}</TableCell>
                            <TableCell>{issue.reportedAt ? format(new Date(issue.reportedAt), "MMM d, HH:mm") : "-"}</TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button size="icon" variant="ghost" onClick={() => openIssue(issue)} data-testid={`button-view-issue-${issue.id}`}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button size="icon" variant="ghost" onClick={() => handleDelete(issue.id)} data-testid={`button-delete-issue-${issue.id}`}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                <div className="md:hidden space-y-3">
                  {issues.map((issue) => {
                    const statusBadge = STATUS_BADGES[issue.status] || STATUS_BADGES.open;
                    const severityBadge = SEVERITY_BADGES[issue.severity] || SEVERITY_BADGES.medium;
                    return (
                      <Card key={issue.id} className="hover-elevate" data-testid={`card-issue-${issue.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="flex flex-wrap gap-1">
                              <Badge variant={severityBadge.variant} className="text-xs">{severityBadge.label}</Badge>
                              <Badge variant={statusBadge.variant} className="text-xs">{statusBadge.label}</Badge>
                              <Badge variant="outline" className="text-xs capitalize">{issue.incidentType.replace(/_/g, " ")}</Badge>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button size="icon" variant="ghost" onClick={() => openIssue(issue)} data-testid={`button-view-issue-mobile-${issue.id}`}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button size="icon" variant="ghost" onClick={() => handleDelete(issue.id)} data-testid={`button-delete-issue-mobile-${issue.id}`}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                          <p className="font-medium text-sm mb-2 line-clamp-2">{issue.summary}</p>
                          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                            <div>
                              <span className="font-medium">NVR:</span> <span className="font-mono">{issue.nvrSerial || issue.serialNumber || "-"}</span>
                            </div>
                            <div>
                              <span className="font-medium">Reported:</span> {issue.reportedAt ? format(new Date(issue.reportedAt), "MMM d, HH:mm") : "-"}
                            </div>
                            <div>
                              <span className="font-medium">Customer:</span> {issue.customerName || "-"}
                            </div>
                            <div>
                              <span className="font-medium">Provider:</span> {issue.providerName || "-"}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      Page {currentPage} of {totalPages} ({totalCount} total)
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage <= 1}
                        data-testid="button-prev-page"
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage >= totalPages}
                        data-testid="button-next-page"
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Issue Details</DialogTitle>
            </DialogHeader>
            {selectedIssue && (
              <div className="space-y-4">
                <div className="flex gap-2 flex-wrap">
                  <Badge variant={SEVERITY_BADGES[selectedIssue.severity]?.variant || "secondary"}>
                    {selectedIssue.severity.toUpperCase()}
                  </Badge>
                  <Badge variant={STATUS_BADGES[selectedIssue.status]?.variant || "default"}>
                    {selectedIssue.status.toUpperCase()}
                  </Badge>
                  <Badge variant="outline">{selectedIssue.incidentType.replace(/_/g, " ")}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground">NVR Serial</Label>
                    <p className="font-mono">{selectedIssue.nvrSerial || selectedIssue.serialNumber || "Unknown"}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Reported At</Label>
                    <p>{selectedIssue.reportedAt ? format(new Date(selectedIssue.reportedAt), "PPpp") : "-"}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Customer</Label>
                    <p>{selectedIssue.customerName || "Not linked"}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Provider</Label>
                    <p>{selectedIssue.providerName || "Not linked"}</p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm text-muted-foreground">Summary</Label>
                  <p className="mt-1">{selectedIssue.summary}</p>
                </div>

                {selectedIssue.description && (
                  <div>
                    <Label className="text-sm text-muted-foreground">Description</Label>
                    <p className="mt-1 text-sm whitespace-pre-wrap bg-muted p-3 rounded-md max-h-32 overflow-y-auto">
                      {selectedIssue.description}
                    </p>
                  </div>
                )}

                {selectedIssue.status === "unmatched" && (
                  <div className="border border-orange-200 bg-orange-50 dark:bg-orange-950/20 rounded-md p-4">
                    <Label className="text-sm font-medium">Link to NVR</Label>
                    <p className="text-sm text-muted-foreground mb-2">This issue could not be automatically matched to an NVR. Select one manually:</p>
                    <Select onValueChange={(v) => handleLinkToNvr(Number(v))}>
                      <SelectTrigger data-testid="select-link-nvr">
                        <SelectValue placeholder="Select NVR..." />
                      </SelectTrigger>
                      <SelectContent>
                        {nvrs.map((nvr) => (
                          <SelectItem key={nvr.id} value={String(nvr.id)}>
                            {nvr.serialNumber} - {nvr.customerName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label className="text-sm">Change Severity</Label>
                  <Select value={selectedIssue.severity} onValueChange={handleChangeSeverity}>
                    <SelectTrigger data-testid="select-change-severity">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedIssue.status !== "resolved" && (
                  <div>
                    <Label className="text-sm">Resolution Notes</Label>
                    <Textarea
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      placeholder="Add notes about how this issue was resolved..."
                      className="mt-1"
                      data-testid="textarea-resolution-notes"
                    />
                  </div>
                )}

                {selectedIssue.resolvedAt && (
                  <div>
                    <Label className="text-sm text-muted-foreground">Resolved At</Label>
                    <p>{format(new Date(selectedIssue.resolvedAt), "PPpp")}</p>
                    {selectedIssue.resolutionNotes && (
                      <p className="mt-1 text-sm bg-green-50 dark:bg-green-950/20 p-2 rounded">{selectedIssue.resolutionNotes}</p>
                    )}
                  </div>
                )}
              </div>
            )}
            <DialogFooter className="flex-col sm:flex-row gap-2">
              {selectedIssue?.status !== "resolved" && (
                <Button onClick={handleResolve} disabled={updateMutation.isPending} data-testid="button-resolve">
                  {updateMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                  Mark Resolved
                </Button>
              )}
              <Button variant="outline" onClick={() => setShowDetailDialog(false)} data-testid="button-close-dialog">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
