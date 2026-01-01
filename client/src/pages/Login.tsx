import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";

export default function Login() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  
  // If user is already logged in, redirect based on role
  if (user) {
    if (user.role === 'admin') return <Redirect to="/admin" />;
    if (user.role === 'provider') return <Redirect to="/provider" />;
    return <Redirect to="/customer" />;
  }

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0">
         <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-blue-50 to-transparent dark:from-blue-950/20" />
      </div>

      <Card className="w-full max-w-md p-8 shadow-2xl border-border/50 relative z-10 bg-card/80 backdrop-blur-sm">
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="bg-primary/10 p-4 rounded-2xl mb-2 animate-in zoom-in duration-500">
            <Shield className="w-12 h-12 text-primary" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-display font-bold tracking-tight">Welcome Back</h1>
            <p className="text-muted-foreground">
              Sign in to manage your CCTV services
            </p>
          </div>

          <div className="w-full pt-4">
            <Button 
              size="lg" 
              className="w-full font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
              onClick={handleLogin}
            >
              Sign in with Replit
            </Button>
          </div>
          
          <div className="text-xs text-muted-foreground pt-4">
            Secure authentication powered by Replit
          </div>
        </div>
      </Card>
    </div>
  );
}
