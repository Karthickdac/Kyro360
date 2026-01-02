import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Phone, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import splashBg from "@assets/IMG_1672_1767323627806.png";
import logoImg from "@assets/IMG_1671_1767323627806.png";

type Step = "phone" | "otp";

export default function Login() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [, setLocation] = useLocation();

  const sendOtpMutation = useMutation({
    mutationFn: async (phone: string) => {
      const res = await apiRequest("POST", "/api/auth/otp/send", { phoneNumber: phone });
      return res.json();
    },
    onSuccess: () => {
      setStep("otp");
      toast({ title: "OTP Sent", description: "Check your phone for the verification code" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send OTP. Please try again.", variant: "destructive" });
    }
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async ({ phone, code }: { phone: string; code: string }) => {
      const res = await apiRequest("POST", "/api/auth/otp/verify", { phoneNumber: phone, otp: code });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/auth/user"], data);
      toast({ title: "Welcome!", description: "Login successful" });
    },
    onError: () => {
      toast({ title: "Invalid OTP", description: "Please check the code and try again.", variant: "destructive" });
    }
  });

  useEffect(() => {
    if (!isLoading && user) {
      const target = user.role === 'admin' ? "/admin" : user.role === 'provider' ? "/provider" : "/customer";
      window.location.href = target;
    }
  }, [isLoading, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length >= 10) {
      sendOtpMutation.mutate(phoneNumber);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 6) {
      verifyOtpMutation.mutate({ phone: phoneNumber, code: otp });
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ 
        backgroundImage: `url(${splashBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="absolute inset-0 bg-black/30 z-0" />

      <Card className="w-full max-w-md p-8 shadow-2xl border-border/50 relative z-10 bg-card/95 backdrop-blur-sm">
        <div className="flex flex-col items-center text-center space-y-6">
          <img 
            src={logoImg} 
            alt="Kyro 360" 
            className="w-28 h-28 animate-in zoom-in duration-500"
          />
          
          <div className="space-y-2">
            <p className="text-muted-foreground">
              {step === "phone" ? "Enter your phone number to sign in" : "Enter the verification code"}
            </p>
          </div>

          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="w-full space-y-4 pt-4">
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="input-phone"
                  type="tel"
                  placeholder="10-digit phone number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  className="pl-10"
                  maxLength={10}
                />
              </div>
              <Button 
                data-testid="button-send-otp"
                type="submit"
                size="lg" 
                className="w-full font-semibold shadow-lg shadow-primary/20"
                disabled={phoneNumber.length < 10 || sendOtpMutation.isPending}
              >
                {sendOtpMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Send OTP"
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="w-full space-y-4 pt-4">
              <div className="flex justify-center">
                <InputOTP 
                  data-testid="input-otp"
                  value={otp} 
                  onChange={setOtp} 
                  maxLength={6}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
              
              <Button 
                data-testid="button-verify-otp"
                type="submit"
                size="lg" 
                className="w-full font-semibold shadow-lg shadow-primary/20"
                disabled={otp.length < 6 || verifyOtpMutation.isPending}
              >
                {verifyOtpMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Verify & Sign In"
                )}
              </Button>

              <Button
                data-testid="button-back"
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => { setStep("phone"); setOtp(""); }}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Change phone number
              </Button>
            </form>
          )}
          
          <div className="text-xs text-muted-foreground pt-4">
            Secure OTP authentication via PingSMS
          </div>
        </div>
      </Card>
    </div>
  );
}
