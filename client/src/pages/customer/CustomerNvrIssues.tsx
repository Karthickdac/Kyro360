import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  AlertTriangle, 
  Search, 
  Loader2, 
  RefreshCw,
  CheckCircle,
  Eye,
  Trash2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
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
import { AppShell } from "@/components/AppShell";
import type { NvrIssue } from "@shared/schema";

type IssueWithDetails = NvrIssue & { 
  nvrSerial?: string;
  providerName?: string; 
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

export default function CustomerNvrIssues() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<IssueWithDetails | null>(null);

  const { data: issues = [], isLoading, refetch } = useQuery<IssueWithDetails[]>({
    queryKey: ["/api/customer/nvr-issues"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/customer/nvr-issues/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customer/nvr-issues"] });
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
      issue.providerName?.toLowerCase().includes(query) ||
      issue.incidentType.toLowerCase().includes(query)
    );
  });

  const openIssue = (issue: IssueWithDetails) => {
    setSelectedIssue(issue);
    setShowDetailDialog(true);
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
            <p className="text-muted-foreground">View issues detected for your NVR devices</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {openCount > 0 && (
          <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="font-medium">You have {openCount} open issue{openCount > 1 ? "s" : ""}</p>
                  <p className="text-sm text-muted-foreground">Your service provider has been notified</p>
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
                <p>No issues found - your NVRs are running smoothly!</p>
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
                            <Button size="icon" variant="ghost" onClick={() => openIssue(issue)} data-testid={`button-view-issue-${issue.id}`}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleDelete(issue.id)} data-testid={`button-delete-issue-${issue.id}`}>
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
                            <span>{issue.providerName || "-"}</span>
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
                        <TableHead>Provider</TableHead>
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
                    <Label className="text-sm text-muted-foreground">Service Provider</Label>
                    <p>{selectedIssue.providerName || "Unknown"}</p>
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

                {selectedIssue.resolvedAt && (
                  <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-md">
                    <Label className="text-sm font-medium text-green-700 dark:text-green-300">Resolved</Label>
                    <p className="text-sm mt-1">{format(new Date(selectedIssue.resolvedAt), "PPpp")}</p>
                    {selectedIssue.resolutionNotes && (
                      <p className="mt-2 text-sm">{selectedIssue.resolutionNotes}</p>
                    )}
                  </div>
                )}

                {selectedIssue.status === "open" && (
                  <div className="bg-orange-50 dark:bg-orange-950/20 p-4 rounded-md">
                    <p className="text-sm text-orange-700 dark:text-orange-300">
                      Your service provider has been notified about this issue and will work on resolving it.
                    </p>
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
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
