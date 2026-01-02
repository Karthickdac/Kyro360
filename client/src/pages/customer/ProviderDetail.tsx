import { useState } from "react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Phone, 
  MapPin, 
  Star, 
  Clock, 
  ArrowLeft, 
  Loader2,
  Store,
  CheckCircle,
  User
} from "lucide-react";
import type { Provider, User as UserType, ProviderReview } from "@shared/schema";

interface ProviderWithUser extends Provider {
  user: UserType;
}

interface ReviewWithCustomer extends ProviderReview {
  customerName: string;
}

export default function ProviderDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [callNotes, setCallNotes] = useState("");

  const { data: provider, isLoading: providerLoading } = useQuery<ProviderWithUser>({
    queryKey: [`/api/providers/${id}`],
    enabled: !!id,
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery<ReviewWithCustomer[]>({
    queryKey: [`/api/providers/${id}/reviews`],
    enabled: !!id,
  });

  const callMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/providers/${id}/lead-call`, {
        description: callNotes || undefined,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads/my"] });
      toast({ 
        title: "Call initiated successfully",
        description: "A service request has been created and assigned to this provider.",
      });
      setCallNotes("");
    },
    onError: () => {
      toast({ 
        title: "Failed to initiate call", 
        variant: "destructive" 
      });
    },
  });

  const handleCallProvider = () => {
    if (!user) {
      toast({ title: "Please login to contact a provider", variant: "destructive" });
      return;
    }
    callMutation.mutate();
  };

  const formatServiceTypes = (types: string[] | null | undefined) => {
    if (!types || types.length === 0) return [];
    return types.map(t => t.charAt(0).toUpperCase() + t.slice(1));
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
      />
    ));
  };

  if (providerLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppShell>
    );
  }

  if (!provider) {
    return (
      <AppShell>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Provider not found</p>
          <Link href="/customer">
            <Button variant="outline" className="mt-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Providers
            </Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  const averageRating = reviews && reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : Number(provider.rating) || 0;

  return (
    <AppShell>
      <div className="space-y-6">
        <Link href="/customer">
          <Button variant="ghost" size="sm" data-testid="button-back-providers">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Providers
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Store className="w-6 h-6" />
                  {provider.shopName || provider.user?.fullName || "CCTV Service Provider"}
                </CardTitle>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{provider.shopCity}, {provider.shopDistrict}</span>
                </div>
                {provider.shopAddress && (
                  <p className="text-sm text-muted-foreground">{provider.shopAddress}</p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1">
                  {renderStars(Math.round(averageRating))}
                  <span className="ml-1 text-sm font-medium">
                    {averageRating.toFixed(1)} ({reviews?.length || 0} reviews)
                  </span>
                </div>
                {provider.isAvailable ? (
                  <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Available
                  </Badge>
                ) : (
                  <Badge variant="secondary">Unavailable</Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {formatServiceTypes(provider.requestTypes).map((type) => (
                <Badge key={type} variant="outline" data-testid={`badge-service-${type.toLowerCase()}`}>
                  {type}
                </Badge>
              ))}
            </div>
            
            {provider.shopContact && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4" />
                <span>{provider.shopContact}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Response Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg Response Time</p>
                <p className="font-semibold">Within 24 hours</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Reviews</p>
                <p className="font-semibold">{reviews?.length || 0}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Rating</p>
                <p className="font-semibold">{averageRating.toFixed(1)} / 5</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5" />
              Contact Provider
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Click the button below to initiate contact with this provider. A service request will be automatically created and assigned.
            </p>
            <Textarea
              placeholder="Add notes about your requirements (optional)"
              value={callNotes}
              onChange={(e) => setCallNotes(e.target.value)}
              className="min-h-[80px]"
              data-testid="textarea-call-notes"
            />
            <Button 
              onClick={handleCallProvider}
              disabled={callMutation.isPending || !provider.isAvailable}
              size="lg"
              className="w-full"
              data-testid="button-call-provider"
            >
              {callMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Phone className="w-4 h-4 mr-2" />
              )}
              Contact Provider
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5" />
              Reviews & Ratings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reviewsLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : reviews && reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div 
                    key={review.id} 
                    className="border-b pb-4 last:border-0 last:pb-0"
                    data-testid={`review-item-${review.id}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{review.customerName}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {renderStars(review.rating)}
                      </div>
                    </div>
                    {review.comment && (
                      <p className="text-sm text-muted-foreground">{review.comment}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4">
                No reviews yet. Be the first to review!
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
