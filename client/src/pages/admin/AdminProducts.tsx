import { useProducts, useCreateProduct } from "@/hooks/use-products";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema } from "@shared/schema";

export default function AdminProducts() {
  const { data: products, isLoading } = useProducts();

  if (isLoading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-display">Product Catalog</h1>
          <p className="text-muted-foreground">Manage e-commerce inventory.</p>
        </div>
        <CreateProductDialog />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products?.map((product: any) => (
          <Card key={product.id} className="group overflow-hidden hover:shadow-xl transition-all duration-300">
            <div className="aspect-square bg-muted relative overflow-hidden">
               {/* Use placeholder if no image */}
               <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-300">
                 <ShoppingBag className="w-16 h-16" />
               </div>
               {product.imageUrl && (
                 <img 
                   src={product.imageUrl} 
                   alt={product.name} 
                   className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" 
                 />
               )}
            </div>
            <CardContent className="p-4">
              <h3 className="font-bold truncate">{product.name}</h3>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{product.description}</p>
              <div className="font-bold text-lg text-primary">${product.price}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CreateProductDialog() {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCreateProduct();
  
  const form = useForm({
    resolver: zodResolver(insertProductSchema),
  });

  const onSubmit = (data: any) => {
    mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" /> Add Product
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Product</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Product Name</Label>
            <Input {...form.register("name")} />
          </div>
          <div>
            <Label>Description</Label>
            <Input {...form.register("description")} />
          </div>
          <div>
            <Label>Price</Label>
            <Input type="number" step="0.01" {...form.register("price")} />
          </div>
          <div>
            <Label>Image URL (Optional)</Label>
            <Input {...form.register("imageUrl")} placeholder="https://..." />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="animate-spin mr-2" />} Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
