import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Package, ShoppingCart, Check } from "lucide-react";
import type { Product } from "@shared/schema";

interface CompareProductsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  products: Product[];
  onRemove: (productId: number) => void;
  onClear: () => void;
  onAddToCart?: (productId: number) => void;
  cartProductIds?: number[];
  priceType?: "customer" | "partner";
}

export function CompareProductsDialog({
  open,
  onOpenChange,
  products,
  onRemove,
  onClear,
  onAddToCart,
  cartProductIds = [],
  priceType = "customer",
}: CompareProductsDialogProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN").format(price);
  };

  const getPrice = (product: Product) => {
    return priceType === "customer"
      ? Number(product.customerPrice)
      : Number(product.partnerPrice);
  };

  const allSpecKeys = Array.from(
    new Set(
      products.flatMap((p) =>
        p.specifications ? Object.keys(p.specifications) : []
      )
    )
  ).sort();

  const basicFields = [
    { key: "brand", label: "Brand" },
    { key: "category", label: "Category" },
    { key: "inStock", label: "Availability" },
  ];

  if (products.length === 0) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0">
        <DialogHeader className="p-4 md:p-6 pb-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <DialogTitle>Compare Products</DialogTitle>
              <DialogDescription>
                Comparing {products.length} product{products.length !== 1 ? "s" : ""}
              </DialogDescription>
            </div>
            <Button variant="outline" size="sm" onClick={onClear} data-testid="button-clear-compare">
              Clear All
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-120px)]">
          <div className="p-4 md:p-6 pt-4">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[600px]">
                <thead>
                  <tr>
                    <th className="text-left p-3 border-b bg-muted/50 w-32 md:w-40">
                      Specification
                    </th>
                    {products.map((product) => (
                      <th
                        key={product.id}
                        className="p-3 border-b bg-muted/50 text-center relative min-w-[150px]"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute top-1 right-1 p-1"
                          onClick={() => onRemove(product.id)}
                          data-testid={`button-remove-compare-${product.id}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                        <div className="space-y-2">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-20 h-20 object-contain mx-auto bg-white dark:bg-gray-100 rounded"
                            />
                          ) : (
                            <div className="w-20 h-20 bg-muted flex items-center justify-center mx-auto rounded">
                              <Package className="w-8 h-8 text-muted-foreground" />
                            </div>
                          )}
                          <p className="font-medium text-sm line-clamp-2">{product.name}</p>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="hover:bg-muted/30">
                    <td className="p-3 border-b font-medium text-muted-foreground">
                      Price
                    </td>
                    {products.map((product) => (
                      <td
                        key={product.id}
                        className="p-3 border-b text-center font-bold text-lg"
                        data-testid={`compare-price-${product.id}`}
                      >
                        Rs.{formatPrice(getPrice(product))}
                      </td>
                    ))}
                  </tr>

                  {basicFields.map((field) => (
                    <tr key={field.key} className="hover:bg-muted/30">
                      <td className="p-3 border-b font-medium text-muted-foreground">
                        {field.label}
                      </td>
                      {products.map((product) => (
                        <td key={product.id} className="p-3 border-b text-center">
                          {field.key === "inStock" ? (
                            <Badge
                              variant={product.inStock ? "default" : "secondary"}
                              className={
                                product.inStock
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                  : ""
                              }
                            >
                              {product.inStock ? "In Stock" : "Out of Stock"}
                            </Badge>
                          ) : (
                            (product as any)[field.key] || "-"
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}

                  {allSpecKeys.length > 0 && (
                    <tr>
                      <td
                        colSpan={products.length + 1}
                        className="p-3 bg-muted/50 font-semibold text-sm uppercase tracking-wide"
                      >
                        Specifications
                      </td>
                    </tr>
                  )}

                  {allSpecKeys.map((specKey) => (
                    <tr key={specKey} className="hover:bg-muted/30">
                      <td className="p-3 border-b font-medium text-muted-foreground capitalize">
                        {specKey.replace(/_/g, " ")}
                      </td>
                      {products.map((product) => (
                        <td key={product.id} className="p-3 border-b text-center">
                          {product.specifications?.[specKey] || "-"}
                        </td>
                      ))}
                    </tr>
                  ))}

                  {onAddToCart && (
                    <tr>
                      <td className="p-3 font-medium text-muted-foreground">
                        Actions
                      </td>
                      {products.map((product) => {
                        const isInCart = cartProductIds.includes(product.id);
                        return (
                          <td key={product.id} className="p-3 text-center">
                            <Button
                              size="sm"
                              variant={isInCart ? "secondary" : "default"}
                              onClick={() => onAddToCart(product.id)}
                              disabled={!product.inStock}
                              data-testid={`compare-add-cart-${product.id}`}
                            >
                              {isInCart ? (
                                <>
                                  <Check className="w-4 h-4 mr-1" />
                                  In Cart
                                </>
                              ) : (
                                <>
                                  <ShoppingCart className="w-4 h-4 mr-1" />
                                  Add to Cart
                                </>
                              )}
                            </Button>
                          </td>
                        );
                      })}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
