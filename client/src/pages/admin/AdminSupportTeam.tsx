import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Loader2, Plus, Edit2, Trash2, UserPlus, Users, CheckCircle, XCircle, Clock } from "lucide-react";

interface SupportTeamMember {
  id: number;
  userId: string;
  displayName: string;
  specializations: string[] | null;
  status: string;
  isAvailable: boolean | null;
  maxConcurrentTickets: number | null;
  currentTicketCount: number | null;
  totalTicketsHandled: number | null;
  averageRating: string | null;
  notes: string | null;
  username?: string;
  email?: string;
  createdAt: string;
}

interface AdminUser {
  id: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
}

const SPECIALIZATION_OPTIONS = [
  "installation",
  "configuration",
  "cloud_setup",
  "password_reset",
  "network",
  "recording",
  "mobile_setup",
  "general",
];

const statusColors: Record<string, string> = {
  active: "bg-green-500",
  inactive: "bg-gray-500",
  on_leave: "bg-yellow-500",
};

export default function AdminSupportTeam() {
  const { toast } = useToast();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<SupportTeamMember | null>(null);
  const [formData, setFormData] = useState({
    userId: "",
    displayName: "",
    specializations: [] as string[],
    maxConcurrentTickets: 5,
    notes: "",
  });

  const { data: members = [], isLoading } = useQuery<SupportTeamMember[]>({
    queryKey: ["/api/admin/support/team"],
  });

  const { data: availableAdmins = [] } = useQuery<AdminUser[]>({
    queryKey: ["/api/admin/support/team/available-admins"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/admin/support/team", data);
    },
    onSuccess: () => {
      toast({ title: "Team member added successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/team"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/team/available-admins"] });
      setAddDialogOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to add team member", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<SupportTeamMember> }) => {
      return apiRequest("PATCH", `/api/admin/support/team/${id}`, data);
    },
    onSuccess: () => {
      toast({ title: "Team member updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/team"] });
      setEditDialogOpen(false);
      setSelectedMember(null);
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to update team member", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/support/team/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "Team member removed" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/team"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/team/available-admins"] });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to remove team member", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      userId: "",
      displayName: "",
      specializations: [],
      maxConcurrentTickets: 5,
      notes: "",
    });
  };

  const handleAddMember = () => {
    if (!formData.userId || !formData.displayName) {
      toast({ title: "Error", description: "Please select a user and enter a display name", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleEditMember = () => {
    if (!selectedMember) return;
    updateMutation.mutate({
      id: selectedMember.id,
      data: {
        displayName: selectedMember.displayName,
        specializations: selectedMember.specializations,
        status: selectedMember.status,
        isAvailable: selectedMember.isAvailable,
        maxConcurrentTickets: selectedMember.maxConcurrentTickets,
        notes: selectedMember.notes,
      },
    });
  };

  const handleToggleAvailability = (member: SupportTeamMember) => {
    updateMutation.mutate({
      id: member.id,
      data: { isAvailable: !member.isAvailable },
    });
  };

  const handleSpecializationToggle = (spec: string, isEdit: boolean) => {
    if (isEdit && selectedMember) {
      const currentSpecs = selectedMember.specializations || [];
      const newSpecs = currentSpecs.includes(spec)
        ? currentSpecs.filter(s => s !== spec)
        : [...currentSpecs, spec];
      setSelectedMember({ ...selectedMember, specializations: newSpecs });
    } else {
      const currentSpecs = formData.specializations;
      const newSpecs = currentSpecs.includes(spec)
        ? currentSpecs.filter(s => s !== spec)
        : [...currentSpecs, spec];
      setFormData({ ...formData, specializations: newSpecs });
    }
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
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold" data-testid="text-page-title">Support Team</h1>
            <p className="text-muted-foreground text-sm md:text-base">Manage support team members</p>
          </div>
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-member" className="w-full sm:w-auto">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Support Team Member</DialogTitle>
                <DialogDescription>
                  Add an admin user to the support team to handle technical support tickets.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Select Admin User</Label>
                  <Select
                    value={formData.userId}
                    onValueChange={(value) => {
                      const user = availableAdmins.find(a => a.id === value);
                      setFormData({
                        ...formData,
                        userId: value,
                        displayName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || '' : '',
                      });
                    }}
                  >
                    <SelectTrigger data-testid="select-admin-user">
                      <SelectValue placeholder="Select an admin user" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableAdmins.length === 0 ? (
                        <div className="p-2 text-sm text-muted-foreground">No available admin users</div>
                      ) : (
                        availableAdmins.map((admin) => (
                          <SelectItem key={admin.id} value={admin.id}>
                            {admin.firstName || admin.lastName
                              ? `${admin.firstName || ''} ${admin.lastName || ''}`.trim()
                              : admin.username || admin.id}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Display Name</Label>
                  <Input
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    placeholder="Enter display name"
                    data-testid="input-display-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Specializations</Label>
                  <div className="flex flex-wrap gap-2">
                    {SPECIALIZATION_OPTIONS.map((spec) => (
                      <Badge
                        key={spec}
                        variant={formData.specializations.includes(spec) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => handleSpecializationToggle(spec, false)}
                        data-testid={`badge-spec-${spec}`}
                      >
                        {spec.replace("_", " ")}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Max Concurrent Tickets</Label>
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={formData.maxConcurrentTickets}
                    onChange={(e) => setFormData({ ...formData, maxConcurrentTickets: parseInt(e.target.value) || 5 })}
                    data-testid="input-max-tickets"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Optional notes about this team member"
                    data-testid="input-notes"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddMember} disabled={createMutation.isPending} data-testid="button-save-member">
                  {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Add Member
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card data-testid="card-total-members">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{members.length}</div>
            </CardContent>
          </Card>
          <Card data-testid="card-active-members">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{members.filter(m => m.status === 'active').length}</div>
            </CardContent>
          </Card>
          <Card data-testid="card-available-members">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available</CardTitle>
              <Clock className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">{members.filter(m => m.status === 'active' && m.isAvailable).length}</div>
            </CardContent>
          </Card>
          <Card data-testid="card-total-handled">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tickets Handled</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg md:text-2xl font-bold">
                {members.reduce((sum, m) => sum + (m.totalTicketsHandled || 0), 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>Manage support team members and their availability</CardDescription>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No team members added yet. Add admin users to handle support tickets.
              </div>
            ) : (
              <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Specializations</TableHead>
                    <TableHead>Tickets</TableHead>
                    <TableHead>Available</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((member) => (
                    <TableRow key={member.id} data-testid={`row-member-${member.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{member.displayName}</p>
                          <p className="text-sm text-muted-foreground">{member.username || member.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[member.status]}>
                          {member.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {member.specializations && member.specializations.length > 0 ? (
                            member.specializations.slice(0, 3).map((spec) => (
                              <Badge key={spec} variant="outline" className="text-xs">
                                {spec.replace("_", " ")}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">General</span>
                          )}
                          {member.specializations && member.specializations.length > 3 && (
                            <Badge variant="outline" className="text-xs">+{member.specializations.length - 3}</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <span className="font-medium">{member.currentTicketCount || 0}</span>
                          <span className="text-muted-foreground"> / {member.maxConcurrentTickets || 5} current</span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {member.totalTicketsHandled || 0} total
                        </div>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={member.isAvailable || false}
                          onCheckedChange={() => handleToggleAvailability(member)}
                          disabled={member.status !== 'active'}
                          data-testid={`switch-available-${member.id}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              setSelectedMember(member);
                              setEditDialogOpen(true);
                            }}
                            data-testid={`button-edit-${member.id}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              if (confirm("Are you sure you want to remove this team member?")) {
                                deleteMutation.mutate(member.id);
                              }
                            }}
                            disabled={(member.currentTicketCount || 0) > 0}
                            data-testid={`button-delete-${member.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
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

        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Team Member</DialogTitle>
              <DialogDescription>
                Update team member settings and availability.
              </DialogDescription>
            </DialogHeader>
            {selectedMember && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Display Name</Label>
                  <Input
                    value={selectedMember.displayName}
                    onChange={(e) => setSelectedMember({ ...selectedMember, displayName: e.target.value })}
                    data-testid="input-edit-display-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={selectedMember.status}
                    onValueChange={(value) => setSelectedMember({ ...selectedMember, status: value })}
                  >
                    <SelectTrigger data-testid="select-edit-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="on_leave">On Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Specializations</Label>
                  <div className="flex flex-wrap gap-2">
                    {SPECIALIZATION_OPTIONS.map((spec) => (
                      <Badge
                        key={spec}
                        variant={(selectedMember.specializations || []).includes(spec) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => handleSpecializationToggle(spec, true)}
                        data-testid={`badge-edit-spec-${spec}`}
                      >
                        {spec.replace("_", " ")}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Max Concurrent Tickets</Label>
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={selectedMember.maxConcurrentTickets || 5}
                    onChange={(e) => setSelectedMember({ ...selectedMember, maxConcurrentTickets: parseInt(e.target.value) || 5 })}
                    data-testid="input-edit-max-tickets"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    value={selectedMember.notes || ""}
                    onChange={(e) => setSelectedMember({ ...selectedMember, notes: e.target.value })}
                    data-testid="input-edit-notes"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleEditMember} disabled={updateMutation.isPending} data-testid="button-update-member">
                {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
