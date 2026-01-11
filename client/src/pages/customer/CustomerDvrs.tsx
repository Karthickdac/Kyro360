import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  HardDrive, 
  Search, 
  Loader2, 
  RefreshCw,
  Calendar,
  Building2,
  Phone,
  FileText
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AppShell } from "@/components/AppShell";
import type { Dvr } from "@shared/schema";

type DvrWithProvider = Dvr & { 
  providerName: string; 
  providerPhone: string;
};

export default function CustomerDvrs() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: dvrs = [], isLoading, refetch } = useQuery<DvrWithProvider[]>({
    queryKey: ["/api/customer/dvrs"],
  });

  const filteredDvrs = dvrs.filter((dvr) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      dvr.serialNumber.toLowerCase().includes(searchLower) ||
      dvr.brand.toLowerCase().includes(searchLower) ||
      dvr.model?.toLowerCase().includes(searchLower) ||
      dvr.providerName.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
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
      <div className="container mx-auto py-6 px-4">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <HardDrive className="h-6 w-6" />
              My DVRs
            </h1>
            <p className="text-muted-foreground mt-1">View DVRs registered to your account</p>
          </div>
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-dvrs">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by serial number, brand, provider..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-dvrs"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your DVRs ({filteredDvrs.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredDvrs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <HardDrive className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No DVRs registered to your account</p>
                <p className="text-sm">DVRs will appear here once your service provider registers them</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Serial Number</TableHead>
                      <TableHead>Brand / Model</TableHead>
                      <TableHead>Service Provider</TableHead>
                      <TableHead>Installation Date</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDvrs.map((dvr) => (
                      <TableRow key={dvr.id} data-testid={`row-dvr-${dvr.id}`}>
                        <TableCell className="font-mono font-medium">{dvr.serialNumber}</TableCell>
                        <TableCell>
                          <div>{dvr.brand}</div>
                          {dvr.model && <div className="text-sm text-muted-foreground">{dvr.model}</div>}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <div>{dvr.providerName}</div>
                              {dvr.providerPhone && (
                                <div className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {dvr.providerPhone}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {dvr.installedAt ? (
                            <div className="flex items-center gap-1 text-sm">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(dvr.installedAt), "dd MMM yyyy")}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">Not set</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {dvr.notes ? (
                            <div className="flex items-center gap-1 text-sm max-w-[200px] truncate" title={dvr.notes}>
                              <FileText className="h-3 w-3 flex-shrink-0" />
                              <span>{dvr.notes}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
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

        {filteredDvrs.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Need Maintenance?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Contact your service provider for any maintenance or repair needs for your DVR equipment.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}