import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Shield, Smartphone, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Home() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && user) {
      if (user.role === "admin") {
        setLocation("/admin");
      } else if (user.role === "provider") {
        setLocation("/provider");
      } else {
        setLocation("/customer");
      }
    }
  }, [isLoading, user, setLocation]);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-extrabold tracking-wide">
              <span className="text-[#1a1a5e]">KY</span>
              <span className="text-[#e31837]">RO</span>
              <span className="text-[#1a1a5e]"> 360</span>
            </span>
          </div>
          <Button data-testid="button-get-started">Get Started</Button>
        </div>
      </header>

      <main>
        <section className="py-16 px-4 bg-[#0f1c3f]">
          <div className="container mx-auto text-center max-w-3xl">
            <div className="mb-8">
              <span className="text-6xl font-extrabold tracking-wide">
                <span className="text-white">KY</span>
                <span className="text-[#e31837]">RO</span>
                <span className="text-white"> 360</span>
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-white">
              Find. Fix. Secure.
            </h1>
            <p className="text-lg text-gray-300 mb-8">
              Connect with trusted security professionals for CCTV installation, maintenance, and monitoring services.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="bg-red-600 hover:bg-red-700" data-testid="button-find-services">
                Find Services
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white" data-testid="button-become-provider">
                Become a Provider
              </Button>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto">
            <h2 className="text-xl md:text-2xl font-bold text-center mb-8 md:mb-12">Why Choose Kyro 360</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card data-testid="card-feature-installation">
                <CardContent className="p-6 text-center">
                  <Camera className="w-12 h-12 mx-auto mb-4 text-red-600" />
                  <h3 className="font-semibold text-lg mb-2">Expert Installation</h3>
                  <p className="text-muted-foreground text-sm">
                    Professional CCTV installation by certified technicians.
                  </p>
                </CardContent>
              </Card>
              <Card data-testid="card-feature-monitoring">
                <CardContent className="p-6 text-center">
                  <Shield className="w-12 h-12 mx-auto mb-4 text-red-600" />
                  <h3 className="font-semibold text-lg mb-2">24/7 Monitoring</h3>
                  <p className="text-muted-foreground text-sm">
                    Round-the-clock surveillance and support services.
                  </p>
                </CardContent>
              </Card>
              <Card data-testid="card-feature-mobile">
                <CardContent className="p-6 text-center">
                  <Smartphone className="w-12 h-12 mx-auto mb-4 text-red-600" />
                  <h3 className="font-semibold text-lg mb-2">Mobile Access</h3>
                  <p className="text-muted-foreground text-sm">
                    Monitor your property from anywhere on any device.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 px-4 bg-[#0f1c3f]">
        <div className="container mx-auto text-center text-sm text-gray-400">
          Kyro 360 - Your Security Partner
        </div>
      </footer>
    </div>
  );
}
