import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Loader2, Shield, Eye, Wrench, ArrowRight } from "lucide-react";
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
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0f1c3f] text-white flex-col justify-between p-12">
        <div>
          <img src={kyroLogo} alt="Kyro 360" className="h-16 mb-2" />
        </div>
        
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Enterprise CCTV Solutions Platform
            </h1>
            <p className="text-lg text-gray-300 leading-relaxed">
              Connect with certified security professionals. Find, fix, and secure your premises with trusted experts.
            </p>
          </div>
          
          <div className="grid gap-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/10 rounded-lg">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Verified Providers</h3>
                <p className="text-sm text-gray-400">All service providers are background verified and certified</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/10 rounded-lg">
                <Eye className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">24/7 Monitoring</h3>
                <p className="text-sm text-gray-400">Round-the-clock surveillance and support services</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/10 rounded-lg">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Expert Installation</h3>
                <p className="text-sm text-gray-400">Professional installation by certified technicians</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-sm text-gray-500">
          Trusted by 500+ businesses across the country
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 dark:bg-background">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <img src={kyroLogo} alt="Kyro 360" className="h-20 mx-auto" />
          </div>

          <Card className="border-0 shadow-xl">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-foreground">
                  {step === "phone" ? "Welcome Back" : "Verify OTP"}
                </h2>
                <p className="text-muted-foreground mt-2">
                  {step === "phone" 
                    ? "Sign in to access your dashboard" 
                    : `Enter the 6-digit code sent to +91 ${phone}`
                  }
                </p>
              </div>

              {step === "phone" ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Mobile Number</label>
                    <div className="flex gap-2">
                      <div className="flex items-center px-3 bg-muted rounded-md text-sm font-medium">
                        +91
                      </div>
                      <Input
                        type="tel"
                        placeholder="Enter 10-digit number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        className="flex-1"
                        data-testid="input-phone"
                      />
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-[#dc2626] hover:bg-[#b91c1c]" 
                    size="lg"
                    onClick={sendOtp} 
                    disabled={loading || phone.length < 10} 
                    data-testid="button-send-otp"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Get OTP
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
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
                  <Button 
                    className="w-full bg-[#dc2626] hover:bg-[#b91c1c]" 
                    size="lg"
                    onClick={verifyOtp} 
                    disabled={loading || otp.length !== 6} 
                    data-testid="button-verify-otp"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Continue"}
                  </Button>
                  <button 
                    className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => { setStep("phone"); setOtp(""); }}
                  >
                    Change phone number
                  </button>
                </div>
              )}

              <div className="mt-8 pt-6 border-t text-center">
                <p className="text-xs text-muted-foreground">
                  By continuing, you agree to our Terms of Service and Privacy Policy
                </p>
              </div>
            </CardContent>
          </Card>

          <p className="text-xs text-center text-muted-foreground mt-6">
            Dev mode: Use any phone number with OTP 123456
          </p>
        </div>
      </div>
    </div>
  );
}
