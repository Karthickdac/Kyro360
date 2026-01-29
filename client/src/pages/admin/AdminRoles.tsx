import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Shield, 
  Loader2, 
  Plus,
  Edit,
  Trash2,
  Users,
  Check,
  X,
  UserPlus,
  Search
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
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
import { AppShell } from "@/components/AppShell";
import type { AdminRole, User } from "@shared/schema";
import { ADMIN_PERMISSIONS } from "@shared/schema";

type AdminUserWithRole = User & { adminRole?: AdminRole };

const PERMISSION_GROUPS = {
  "Dashboard": ["dashboard:view"],
  "Customers": ["customers:view", "customers:manage"],
  "Partners": ["partners:view", "partners:manage"],
  "Products": ["products:view", "products:manage"],
  "Orders": ["orders:view", "orders:manage"],
  "Leads": ["leads:view", "leads:manage", "leads:assign"],
  "Billing": ["billing:view", "billing:manage"],
  "NVRs": ["nvrs:view", "nvrs:manage"],
  "NVR Issues": ["nvr_issues:view", "nvr_issues:manage"],
  "Workers": ["workers:view", "workers:manage"],
  "Plans": ["plans:view", "plans:manage"],
  "Remote Support": ["support:view", "support:manage"],
  "Settings": ["settings:view", "settings:manage"],
  "Roles": ["roles:view", "roles:manage"],
};

export default function AdminRoles() {
  const { toast } = useToast();
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const tabFromUrl = urlParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabFromUrl === 'users' ? 'users' : 'roles');
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRole | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserWithRole | null>(null);
  const [roleForm, setRoleForm] = useState({
    name: "",
    displayName: "",
    description: "",
    permissions: [] as string[],
  });
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [showAddAdminDialog, setShowAddAdminDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [selectedNewAdmin, setSelectedNewAdmin] = useState<User | null>(null);
  const [newAdminRoleId, setNewAdminRoleId] = useState<string>("");
  const [isSearching, setIsSearching] = useState(false);

  const { data: roles = [], isLoading: rolesLoading } = useQuery<AdminRole[]>({
    queryKey: ["/api/admin/roles"],
  });

  const { data: adminUsers = [], isLoading: usersLoading } = useQuery<AdminUserWithRole[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: myPermissions } = useQuery<{ role: AdminRole | null; permissions: string[]; isSuperAdmin: boolean }>({
    queryKey: ["/api/admin/me/permissions"],
  });

  const createRoleMutation = useMutation({
    mutationFn: async (data: typeof roleForm) => {
      return await apiRequest("POST", "/api/admin/roles", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/roles"] });
      setShowRoleDialog(false);
      resetRoleForm();
      toast({ description: "Role created successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", description: error.message || "Failed to create role" });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof roleForm> }) => {
      return await apiRequest("PATCH", `/api/admin/roles/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/roles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setShowRoleDialog(false);
      setEditingRole(null);
      resetRoleForm();
      toast({ description: "Role updated successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", description: error.message || "Failed to update role" });
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/admin/roles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/roles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ description: "Role deleted successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", description: error.message || "Failed to delete role" });
    },
  });

  const assignRoleMutation = useMutation({
    mutationFn: async ({ userId, adminRoleId }: { userId: string; adminRoleId: number }) => {
      return await apiRequest("POST", `/api/admin/users/${userId}/role`, { adminRoleId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setShowAssignDialog(false);
      setSelectedUser(null);
      setSelectedRoleId("");
      toast({ description: "Role assigned successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", description: error.message || "Failed to assign role" });
    },
  });

  const promoteUserMutation = useMutation({
    mutationFn: async ({ userId, adminRoleId }: { userId: string; adminRoleId: number }) => {
      return await apiRequest("POST", "/api/admin/users/promote", { userId, adminRoleId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setShowAddAdminDialog(false);
      setSelectedNewAdmin(null);
      setNewAdminRoleId("");
      setSearchQuery("");
      setSearchResults([]);
      toast({ description: "User promoted to admin successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", description: error.message || "Failed to promote user" });
    },
  });

  useEffect(() => {
    const searchUsers = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const response = await fetch(`/api/admin/users/search?q=${encodeURIComponent(searchQuery)}`);
        if (response.ok) {
          const data = await response.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsSearching(false);
      }
    };

    const debounce = setTimeout(searchUsers, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  const handlePromoteUser = () => {
    if (!selectedNewAdmin || !newAdminRoleId) return;
    promoteUserMutation.mutate({
      userId: selectedNewAdmin.id,
      adminRoleId: parseInt(newAdminRoleId),
    });
  };

  const resetRoleForm = () => {
    setRoleForm({
      name: "",
      displayName: "",
      description: "",
      permissions: [],
    });
  };

  const openCreateDialog = () => {
    setEditingRole(null);
    resetRoleForm();
    setShowRoleDialog(true);
  };

  const openEditDialog = (role: AdminRole) => {
    setEditingRole(role);
    setRoleForm({
      name: role.name,
      displayName: role.displayName,
      description: role.description || "",
      permissions: role.permissions || [],
    });
    setShowRoleDialog(true);
  };

  const openAssignDialog = (user: AdminUserWithRole) => {
    setSelectedUser(user);
    setSelectedRoleId(user.adminRole?.id?.toString() || "");
    setShowAssignDialog(true);
  };

  const handleSaveRole = () => {
    if (!roleForm.displayName.trim()) {
      toast({ variant: "destructive", description: "Display name is required" });
      return;
    }

    if (editingRole) {
      updateRoleMutation.mutate({
        id: editingRole.id,
        data: {
          displayName: roleForm.displayName,
          description: roleForm.description,
          permissions: roleForm.permissions,
        },
      });
    } else {
      if (!roleForm.name.trim()) {
        toast({ variant: "destructive", description: "Role name is required" });
        return;
      }
      createRoleMutation.mutate(roleForm);
    }
  };

  const handleAssignRole = () => {
    if (!selectedUser || !selectedRoleId) return;
    assignRoleMutation.mutate({
      userId: selectedUser.id,
      adminRoleId: parseInt(selectedRoleId),
    });
  };

  const togglePermission = (permission: string) => {
    setRoleForm(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission],
    }));
  };

  const toggleGroupPermissions = (permissions: string[]) => {
    const allSelected = permissions.every(p => roleForm.permissions.includes(p));
    setRoleForm(prev => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter(p => !permissions.includes(p))
        : Array.from(new Set([...prev.permissions, ...permissions])),
    }));
  };

  const formatPermission = (permission: string) => {
    return permission.split(":")[1].replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  };

  const isSuperAdmin = myPermissions?.isSuperAdmin ?? false;

  if (rolesLoading || usersLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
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
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
              <Shield className="w-5 h-5 md:w-6 md:h-6" />
              Admin Roles & Permissions
            </h1>
            <p className="text-muted-foreground text-sm md:text-base mt-1">
              Manage admin roles and assign permissions
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="roles" data-testid="tab-roles">
              <Shield className="w-4 h-4 mr-2" />
              Roles ({roles.length})
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">
              <Users className="w-4 h-4 mr-2" />
              Admin Users ({adminUsers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="roles" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle>Admin Roles</CardTitle>
                  <CardDescription>Define roles with specific permissions</CardDescription>
                </div>
                {isSuperAdmin && (
                  <Button onClick={openCreateDialog} data-testid="button-create-role">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Role
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Permissions</TableHead>
                      <TableHead>Type</TableHead>
                      {isSuperAdmin && <TableHead className="w-24">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roles.map((role) => (
                      <TableRow key={role.id} data-testid={`row-role-${role.id}`}>
                        <TableCell>
                          <div className="font-medium">{role.displayName}</div>
                          <div className="text-sm text-muted-foreground">{role.name}</div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {role.description || "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{role.permissions?.length || 0} permissions</Badge>
                        </TableCell>
                        <TableCell>
                          {role.isSystem ? (
                            <Badge>System</Badge>
                          ) : (
                            <Badge variant="secondary">Custom</Badge>
                          )}
                        </TableCell>
                        {isSuperAdmin && (
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {role.name !== "super_admin" && (
                                <>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => openEditDialog(role)}
                                    data-testid={`button-edit-role-${role.id}`}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  {!role.isSystem && (
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      onClick={() => deleteRoleMutation.mutate(role.id)}
                                      data-testid={`button-delete-role-${role.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  )}
                                </>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                    {roles.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No roles defined
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle>Admin Users</CardTitle>
                  <CardDescription>Manage admin users and their roles</CardDescription>
                </div>
                {isSuperAdmin && (
                  <Button onClick={() => setShowAddAdminDialog(true)} data-testid="button-add-admin">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add Admin User
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Assigned Role</TableHead>
                      {isSuperAdmin && <TableHead className="w-24">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {adminUsers.map((user) => (
                      <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                        <TableCell>
                          <div className="font-medium">{user.fullName || user.username || "Admin"}</div>
                          <div className="text-sm text-muted-foreground">{user.email || "-"}</div>
                        </TableCell>
                        <TableCell>{user.phoneNumber || "-"}</TableCell>
                        <TableCell>
                          {user.adminRole ? (
                            <Badge>{user.adminRole.displayName}</Badge>
                          ) : (
                            <Badge variant="outline">No role assigned</Badge>
                          )}
                        </TableCell>
                        {isSuperAdmin && (
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openAssignDialog(user)}
                              data-testid={`button-assign-role-${user.id}`}
                            >
                              <UserPlus className="w-4 h-4 mr-2" />
                              Assign
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                    {adminUsers.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          No admin users found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingRole ? "Edit Role" : "Create Role"}</DialogTitle>
              <DialogDescription>
                {editingRole ? "Modify the role settings and permissions" : "Define a new admin role with specific permissions"}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {!editingRole && (
                <div className="space-y-2">
                  <Label htmlFor="name">Role Name (slug)</Label>
                  <Input
                    id="name"
                    placeholder="e.g., billing_admin"
                    value={roleForm.name}
                    onChange={(e) => setRoleForm(prev => ({ ...prev, name: e.target.value.toLowerCase().replace(/[^a-z_]/g, "") }))}
                    data-testid="input-role-name"
                  />
                  <p className="text-sm text-muted-foreground">Use lowercase letters and underscores only</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input
                  id="displayName"
                  placeholder="e.g., Billing Admin"
                  value={roleForm.displayName}
                  onChange={(e) => setRoleForm(prev => ({ ...prev, displayName: e.target.value }))}
                  data-testid="input-role-display-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of this role..."
                  value={roleForm.description}
                  onChange={(e) => setRoleForm(prev => ({ ...prev, description: e.target.value }))}
                  data-testid="input-role-description"
                />
              </div>

              <div className="space-y-4">
                <Label>Permissions</Label>
                <div className="grid gap-4">
                  {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
                    <div key={group} className="border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Checkbox
                          id={`group-${group}`}
                          checked={permissions.every(p => roleForm.permissions.includes(p))}
                          onCheckedChange={() => toggleGroupPermissions(permissions)}
                          data-testid={`checkbox-group-${group.toLowerCase().replace(/ /g, "-")}`}
                        />
                        <Label htmlFor={`group-${group}`} className="font-medium cursor-pointer">
                          {group}
                        </Label>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pl-6">
                        {permissions.map((permission) => (
                          <div key={permission} className="flex items-center gap-2">
                            <Checkbox
                              id={permission}
                              checked={roleForm.permissions.includes(permission)}
                              onCheckedChange={() => togglePermission(permission)}
                              data-testid={`checkbox-permission-${permission.replace(/:/g, "-")}`}
                            />
                            <Label htmlFor={permission} className="text-sm cursor-pointer">
                              {formatPermission(permission)}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowRoleDialog(false)} data-testid="button-cancel-role">
                Cancel
              </Button>
              <Button
                onClick={handleSaveRole}
                disabled={createRoleMutation.isPending || updateRoleMutation.isPending}
                data-testid="button-save-role"
              >
                {(createRoleMutation.isPending || updateRoleMutation.isPending) && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {editingRole ? "Update Role" : "Create Role"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Role</DialogTitle>
              <DialogDescription>
                Assign a role to {selectedUser?.fullName || selectedUser?.phoneNumber || "this user"}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Select Role</Label>
                <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                  <SelectTrigger data-testid="select-role">
                    <SelectValue placeholder="Choose a role..." />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id.toString()} data-testid={`option-role-${role.id}`}>
                        {role.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAssignDialog(false)} data-testid="button-cancel-assign">
                Cancel
              </Button>
              <Button
                onClick={handleAssignRole}
                disabled={!selectedRoleId || assignRoleMutation.isPending}
                data-testid="button-confirm-assign"
              >
                {assignRoleMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Assign Role
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showAddAdminDialog} onOpenChange={(open) => {
          setShowAddAdminDialog(open);
          if (!open) {
            setSearchQuery("");
            setSearchResults([]);
            setSelectedNewAdmin(null);
            setNewAdminRoleId("");
          }
        }}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Admin User</DialogTitle>
              <DialogDescription>
                Search for an existing user and promote them to admin with a specific role
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Search User</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by phone or name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-user"
                  />
                </div>
                {isSearching && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Searching...
                  </div>
                )}
              </div>

              {searchResults.length > 0 && !selectedNewAdmin && (
                <div className="border rounded-lg max-h-48 overflow-y-auto">
                  {searchResults.map((user) => (
                    <div
                      key={user.id}
                      className="p-3 hover-elevate cursor-pointer border-b last:border-b-0"
                      onClick={() => setSelectedNewAdmin(user)}
                      data-testid={`search-result-${user.id}`}
                    >
                      <div className="font-medium">{user.fullName || user.username || "User"}</div>
                      <div className="text-sm text-muted-foreground">
                        {user.phoneNumber} • {user.role}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedNewAdmin && (
                <div className="p-3 border rounded-lg bg-muted/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{selectedNewAdmin.fullName || selectedNewAdmin.username || "User"}</div>
                      <div className="text-sm text-muted-foreground">
                        {selectedNewAdmin.phoneNumber} • Current role: {selectedNewAdmin.role}
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setSelectedNewAdmin(null)}
                      data-testid="button-clear-selection"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {selectedNewAdmin && (
                <div className="space-y-2">
                  <Label>Assign Role</Label>
                  <Select value={newAdminRoleId} onValueChange={setNewAdminRoleId}>
                    <SelectTrigger data-testid="select-new-admin-role">
                      <SelectValue placeholder="Choose a role..." />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id.toString()}>
                          {role.displayName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddAdminDialog(false)} data-testid="button-cancel-add-admin">
                Cancel
              </Button>
              <Button
                onClick={handlePromoteUser}
                disabled={!selectedNewAdmin || !newAdminRoleId || promoteUserMutation.isPending}
                data-testid="button-confirm-add-admin"
              >
                {promoteUserMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Add Admin
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
