import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { AppShell } from "@/components/AppShell";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Star, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Provider, User } from "@shared/schema";

type ProviderWithUser = Provider & { user?: User };

export default function AdminProviders() {
  const { toast } = useToast();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProviderWithUser | null>(null);
  const [deleteReason, setDeleteReason] = useState("");

  const { data: providers, isLoading } = useQuery<ProviderWithUser[]>({
    queryKey: ["/api/providers"],
  });

  const deletePartnerMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      await apiRequest("DELETE", `/api/admin/partners/${id}`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/providers"] });
      toast({ title: "Partner deleted successfully" });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      setDeleteReason("");
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Failed to delete partner", description: error?.message || "Please try again" });
    },
  });

  const openDeleteDialog = (provider: ProviderWithUser) => {
    setDeleteTarget(provider);
    setDeleteReason("");
    setDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget || !deleteReason.trim()) return;
    deletePartnerMutation.mutate({ id: deleteTarget.id, reason: deleteReason.trim() });
  };

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Service Providers</h1>
          <p className="text-muted-foreground">Manage registered providers</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {providers?.map((provider) => (
            <Card key={provider.id} data-testid={`card-provider-${provider.id}`}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">
                      {provider.user?.firstName} {provider.user?.lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{provider.user?.phoneNumber}</p>
                    {provider.shopName && (
                      <p className="text-sm text-muted-foreground">{provider.shopName}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{provider.rating || "New"}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant={provider.isAvailable ? "default" : "secondary"}>
                      {provider.isAvailable ? "Available" : "Busy"}
                    </Badge>
                    <Badge variant={provider.subscriptionActive ? "default" : "outline"}>
                      {provider.subscriptionActive ? "Subscribed" : "Free"}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openDeleteDialog(provider)}
                    data-testid={`button-delete-provider-${provider.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {providers?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No providers registered yet.
            </div>
          )}
        </div>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Partner</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-semibold">{deleteTarget?.shopName || deleteTarget?.user?.firstName || `Partner #${deleteTarget?.id}`}</span>? This action cannot be undone. All associated leads and data will be removed.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="delete-reason">Reason for deletion *</Label>
            <Textarea
              id="delete-reason"
              placeholder="Enter the reason for deleting this partner..."
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              data-testid="input-delete-partner-reason"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              data-testid="button-cancel-delete-partner"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={!deleteReason.trim() || deletePartnerMutation.isPending}
              data-testid="button-confirm-delete-partner"
            >
              {deletePartnerMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete Partner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
