import { useProducts, useCreateOrder } from "@/hooks/use-products";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, ShoppingCart } from "lucide-react";

export default function ProviderShop() {
  const { data: products, isLoading } = useProducts();
  const { mutate: buy, isPending } = useCreateOrder();

  const handleBuy = (productId: number) => {
    // Simple 1-click buy for demo
    buy({ items: [{ productId, quantity: 1 }] });
  };

  if (isLoading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-display">Equipment Shop</h1>
          <p className="text-muted-foreground">Purchase professional CCTV gear at wholesale prices.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {products?.map((product: any) => (
          <Card key={product.id} className="group overflow-hidden hover:shadow-xl transition-all duration-300">
            <div className="aspect-video bg-muted relative overflow-hidden">
               {product.imageUrl ? (
                 <img 
                   src={product.imageUrl} 
                   alt={product.name} 
                   className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" 
                 />
               ) : (
                 <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                   <ShoppingCart className="w-12 h-12" />
                 </div>
               )}
            </div>
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold truncate text-lg">{product.name}</h3>
                  <div className="font-bold text-xl text-primary mt-1">${product.price}</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{product.description}</p>
              
              <Button 
                className="w-full" 
                onClick={() => handleBuy(product.id)}
                disabled={isPending}
              >
                Buy Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
