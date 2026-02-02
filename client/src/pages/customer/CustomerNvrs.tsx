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
import type { Nvr } from "@shared/schema";

type NvrWithProvider = Nvr & { 
  providerName: string; 
  providerPhone: string;
};

export default function CustomerNvrs() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: nvrs = [], isLoading, refetch } = useQuery<NvrWithProvider[]>({
    queryKey: ["/api/customer/nvrs"],
  });

  const filteredNvrs = nvrs.filter((nvr) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      nvr.serialNumber.toLowerCase().includes(searchLower) ||
      nvr.brand.toLowerCase().includes(searchLower) ||
      nvr.model?.toLowerCase().includes(searchLower) ||
      nvr.providerName.toLowerCase().includes(searchLower)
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
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <HardDrive className="h-5 w-5 md:h-6 md:w-6" />
              My NVRs
            </h1>
            <p className="text-muted-foreground mt-1">View NVRs registered to your account</p>
          </div>
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-nvrs">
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
                data-testid="input-search-nvrs"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your NVRs ({filteredNvrs.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredNvrs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <HardDrive className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No NVRs registered to your account</p>
                <p className="text-sm">NVRs will appear here once your service provider registers them</p>
              </div>
            ) : (
              <>
                {/* Mobile card view */}
                <div className="md:hidden space-y-3">
                  {filteredNvrs.map((nvr) => (
                    <div key={nvr.id} data-testid={`card-nvr-${nvr.id}`} className="border rounded-md p-4 space-y-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-mono font-medium text-sm">{nvr.serialNumber}</p>
                        <p className="text-sm text-muted-foreground">{nvr.brand}{nvr.model ? ` - ${nvr.model}` : ''}</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span>{nvr.providerName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-4 w-4 flex-shrink-0" />
                          <span>{nvr.providerPhone || "-"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 flex-shrink-0" />
                          <span>{nvr.installedAt ? format(new Date(nvr.installedAt), "dd MMM yyyy") : "Not set"}</span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                          <FileText className="h-4 w-4 flex-shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{nvr.notes || "-"}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop table view */}
                <div className="hidden md:block overflow-x-auto">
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
                      {filteredNvrs.map((nvr) => (
                        <TableRow key={nvr.id} data-testid={`row-nvr-${nvr.id}`}>
                          <TableCell className="font-mono font-medium">{nvr.serialNumber}</TableCell>
                          <TableCell>
                            <div>{nvr.brand}</div>
                            {nvr.model && <div className="text-sm text-muted-foreground">{nvr.model}</div>}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <div>{nvr.providerName}</div>
                                {nvr.providerPhone && (
                                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    {nvr.providerPhone}
                                  </div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {nvr.installedAt ? (
                              <div className="flex items-center gap-1 text-sm">
                                <Calendar className="h-3 w-3" />
                                {format(new Date(nvr.installedAt), "dd MMM yyyy")}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-sm">Not set</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {nvr.notes ? (
                              <div className="flex items-center gap-1 text-sm max-w-[200px] truncate" title={nvr.notes}>
                                <FileText className="h-3 w-3 flex-shrink-0" />
                                <span>{nvr.notes}</span>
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
              </>
            )}
          </CardContent>
        </Card>

        {filteredNvrs.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Need Maintenance?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Contact your service provider for any maintenance or repair needs for your NVR equipment.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}