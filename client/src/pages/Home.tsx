import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Shield, Smartphone } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">Kyro 360</span>
          </div>
          <Button data-testid="button-get-started">Get Started</Button>
        </div>
      </header>

      <main>
        <section className="py-20 px-4">
          <div className="container mx-auto text-center max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
              Complete CCTV Solutions
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Connect with trusted security professionals for installation, maintenance, and monitoring services.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" data-testid="button-find-services">
                Find Services
              </Button>
              <Button size="lg" variant="outline" data-testid="button-become-provider">
                Become a Provider
              </Button>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto">
            <h2 className="text-2xl font-bold text-center mb-12">Why Choose Kyro 360</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card data-testid="card-feature-installation">
                <CardContent className="p-6 text-center">
                  <Camera className="w-12 h-12 mx-auto mb-4 text-primary" />
                  <h3 className="font-semibold text-lg mb-2">Expert Installation</h3>
                  <p className="text-muted-foreground text-sm">
                    Professional CCTV installation by certified technicians.
                  </p>
                </CardContent>
              </Card>
              <Card data-testid="card-feature-monitoring">
                <CardContent className="p-6 text-center">
                  <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
                  <h3 className="font-semibold text-lg mb-2">24/7 Monitoring</h3>
                  <p className="text-muted-foreground text-sm">
                    Round-the-clock surveillance and support services.
                  </p>
                </CardContent>
              </Card>
              <Card data-testid="card-feature-mobile">
                <CardContent className="p-6 text-center">
                  <Smartphone className="w-12 h-12 mx-auto mb-4 text-primary" />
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

      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          Kyro 360 - Your Security Partner
        </div>
      </footer>
    </div>
  );
}
