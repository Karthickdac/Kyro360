import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import kyroLogo from "@assets/Find._Fix._Secure_1767339881225.png";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const sendOtp = async () => {
    if (phone.length < 10) {
      toast({ title: "Please enter a valid phone number", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await apiRequest("POST", "/api/auth/otp/send", { phoneNumber: phone });
      setStep("otp");
      toast({ title: "OTP sent to your phone" });
    } catch {
      toast({ title: "Failed to send OTP", variant: "destructive" });
    }
    setLoading(false);
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) return;
    setLoading(true);
    try {
      const res = await apiRequest("POST", "/api/auth/otp/verify", { phoneNumber: phone, otp });
      const user = await res.json();
      toast({ title: "Login successful!" });
      if (user.role === "admin") setLocation("/admin");
      else if (user.role === "provider") setLocation("/provider");
      else setLocation("/customer");
    } catch {
      toast({ title: "Invalid OTP", variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0f1c3f] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={kyroLogo} alt="Kyro 360" className="h-24 mx-auto mb-4" />
          <CardTitle>Welcome to Kyro 360</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === "phone" ? (
            <>
              <Input
                type="tel"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                data-testid="input-phone"
              />
              <Button className="w-full" onClick={sendOtp} disabled={loading} data-testid="button-send-otp">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Get OTP"}
              </Button>
            </>
          ) : (
            <>
              <p className="text-center text-sm text-muted-foreground">
                Enter the 6-digit code sent to {phone}
              </p>
              <div className="flex justify-center">
                <InputOTP maxLength={6} value={otp} onChange={setOtp} data-testid="input-otp">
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
              <Button className="w-full" onClick={verifyOtp} disabled={loading || otp.length !== 6} data-testid="button-verify-otp">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Login"}
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => { setStep("phone"); setOtp(""); }}>
                Change Phone Number
              </Button>
            </>
          )}
          <p className="text-xs text-center text-muted-foreground">
            Dev mode: Use any phone number and OTP 123456
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
