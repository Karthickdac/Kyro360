import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  Users, 
  Loader2, 
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  FileText,
  Building
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import type { Labourer } from "@shared/schema";

type LabourerWithProvider = Labourer & { providerName: string };

export default function AdminLabourApprovals() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("pending");
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [selectedLabourer, setSelectedLabourer] = useState<LabourerWithProvider | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const { data: labourers = [], isLoading, refetch } = useQuery<LabourerWithProvider[]>({
    queryKey: ["/api/admin/labourers", activeTab],
    queryFn: async () => {
      const response = await fetch(`/api/admin/labourers?status=${activeTab}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch");
      return response.json();
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ id, status, adminNotes }: { id: number; status: "approved" | "rejected"; adminNotes?: string }) => {
      return await apiRequest("PATCH", `/api/admin/labourers/${id}/verify`, { status, adminNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/labourers"] });
      setShowDetailDialog(false);
      setShowRejectDialog(false);
      setSelectedLabourer(null);
      setRejectReason("");
      toast({ description: "Worker verification updated successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", description: error.message || "Failed to update verification" });
    },
  });

  const handleApprove = (labourer: LabourerWithProvider) => {
    verifyMutation.mutate({ id: labourer.id, status: "approved" });
  };

  const handleReject = () => {
    if (!selectedLabourer) return;
    if (!rejectReason.trim()) {
      toast({ variant: "destructive", description: "Please provide a reason for rejection" });
      return;
    }
    verifyMutation.mutate({ id: selectedLabourer.id, status: "rejected", adminNotes: rejectReason });
  };

  const openRejectDialog = (labourer: LabourerWithProvider) => {
    setSelectedLabourer(labourer);
    setShowRejectDialog(true);
  };

  const openDetailDialog = (labourer: LabourerWithProvider) => {
    setSelectedLabourer(labourer);
    setShowDetailDialog(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="gap-1"><Clock className="w-3 h-3" />Pending</Badge>;
      case "approved":
        return <Badge className="gap-1 bg-green-600"><CheckCircle className="w-3 h-3" />Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive" className="gap-1"><XCircle className="w-3 h-3" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const pendingLabourers = labourers.filter(l => l.status === "pending");

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5 md:w-6 md:h-6" />
              Worker Approvals
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">
              Review partner worker registrations
            </p>
          </div>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => refetch()}
            data-testid="button-refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
              <Clock className="w-4 h-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600" data-testid="text-pending-count">
                {pendingLabourers.length}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="pending" data-testid="tab-pending">
                  Pending
                </TabsTrigger>
                <TabsTrigger value="approved" data-testid="tab-approved">
                  Approved
                </TabsTrigger>
                <TabsTrigger value="rejected" data-testid="tab-rejected">
                  Rejected
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : labourers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No {activeTab} workers found.
              </div>
            ) : (
              <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Worker Name</TableHead>
                    <TableHead>Partner</TableHead>
                    <TableHead>Aadhaar</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {labourers.map((labourer) => (
                    <TableRow key={labourer.id} data-testid={`row-labourer-${labourer.id}`}>
                      <TableCell className="font-medium">{labourer.fullName}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Building className="w-3 h-3 text-muted-foreground" />
                          {labourer.providerName}
                        </div>
                      </TableCell>
                      <TableCell>
                        {labourer.aadhaarNumber ? (
                          <span className="font-mono text-sm">
                            XXXX XXXX {labourer.aadhaarNumber.slice(-4)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Not provided</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {labourer.submittedAt ? format(new Date(labourer.submittedAt), "dd MMM yyyy") : "-"}
                      </TableCell>
                      <TableCell>{getStatusBadge(labourer.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDetailDialog(labourer)}
                            title="View Details"
                            data-testid={`button-view-${labourer.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {labourer.status === "pending" && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleApprove(labourer)}
                                title="Approve"
                                disabled={verifyMutation.isPending}
                                data-testid={`button-approve-${labourer.id}`}
                              >
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openRejectDialog(labourer)}
                                title="Reject"
                                disabled={verifyMutation.isPending}
                                data-testid={`button-reject-${labourer.id}`}
                              >
                                <XCircle className="w-4 h-4 text-destructive" />
                              </Button>
                            </>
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
      </div>

      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Worker Details</DialogTitle>
          </DialogHeader>
          {selectedLabourer && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Full Name</Label>
                  <p className="font-medium">{selectedLabourer.fullName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Partner</Label>
                  <p className="font-medium">{selectedLabourer.providerName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Aadhaar Number</Label>
                  <p className="font-medium font-mono">
                    {selectedLabourer.aadhaarNumber || "Not provided"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedLabourer.status)}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Submitted</Label>
                  <p className="font-medium">
                    {selectedLabourer.submittedAt 
                      ? format(new Date(selectedLabourer.submittedAt), "dd MMM yyyy, hh:mm a")
                      : "-"
                    }
                  </p>
                </div>
                {selectedLabourer.reviewedAt && (
                  <div>
                    <Label className="text-muted-foreground">Reviewed</Label>
                    <p className="font-medium">
                      {format(new Date(selectedLabourer.reviewedAt), "dd MMM yyyy, hh:mm a")}
                    </p>
                  </div>
                )}
              </div>

              {selectedLabourer.adminNotes && (
                <div>
                  <Label className="text-muted-foreground">Admin Notes</Label>
                  <p className="mt-1 p-2 bg-muted rounded">{selectedLabourer.adminNotes}</p>
                </div>
              )}

              {selectedLabourer.aadhaarFileUrl && (
                <div>
                  <Label className="text-muted-foreground">Aadhaar Card</Label>
                  <Button
                    variant="outline"
                    className="w-full mt-2"
                    onClick={() => window.open(`/api/uploads/aadhaar/${selectedLabourer.id}`, "_blank")}
                    data-testid="button-view-aadhaar"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    View Aadhaar Card
                  </Button>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {selectedLabourer?.status === "pending" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => openRejectDialog(selectedLabourer)}
                  data-testid="button-dialog-reject"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
                <Button
                  onClick={() => handleApprove(selectedLabourer)}
                  disabled={verifyMutation.isPending}
                  data-testid="button-dialog-approve"
                >
                  {verifyMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Worker Registration</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Please provide a reason for rejecting {selectedLabourer?.fullName}'s registration.
            </p>
            <div className="space-y-2">
              <Label htmlFor="rejectReason">Rejection Reason *</Label>
              <Textarea
                id="rejectReason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter the reason for rejection..."
                rows={3}
                data-testid="input-reject-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowRejectDialog(false); setRejectReason(""); }}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject}
              disabled={verifyMutation.isPending}
              data-testid="button-confirm-reject"
            >
              {verifyMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
