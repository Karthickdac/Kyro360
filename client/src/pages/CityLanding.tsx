import { useParams, useLocation } from "wouter";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Camera, Wrench, Phone, MapPin, CheckCircle, Star, Mail, Building2 } from "lucide-react";

const cityData: Record<string, { name: string; districts: string[]; description: string }> = {
  chennai: {
    name: "Chennai",
    districts: ["T. Nagar", "Anna Nagar", "Velachery", "Adyar", "Tambaram", "OMR"],
    description: "the capital city with over 200+ verified CCTV technicians"
  },
  coimbatore: {
    name: "Coimbatore",
    districts: ["RS Puram", "Gandhipuram", "Peelamedu", "Saibaba Colony", "Singanallur"],
    description: "the industrial hub with specialized commercial security solutions"
  },
  madurai: {
    name: "Madurai",
    districts: ["Anna Nagar", "KK Nagar", "Thirunagar", "Palanganatham", "Goripalayam"],
    description: "the temple city with heritage-compliant security installations"
  },
  tiruchirappalli: {
    name: "Tiruchirappalli",
    districts: ["Srirangam", "Thillai Nagar", "Woraiyur", "KK Nagar", "Cantonment"],
    description: "the rock fortress city with reliable security providers"
  },
  salem: {
    name: "Salem",
    districts: ["Fairlands", "Hasthampatti", "Shevapet", "Suramangalam", "Alagapuram"],
    description: "the steel city with industrial-grade security solutions"
  },
  tirunelveli: {
    name: "Tirunelveli",
    districts: ["Palayamkottai", "Vannarpettai", "Melapalayam", "Junction", "Tirunelveli Town"],
    description: "the southern hub with comprehensive surveillance coverage"
  },
  erode: {
    name: "Erode",
    districts: ["Perundurai", "Bhavani", "Gobichettipalayam", "Sathyamangalam", "Erode Town"],
    description: "the textile city with warehouse security expertise"
  },
  vellore: {
    name: "Vellore",
    districts: ["Katpadi", "Sathuvachari", "Gandhi Nagar", "Kosapet", "Bagayam"],
    description: "the fort city with educational institution security specialists"
  },
  thanjavur: {
    name: "Thanjavur",
    districts: ["Medical College Road", "Karanthai", "Nanjikottai Road", "Railway Station", "Membalam"],
    description: "the rice bowl with agricultural property surveillance"
  },
  tiruppur: {
    name: "Tiruppur",
    districts: ["Avinashi Road", "Palladam", "Mangalam Road", "Karumathampatty", "TEKIC"],
    description: "the knitwear capital with factory security solutions"
  }
};

export default function CityLanding() {
  const { city } = useParams<{ city: string }>();
  const [, setLocation] = useLocation();
  
  const citySlug = city?.replace("cctv-installation-", "") || "";
  const cityInfo = cityData[citySlug];
  
  if (!cityInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">City Not Found</h1>
          <Button onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": `Kyro 360 - CCTV Services in ${cityInfo.name}`,
    "description": `Professional CCTV installation and maintenance services in ${cityInfo.name}, Tamil Nadu`,
    "telephone": "+91-9514444063",
    "email": "Support@kyro360.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "2nd Floor, Kyro Tower, Opp to SRV School, Natham Road",
      "addressLocality": "Dindigul",
      "postalCode": "624005",
      "addressRegion": "Tamil Nadu",
      "addressCountry": "IN"
    },
    "areaServed": cityInfo.districts.map(d => ({
      "@type": "Place",
      "name": `${d}, ${cityInfo.name}`
    }))
  };

  return (
    <>
      <SEOHead
        title={`CCTV Installation & Maintenance in ${cityInfo.name} | Kyro 360`}
        description={`Find trusted CCTV installation and maintenance services in ${cityInfo.name}, Tamil Nadu. Professional security camera setup for homes, offices, and commercial properties. Get free quotes today!`}
        keywords={`CCTV installation ${cityInfo.name}, CCTV maintenance ${cityInfo.name}, security cameras ${cityInfo.name}, NVR setup ${cityInfo.name}, surveillance system ${cityInfo.name}, Tamil Nadu CCTV`}
        canonical={`https://www.kyro360.com/services/cctv-installation-${citySlug}`}
        structuredData={structuredData}
      />
      
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="bg-[#0f1c3f] text-white py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              {/* Brand Logo */}
              <div className="mb-6">
                <span className="text-4xl font-extrabold tracking-wide">
                  <span className="text-white">KY</span>
                  <span className="text-[#e31837]">RO</span>
                  <span className="text-white"> 360</span>
                </span>
              </div>
              <div className="flex items-center justify-center gap-2 mb-4">
                <MapPin className="h-5 w-5 text-[hsl(221,83%,60%)]" />
                <span className="text-[hsl(221,83%,60%)] font-medium">{cityInfo.name}, Tamil Nadu</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold mb-6 text-white">
                CCTV Installation & Maintenance in{" "}
                <span className="bg-gradient-to-r from-[hsl(221,83%,60%)] to-[hsl(45,100%,60%)] bg-clip-text text-transparent">{cityInfo.name}</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-300 mb-8">
                Connect with verified CCTV professionals in {cityInfo.description}. 
                Get instant quotes and book services online.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  onClick={() => setLocation("/login")}
                  data-testid="button-get-quote"
                >
                  Get Free Quote
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => setLocation("/login")}
                  data-testid="button-become-provider"
                >
                  Become a Provider
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
              Our Services in {cityInfo.name}
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card data-testid="card-service-installation">
                <CardContent className="p-6 text-center">
                  <Camera className="h-12 w-12 mx-auto mb-4 text-[hsl(221,83%,60%)]" />
                  <h3 className="text-xl font-semibold mb-2" data-testid="text-service-installation-title">CCTV Installation</h3>
                  <p className="text-muted-foreground" data-testid="text-service-installation-desc">
                    Professional installation of IP cameras, dome cameras, PTZ cameras, 
                    and complete surveillance systems for homes and businesses.
                  </p>
                </CardContent>
              </Card>
              <Card data-testid="card-service-maintenance">
                <CardContent className="p-6 text-center">
                  <Wrench className="h-12 w-12 mx-auto mb-4 text-[hsl(221,83%,60%)]" />
                  <h3 className="text-xl font-semibold mb-2" data-testid="text-service-maintenance-title">Maintenance & Repair</h3>
                  <p className="text-muted-foreground" data-testid="text-service-maintenance-desc">
                    Regular maintenance, camera repositioning, cable management, 
                    and quick repair services to keep your system running smoothly.
                  </p>
                </CardContent>
              </Card>
              <Card data-testid="card-service-nvr">
                <CardContent className="p-6 text-center">
                  <Shield className="h-12 w-12 mx-auto mb-4 text-[hsl(221,83%,60%)]" />
                  <h3 className="text-xl font-semibold mb-2" data-testid="text-service-nvr-title">NVR/DVR Support</h3>
                  <p className="text-muted-foreground" data-testid="text-service-nvr-desc">
                    Network Video Recorder setup, configuration, storage expansion, 
                    remote viewing setup, and troubleshooting assistance.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Areas Covered */}
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
              Areas We Cover in {cityInfo.name}
            </h2>
            <div className="flex flex-wrap justify-center gap-3">
              {cityInfo.districts.map((district, i) => (
                <div 
                  key={district}
                  className="bg-background px-4 py-2 rounded-full border flex items-center gap-2"
                  data-testid={`district-badge-${i}`}
                >
                  <CheckCircle className="h-4 w-4 text-[hsl(221,83%,60%)]" />
                  <span data-testid={`text-district-${i}`}>{district}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
              Why Choose Kyro 360 in {cityInfo.name}?
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: Shield, title: "Verified Technicians", desc: "Background-checked and certified professionals" },
                { icon: Star, title: "Quality Assured", desc: "Customer ratings and reviews for transparency" },
                { icon: Phone, title: "Quick Response", desc: "Same-day service for urgent requirements" },
                { icon: CheckCircle, title: "Warranty Support", desc: "Post-installation support and warranty claims" }
              ].map((item, i) => (
                <div key={i} className="text-center" data-testid={`feature-item-${i}`}>
                  <item.icon className="h-10 w-10 mx-auto mb-3 text-[hsl(221,83%,60%)]" />
                  <h3 className="font-semibold mb-1" data-testid={`text-feature-title-${i}`}>{item.title}</h3>
                  <p className="text-sm text-muted-foreground" data-testid={`text-feature-desc-${i}`}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
              Contact Us
            </h2>
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <Card data-testid="card-contact-phone">
                <CardContent className="p-6 text-center">
                  <Phone className="h-10 w-10 mx-auto mb-4 text-[hsl(221,83%,60%)]" />
                  <h3 className="font-semibold mb-2" data-testid="text-contact-phone-title">Call Us</h3>
                  <a 
                    href="tel:+919514444063" 
                    className="text-[hsl(221,83%,60%)] hover:underline"
                    data-testid="link-phone"
                  >
                    +91-9514444063
                  </a>
                </CardContent>
              </Card>
              <Card data-testid="card-contact-email">
                <CardContent className="p-6 text-center">
                  <Mail className="h-10 w-10 mx-auto mb-4 text-[hsl(221,83%,60%)]" />
                  <h3 className="font-semibold mb-2" data-testid="text-contact-email-title">Email Us</h3>
                  <a 
                    href="mailto:Support@kyro360.com" 
                    className="text-[hsl(221,83%,60%)] hover:underline"
                    data-testid="link-email"
                  >
                    Support@kyro360.com
                  </a>
                </CardContent>
              </Card>
              <Card data-testid="card-contact-office">
                <CardContent className="p-6 text-center">
                  <Building2 className="h-10 w-10 mx-auto mb-4 text-[hsl(221,83%,60%)]" />
                  <h3 className="font-semibold mb-2" data-testid="text-contact-office-title">Corporate Office</h3>
                  <p className="text-sm text-muted-foreground" data-testid="text-office-address">
                    2nd Floor, Kyro Tower, Opp to SRV School, Natham Road, Dindigul - 624005
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-[#0f1c3f] text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4" data-testid="text-cta-heading">
              Ready to Secure Your Property in {cityInfo.name}?
            </h2>
            <p className="text-gray-300 mb-8 max-w-2xl mx-auto" data-testid="text-cta-description">
              Join thousands of satisfied customers who trust Kyro 360 for their security needs. 
              Get started with a free consultation today.
            </p>
            <Button 
              size="lg" 
              onClick={() => setLocation("/login")}
              data-testid="button-request-service"
            >
              Request Service Now
            </Button>
          </div>
        </section>

        {/* Footer with local SEO content */}
        <footer className="py-8 border-t">
          <div className="container mx-auto px-4">
            <div className="text-center text-sm text-muted-foreground">
              <p className="mb-2">
                Kyro 360 provides professional CCTV installation, maintenance, and NVR support 
                services across {cityInfo.name} and all of Tamil Nadu.
              </p>
              <p className="mb-4">
                Serving: {cityInfo.districts.join(", ")} and surrounding areas in {cityInfo.name}.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-xs">
                <span data-testid="text-footer-phone">Call: +91-9514444063</span>
                <span>|</span>
                <span data-testid="text-footer-email">Email: Support@kyro360.com</span>
                <span>|</span>
                <span data-testid="text-footer-address">Corporate Office: Dindigul - 624005</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
