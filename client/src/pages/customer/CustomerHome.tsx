import { useServices } from "@/hooks/use-services";
import { CreateLeadDialog } from "@/components/CreateLeadDialog";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Star } from "lucide-react";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function CustomerHome() {
  const [category, setCategory] = useState("");
  const { data: services, isLoading } = useServices(undefined, category);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 p-8 rounded-2xl text-white shadow-xl shadow-blue-900/10">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold font-display">Find CCTV Experts</h1>
          <p className="text-blue-100 max-w-xl">
            Connect with top-rated security professionals in your area.
          </p>
        </div>
        <CreateLeadDialog />
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-xl border border-border/50 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder="Search for services (e.g. Installation, Repair)..." 
            className="pl-10 border-0 bg-muted/50 focus-visible:ring-0 focus-visible:bg-muted transition-colors"
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services?.map((service: any) => (
            <Card key={service.id} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg">{service.name}</h3>
                    <p className="text-sm text-muted-foreground capitalize">{service.category}</p>
                  </div>
                  <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                    ${service.price}
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {service.description}
                </p>

                <div className="pt-4 border-t flex items-center gap-4 text-sm text-muted-foreground">
                   <div className="flex items-center gap-1">
                     <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                     <span className="font-medium text-foreground">4.8</span>
                   </div>
                   <div className="flex items-center gap-1">
                     <MapPin className="w-4 h-4" />
                     <span>Provider #{service.providerId}</span>
                   </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {services?.length === 0 && (
             <div className="col-span-full text-center py-20 bg-muted/20 rounded-2xl border border-dashed">
               <p className="text-muted-foreground">No services found matching your search.</p>
             </div>
          )}
        </div>
      )}
    </div>
  );
}
