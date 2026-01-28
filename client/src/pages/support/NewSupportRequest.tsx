import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useSearch, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, ArrowLeft, Video, Phone, Clock, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AppShell } from "@/components/AppShell";

interface SupportTariff {
  id: number;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  price: string;
  isActive: boolean;
}

interface WalletInfo {
  wallet: {
    id: number;
    balance: string;
  };
  transactions: any[];
}

export default function NewSupportRequest() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const urlParams = new URLSearchParams(searchParams);
  const defaultType = urlParams.get("type") || "video";
  
  const { toast } = useToast();
  const [selectedTariff, setSelectedTariff] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [callType] = useState<"video" | "audio">(defaultType as "video" | "audio");

  const { data: tariffs = [], isLoading: loadingTariffs } = useQuery<SupportTariff[]>({
    queryKey: ["/api/support/tariffs?active=true"],
  });

  const { data: wallet, isLoading: loadingWallet } = useQuery<WalletInfo>({
    queryKey: ["/api/wallet"],
  });

  const createTicket = useMutation({
    mutationFn: async (data: { tariffId: number; description: string }) => {
      const res = await apiRequest("POST", "/api/support/tickets", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets"] });
      toast({ 
        title: "Support request created successfully",
        description: "You will be notified when an admin schedules your session."
      });
      navigate("/support");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create request",
        description: error.message || "Please check your wallet balance",
        variant: "destructive",
      });
    },
  });

  const activeTariffs = tariffs.filter(t => t.isActive);
  const categories = Array.from(new Set(activeTariffs.map(t => t.category)));
  const selectedTariffData = activeTariffs.find(t => t.id === selectedTariff);
  const walletBalance = parseFloat(wallet?.wallet?.balance || "0");
  const hasInsufficientBalance = selectedTariffData && walletBalance < parseFloat(selectedTariffData.price);

  const handleSubmit = () => {
    if (!selectedTariff || !description.trim()) {
      toast({
        title: "Please fill all fields",
        description: "Select a service and describe your issue",
        variant: "destructive",
      });
      return;
    }

    createTicket.mutate({
      tariffId: selectedTariff,
      description: description.trim(),
    });
  };

  if (loadingTariffs || loadingWallet) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="container mx-auto py-4 md:py-8 px-4 max-w-4xl">
      <Link href="/support">
        <Button variant="ghost" className="mb-4" data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Support
        </Button>
      </Link>

      <div className="flex items-center gap-3 mb-6 md:mb-8">
        {callType === "video" ? (
          <Video className="h-6 w-6 md:h-8 md:w-8 text-primary" />
        ) : (
          <Phone className="h-6 w-6 md:h-8 md:w-8 text-primary" />
        )}
        <div>
          <h1 className="text-xl md:text-3xl font-bold">New {callType === "video" ? "Video" : "Audio"} Support</h1>
          <p className="text-muted-foreground text-sm md:text-base">Select a service and describe your issue</p>
        </div>
      </div>

      <div className="grid gap-4 md:gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          {categories.map((category) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="capitalize">{category}</CardTitle>
                <CardDescription>Select a support service</CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={selectedTariff?.toString() || ""}
                  onValueChange={(val) => setSelectedTariff(parseInt(val))}
                >
                  <div className="space-y-3">
                    {activeTariffs
                      .filter(t => t.category === category)
                      .map((tariff) => (
                        <div
                          key={tariff.id}
                          className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
                            selectedTariff === tariff.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                          }`}
                          onClick={() => setSelectedTariff(tariff.id)}
                          data-testid={`tariff-option-${tariff.id}`}
                        >
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value={tariff.id.toString()} id={`tariff-${tariff.id}`} />
                            <div>
                              <Label htmlFor={`tariff-${tariff.id}`} className="font-medium cursor-pointer">
                                {tariff.name}
                              </Label>
                              {tariff.description && (
                                <p className="text-sm text-muted-foreground">{tariff.description}</p>
                              )}
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {tariff.durationMinutes} min
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">₹{parseFloat(tariff.price).toFixed(0)}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          ))}

          <Card>
            <CardHeader>
              <CardTitle>Describe Your Issue</CardTitle>
              <CardDescription>Provide details about the problem you're facing</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your CCTV issue in detail. Include model numbers, error messages, or any other relevant information..."
                rows={5}
                data-testid="input-description"
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Wallet Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">₹{walletBalance.toFixed(2)}</p>
              {hasInsufficientBalance && (
                <p className="text-sm text-destructive mt-2">
                  Insufficient balance for this service
                </p>
              )}
            </CardContent>
          </Card>

          {selectedTariffData && (
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Service</span>
                  <span className="font-medium">{selectedTariffData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration</span>
                  <span className="font-medium">{selectedTariffData.durationMinutes} minutes</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-3 border-t">
                  <span>Total</span>
                  <span>₹{parseFloat(selectedTariffData.price).toFixed(0)}</span>
                </div>
              </CardContent>
            </Card>
          )}

          <Button
            className="w-full"
            size="lg"
            disabled={!selectedTariff || !description.trim() || hasInsufficientBalance || createTicket.isPending}
            onClick={handleSubmit}
            data-testid="button-submit-request"
          >
            {createTicket.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Request Support
          </Button>
        </div>
      </div>
      </div>
    </AppShell>
  );
}
