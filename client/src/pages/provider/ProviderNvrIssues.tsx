import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  AlertTriangle, 
  Search, 
  Loader2, 
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Eye,
  Trash2,
  Lock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AppShell } from "@/components/AppShell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { NvrIssue } from "@shared/schema";

type IssueWithDetails = NvrIssue & { 
  nvrSerial?: string;
  customerName?: string; 
};

const STATUS_BADGES: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  open: { label: "Open", variant: "destructive" },
  resolved: { label: "Resolved", variant: "default" },
};

const SEVERITY_BADGES: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  high: { label: "High", variant: "destructive" },
  medium: { label: "Medium", variant: "secondary" },
  low: { label: "Low", variant: "outline" },
};

export default function ProviderNvrIssues() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<IssueWithDetails | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");

  const { data: issues = [], isLoading, refetch } = useQuery<IssueWithDetails[]>({
    queryKey: ["/api/provider/nvr-issues"],
  });

  const { data: subscriptionStatus } = useQuery<{ hasActiveSubscription: boolean }>({
    queryKey: ["/api/provider/subscription/status"],
  });

  const subscriptionRequired = !subscriptionStatus?.hasActiveSubscription;

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/provider/nvr-issues/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/nvr-issues"] });
      setShowDetailDialog(false);
      setResolutionNotes("");
      toast({ description: "Issue updated successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", description: "Failed to update issue" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/provider/nvr-issues/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/nvr-issues"] });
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

  const filteredIssues = issues.filter((issue) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      issue.nvrSerial?.toLowerCase().includes(query) ||
      issue.summary.toLowerCase().includes(query) ||
      issue.customerName?.toLowerCase().includes(query) ||
      issue.incidentType.toLowerCase().includes(query)
    );
  });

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

  const openCount = issues.filter(i => i.status === "open").length;

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 md:h-6 md:w-6 text-orange-500" />
              NVR Issues
            </h1>
            <p className="text-muted-foreground">Track and resolve issues for your installed NVRs</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {subscriptionRequired && (
          <Alert className="bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-900" data-testid="alert-subscription-required">
            <Lock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            <AlertTitle className="text-yellow-800 dark:text-yellow-400">Subscription Required</AlertTitle>
            <AlertDescription className="text-yellow-700 dark:text-yellow-500">
              You need an active subscription to manage NVR issues. Contact admin to activate your subscription.
            </AlertDescription>
          </Alert>
        )}

        {openCount > 0 && !subscriptionRequired && (
          <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="font-medium">You have {openCount} open issue{openCount > 1 ? "s" : ""}</p>
                  <p className="text-sm text-muted-foreground">Please review and resolve them promptly</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CardTitle>Issues</CardTitle>
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search issues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredIssues.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50 text-green-500" />
                <p>No issues found</p>
              </div>
            ) : (
              <>
                {/* Mobile card view */}
                <div className="md:hidden space-y-3">
                  {filteredIssues.map((issue) => {
                    const statusBadge = STATUS_BADGES[issue.status] || STATUS_BADGES.open;
                    const severityBadge = SEVERITY_BADGES[issue.severity] || SEVERITY_BADGES.medium;
                    return (
                      <div key={issue.id} data-testid={`card-issue-${issue.id}`} className="border rounded-md p-4 space-y-3 hover-elevate cursor-pointer" onClick={() => openIssue(issue)}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex gap-2 flex-wrap">
                            <Badge variant={severityBadge.variant}>{severityBadge.label}</Badge>
                            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                          </div>
                          <div className="flex gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                            <Button size="icon" variant="ghost" onClick={() => openIssue(issue)} disabled={subscriptionRequired} data-testid={`button-view-issue-${issue.id}`}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleDelete(issue.id)} disabled={subscriptionRequired} data-testid={`button-delete-issue-${issue.id}`}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm font-medium line-clamp-2">{issue.summary}</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                            <span className="font-mono">{issue.nvrSerial || issue.serialNumber || "-"}</span>
                            <span className="capitalize">{issue.incidentType.replace(/_/g, " ")}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>{issue.customerName || "-"}</span>
                            <span>{issue.reportedAt ? format(new Date(issue.reportedAt), "MMM d, HH:mm") : "-"}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop table view */}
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
                        <TableHead>Reported</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredIssues.map((issue) => {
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
                            <TableCell>{issue.reportedAt ? format(new Date(issue.reportedAt), "MMM d, HH:mm") : "-"}</TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button size="icon" variant="ghost" onClick={() => openIssue(issue)} disabled={subscriptionRequired} data-testid={`button-view-issue-${issue.id}`}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button size="icon" variant="ghost" onClick={() => handleDelete(issue.id)} disabled={subscriptionRequired} data-testid={`button-delete-issue-${issue.id}`}>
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
              </>
            )}
          </CardContent>
        </Card>

        <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
          <DialogContent className="max-w-2xl">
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
                    <p>{selectedIssue.customerName || "Unknown"}</p>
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
            <DialogFooter className="gap-2">
              <Button variant="destructive" onClick={() => selectedIssue && handleDelete(selectedIssue.id)} disabled={deleteMutation.isPending} data-testid="button-delete-issue">
                {deleteMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                Delete
              </Button>
              <Button variant="outline" onClick={() => setShowDetailDialog(false)}>Close</Button>
              {selectedIssue?.status !== "resolved" && (
                <Button onClick={handleResolve} disabled={updateMutation.isPending} data-testid="button-resolve-issue">
                  {updateMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                  Mark Resolved
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
