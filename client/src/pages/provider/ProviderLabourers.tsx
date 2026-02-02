import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  Users, 
  Plus, 
  Loader2, 
  RefreshCw,
  Trash2,
  Upload,
  FileCheck,
  Clock,
  CheckCircle,
  XCircle,
  Eye
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AppShell } from "@/components/AppShell";
import type { Labourer } from "@shared/schema";

export default function ProviderLabourers() {
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedLabourer, setSelectedLabourer] = useState<Labourer | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    aadhaarNumber: "",
  });
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ fileUrl: string; fileName: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: labourers = [], isLoading, refetch } = useQuery<Labourer[]>({
    queryKey: ["/api/providers/me/labourers"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: { fullName: string; aadhaarNumber?: string; aadhaarFileUrl?: string; aadhaarFileName?: string }) => {
      return await apiRequest("POST", "/api/providers/me/labourers", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/providers/me/labourers"] });
      setShowAddDialog(false);
      resetForm();
      toast({ description: "Worker added successfully and sent for verification" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", description: error.message || "Failed to add worker" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/providers/me/labourers/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/providers/me/labourers"] });
      setShowDeleteDialog(false);
      setSelectedLabourer(null);
      toast({ description: "Worker removed successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", description: error.message || "Failed to remove worker" });
    },
  });

  const resetForm = () => {
    setFormData({ fullName: "", aadhaarNumber: "" });
    setAadhaarFile(null);
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({ variant: "destructive", description: "File size must be less than 5MB" });
        return;
      }
      setAadhaarFile(file);
    }
  };

  const handleUpload = async () => {
    if (!aadhaarFile) return;
    
    setIsUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("aadhaar", aadhaarFile);
      
      const response = await fetch("/api/providers/me/labourers/upload-aadhaar", {
        method: "POST",
        body: formDataUpload,
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error("Upload failed");
      }
      
      const result = await response.json();
      setUploadedFile(result);
      toast({ description: "Aadhaar card uploaded successfully" });
    } catch (error) {
      toast({ variant: "destructive", description: "Failed to upload file" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.fullName.trim()) {
      toast({ variant: "destructive", description: "Please enter the worker's full name" });
      return;
    }
    
    if (!uploadedFile) {
      toast({ variant: "destructive", description: "Please upload the Aadhaar card" });
      return;
    }

    createMutation.mutate({
      fullName: formData.fullName.trim(),
      aadhaarNumber: formData.aadhaarNumber || undefined,
      aadhaarFileUrl: uploadedFile.fileUrl,
      aadhaarFileName: uploadedFile.fileName,
    });
  };

  const handleDelete = (labourer: Labourer) => {
    setSelectedLabourer(labourer);
    setShowDeleteDialog(true);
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

  const pendingCount = labourers.filter(l => l.status === "pending").length;
  const approvedCount = labourers.filter(l => l.status === "approved").length;

  return (
    <AppShell>
      <div className="space-y-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5 md:w-6 md:h-6" />
              Workers Insurance
            </h1>
            <p className="text-muted-foreground">
              Register your workers for insurance coverage
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => refetch()}
              data-testid="button-refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-worker">
              <Plus className="w-4 h-4 mr-2" />
              Add Worker
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Workers</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-count">{labourers.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
              <Clock className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600" data-testid="text-pending-count">{pendingCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="w-4 h-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="text-approved-count">{approvedCount}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Registered Workers</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : labourers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No workers registered yet. Click "Add Worker" to register your first worker.
              </div>
            ) : (
              <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Aadhaar</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {labourers.map((labourer) => (
                    <TableRow key={labourer.id} data-testid={`row-labourer-${labourer.id}`}>
                      <TableCell className="font-medium">{labourer.fullName}</TableCell>
                      <TableCell>
                        {labourer.aadhaarNumber ? (
                          <span className="font-mono text-sm">
                            XXXX XXXX {labourer.aadhaarNumber.slice(-4)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>{getStatusBadge(labourer.status)}</TableCell>
                      <TableCell>
                        {labourer.submittedAt ? format(new Date(labourer.submittedAt), "dd MMM yyyy") : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {labourer.aadhaarFileUrl && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => window.open(`/api/uploads/aadhaar/${labourer.id}`, "_blank")}
                              title="View Aadhaar"
                              data-testid={`button-view-aadhaar-${labourer.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                          {labourer.status === "pending" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(labourer)}
                              title="Delete"
                              data-testid={`button-delete-${labourer.id}`}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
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

        {labourers.some(l => l.status === "rejected" && l.adminNotes) && (
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">Rejected Workers</CardTitle>
            </CardHeader>
            <CardContent>
              {labourers.filter(l => l.status === "rejected").map((labourer) => (
                <div key={labourer.id} className="border-b last:border-0 py-3">
                  <p className="font-medium">{labourer.fullName}</p>
                  {labourer.adminNotes && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Reason: {labourer.adminNotes}
                    </p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Worker for Insurance</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name (as per Aadhaar) *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Enter worker's full name"
                data-testid="input-fullname"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="aadhaarNumber">Aadhaar Number (Optional)</Label>
              <Input
                id="aadhaarNumber"
                value={formData.aadhaarNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 12);
                  setFormData({ ...formData, aadhaarNumber: value });
                }}
                placeholder="12-digit Aadhaar number"
                maxLength={12}
                data-testid="input-aadhaar"
              />
            </div>
            <div className="space-y-2">
              <Label>Aadhaar Card Upload *</Label>
              <div className="border-2 border-dashed rounded-lg p-4 text-center">
                {uploadedFile ? (
                  <div className="flex items-center justify-center gap-2 text-green-600">
                    <FileCheck className="w-5 h-5" />
                    <span>{uploadedFile.fileName}</span>
                  </div>
                ) : (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      id="aadhaar-upload"
                      data-testid="input-file-aadhaar"
                    />
                    <label
                      htmlFor="aadhaar-upload"
                      className="cursor-pointer text-muted-foreground"
                    >
                      <Upload className="w-8 h-8 mx-auto mb-2" />
                      <p>Click to select Aadhaar card image or PDF</p>
                      <p className="text-xs">Max 5MB - JPG, PNG, WebP, or PDF</p>
                    </label>
                    {aadhaarFile && (
                      <div className="mt-2">
                        <p className="text-sm">{aadhaarFile.name}</p>
                        <Button 
                          size="sm" 
                          onClick={handleUpload} 
                          disabled={isUploading}
                          className="mt-2"
                          data-testid="button-upload"
                        >
                          {isUploading ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <Upload className="w-4 h-4 mr-2" />
                          )}
                          Upload
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={createMutation.isPending || !uploadedFile}
              data-testid="button-submit-worker"
            >
              {createMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Submit for Verification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Worker</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {selectedLabourer?.fullName}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedLabourer && deleteMutation.mutate(selectedLabourer.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
