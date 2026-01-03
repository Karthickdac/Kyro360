import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Users, Loader2, Phone, MapPin, Mail } from "lucide-react";
import type { User } from "@shared/schema";

export default function AdminCustomers() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: customers, isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/customers"],
  });

  const filteredCustomers = customers?.filter(customer => {
    const searchLower = searchTerm.toLowerCase();
    return (
      customer.fullName?.toLowerCase().includes(searchLower) ||
      customer.phoneNumber?.toLowerCase().includes(searchLower) ||
      customer.email?.toLowerCase().includes(searchLower) ||
      customer.city?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Customer Management</h1>
          <p className="text-muted-foreground">View and manage all registered customers</p>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-search-customers"
            placeholder="Search by name, phone, email, or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : !filteredCustomers?.length ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {searchTerm ? "No customers match your search" : "No customers registered yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredCustomers.map((customer) => (
              <Card key={customer.id} data-testid={`card-customer-${customer.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>
                        {customer.fullName?.split(" ").map(n => n[0]).join("").toUpperCase() || "C"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold" data-testid={`text-customer-name-${customer.id}`}>
                          {customer.fullName || "Unnamed Customer"}
                        </h3>
                        <Badge variant="secondary">Customer</Badge>
                      </div>
                      <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                        {customer.phoneNumber && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-3 h-3" />
                            <span data-testid={`text-customer-phone-${customer.id}`}>{customer.phoneNumber}</span>
                          </div>
                        )}
                        {customer.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="w-3 h-3" />
                            <span data-testid={`text-customer-email-${customer.id}`}>{customer.email}</span>
                          </div>
                        )}
                        {(customer.city || customer.district) && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3" />
                            <span data-testid={`text-customer-location-${customer.id}`}>
                              {[customer.city, customer.district].filter(Boolean).join(", ")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-sm text-muted-foreground">
          Total: {filteredCustomers?.length || 0} customer{(filteredCustomers?.length || 0) !== 1 ? "s" : ""}
        </div>
      </div>
    </AppShell>
  );
}
