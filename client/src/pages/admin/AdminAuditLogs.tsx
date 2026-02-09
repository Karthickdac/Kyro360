import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ScrollText, ChevronLeft, ChevronRight, Trash2, UserX, FileX } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface AuditLog {
  id: number;
  action: string;
  entityType: string;
  entityId: number;
  entityName: string | null;
  reason: string;
  performedBy: string;
  performerName: string;
  metadata: Record<string, any> | null;
  createdAt: string;
}

const PAGE_SIZE = 20;

const actionLabels: Record<string, string> = {
  delete: "Deleted",
};

const entityTypeLabels: Record<string, string> = {
  partner: "Partner",
  lead: "Lead",
};

function getActionBadgeVariant(action: string) {
  switch (action) {
    case "delete":
      return "destructive";
    default:
      return "secondary";
  }
}

function getEntityIcon(entityType: string) {
  switch (entityType) {
    case "partner":
      return <UserX className="w-4 h-4" />;
    case "lead":
      return <FileX className="w-4 h-4" />;
    default:
      return <Trash2 className="w-4 h-4" />;
  }
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminAuditLogs() {
  const [entityFilter, setEntityFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery<{ logs: AuditLog[]; total: number }>({
    queryKey: [
      "/api/admin/audit-logs",
      { entityType: entityFilter !== "all" ? entityFilter : undefined, action: actionFilter !== "all" ? actionFilter : undefined, limit: PAGE_SIZE, offset: page * PAGE_SIZE },
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (entityFilter !== "all") params.set("entityType", entityFilter);
      if (actionFilter !== "all") params.set("action", actionFilter);
      params.set("limit", String(PAGE_SIZE));
      params.set("offset", String(page * PAGE_SIZE));
      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch audit logs");
      return res.json();
    },
  });

  const logs = data?.logs || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ScrollText className="w-5 h-5" />
            <h1 className="text-xl font-semibold" data-testid="text-page-title">Audit Logs</h1>
          </div>
          <Badge variant="outline" data-testid="text-total-count">{total} records</Badge>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-base">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <div className="w-48">
                <Select value={entityFilter} onValueChange={(v) => { setEntityFilter(v); setPage(0); }}>
                  <SelectTrigger data-testid="select-entity-filter">
                    <SelectValue placeholder="Entity Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Entities</SelectItem>
                    <SelectItem value="partner">Partner</SelectItem>
                    <SelectItem value="lead">Lead</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-48">
                <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setPage(0); }}>
                  <SelectTrigger data-testid="select-action-filter">
                    <SelectValue placeholder="Action" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Actions</SelectItem>
                    <SelectItem value="delete">Delete</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground" data-testid="text-no-logs">
                No audit logs found
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[140px]">Date</TableHead>
                      <TableHead className="w-[100px]">Action</TableHead>
                      <TableHead className="w-[100px]">Type</TableHead>
                      <TableHead>Entity</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Performed By</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((log) => (
                      <TableRow key={log.id} data-testid={`row-audit-log-${log.id}`}>
                        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                          {formatDate(log.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getActionBadgeVariant(log.action) as any} data-testid={`badge-action-${log.id}`}>
                            {actionLabels[log.action] || log.action}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {getEntityIcon(log.entityType)}
                            <span className="text-sm">{entityTypeLabels[log.entityType] || log.entityType}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium" data-testid={`text-entity-${log.id}`}>
                          {log.entityName || `#${log.entityId}`}
                        </TableCell>
                        <TableCell className="max-w-[250px]" data-testid={`text-reason-${log.id}`}>
                          <span className="text-sm line-clamp-2">{log.reason}</span>
                        </TableCell>
                        <TableCell className="text-sm" data-testid={`text-performer-${log.id}`}>
                          {log.performerName}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[200px]">
                          {log.metadata && Object.keys(log.metadata).length > 0 && (
                            <div className="space-y-0.5">
                              {Object.entries(log.metadata).map(([key, value]) => (
                                value != null && (
                                  <div key={key} className="truncate">
                                    <span className="font-medium">{key}:</span> {String(value)}
                                  </div>
                                )
                              ))}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground" data-testid="text-page-info">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage(p => p - 1)}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => setPage(p => p + 1)}
                data-testid="button-next-page"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
