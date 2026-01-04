import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, RefreshCw, ArrowLeft, HelpCircle } from "lucide-react";
import { useLocation, useSearch } from "wouter";

export default function PaymentFailed() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const error = params.get("error") || "Payment could not be processed";
  const orderId = params.get("orderId");

  const getCartRoute = () => "/cart";
  const getHomeRoute = () => {
    if (user?.role === "provider") return "/provider";
    if (user?.role === "admin") return "/admin";
    return "/customer";
  };

  const getErrorMessage = (errorCode: string) => {
    switch (errorCode) {
      case "no_response":
        return "No response received from payment gateway.";
      case "order_not_found":
        return "Order not found. Please contact support.";
      case "processing_error":
        return "Error processing payment response.";
      case "Aborted":
        return "Transaction was cancelled.";
      case "Failure":
        return "Payment was declined by the bank.";
      default:
        return errorCode;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
              <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <CardTitle className="text-2xl text-red-600 dark:text-red-400" data-testid="text-payment-failed">
            Payment Failed
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">
            We couldn't process your payment. Please try again.
          </p>

          <div className="bg-red-50 dark:bg-red-950 rounded-md p-4 text-left">
            <p className="text-sm text-red-700 dark:text-red-300" data-testid="text-error-message">
              {getErrorMessage(error)}
            </p>
            {orderId && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                Order Reference: #{orderId}
              </p>
            )}
          </div>

          <div className="bg-muted/50 rounded-md p-4 flex items-start gap-3 text-left">
            <HelpCircle className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Common reasons for payment failure:</p>
              <ul className="text-sm text-muted-foreground list-disc list-inside mt-2 space-y-1">
                <li>Insufficient funds in your account</li>
                <li>Card details entered incorrectly</li>
                <li>Transaction declined by your bank</li>
                <li>Internet connection issues</li>
              </ul>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button className="w-full" onClick={() => setLocation(getCartRoute())} data-testid="button-try-again">
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          <Button variant="outline" className="w-full" onClick={() => setLocation(getHomeRoute())} data-testid="button-go-home">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Dashboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
