import { format } from "date-fns";
import { Printer, MapPin, Phone, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Order, OrderItem, Product } from "@shared/schema";

type OrderWithItems = Order & { items: (OrderItem & { product: Product })[] };

interface ShippingLabelProps {
  order: OrderWithItems;
}

export function ShippingLabel({ order }: ShippingLabelProps) {
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Shipping Label - Order #${order.id}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; padding: 20px; }
            .label-container { 
              border: 3px solid #000; 
              padding: 20px; 
              max-width: 400px; 
              margin: 0 auto;
            }
            .header { 
              text-align: center; 
              border-bottom: 2px solid #000; 
              padding-bottom: 15px; 
              margin-bottom: 15px; 
            }
            .company-name { font-size: 20px; font-weight: bold; }
            .company-tagline { font-size: 10px; color: #666; margin-top: 4px; }
            .section { margin-bottom: 15px; }
            .section-title { 
              font-size: 11px; 
              font-weight: bold; 
              text-transform: uppercase; 
              color: #666; 
              margin-bottom: 5px;
              letter-spacing: 1px;
            }
            .address-block {
              background: #f5f5f5;
              padding: 15px;
              border: 1px solid #ddd;
            }
            .recipient-name { font-size: 18px; font-weight: bold; margin-bottom: 8px; }
            .address-line { font-size: 14px; line-height: 1.6; }
            .phone { font-size: 14px; font-weight: bold; margin-top: 10px; }
            .order-info { 
              display: flex; 
              justify-content: space-between; 
              border-top: 2px dashed #000; 
              padding-top: 15px; 
              margin-top: 15px;
            }
            .order-detail { text-align: center; }
            .order-label { font-size: 10px; color: #666; text-transform: uppercase; }
            .order-value { font-size: 14px; font-weight: bold; margin-top: 2px; }
            .barcode-placeholder {
              text-align: center;
              padding: 10px;
              border: 1px dashed #999;
              margin-top: 15px;
              font-size: 12px;
              color: #666;
            }
            .items-count {
              text-align: center;
              font-size: 16px;
              font-weight: bold;
              background: #000;
              color: #fff;
              padding: 8px;
              margin-top: 15px;
            }
            @media print { 
              body { padding: 0; }
              .label-container { border-width: 2px; }
            }
          </style>
        </head>
        <body>
          <div class="label-container">
            <div class="header">
              <div class="company-name">KYRO 360</div>
              <div class="company-tagline">CCTV Installation & Security Solutions</div>
            </div>
            
            <div class="section">
              <div class="section-title">Ship To:</div>
              <div class="address-block">
                <div class="recipient-name">${order.billingName}</div>
                <div class="address-line">${order.billingAddress}</div>
                <div class="address-line">${order.billingCity}, ${order.billingState}</div>
                <div class="address-line">PIN: ${order.billingZip}</div>
                <div class="phone">Tel: ${order.billingPhone}</div>
              </div>
            </div>
            
            <div class="order-info">
              <div class="order-detail">
                <div class="order-label">Order ID</div>
                <div class="order-value">#${order.id}</div>
              </div>
              <div class="order-detail">
                <div class="order-label">Date</div>
                <div class="order-value">${order.createdAt ? format(new Date(order.createdAt), "dd/MM/yy") : "N/A"}</div>
              </div>
              <div class="order-detail">
                <div class="order-label">Type</div>
                <div class="order-value">${order.userType?.toUpperCase() || "CUSTOMER"}</div>
              </div>
            </div>
            
            <div class="items-count">
              ${order.items.length} ITEM${order.items.length > 1 ? 'S' : ''} | ${order.items.reduce((sum, item) => sum + item.quantity, 0)} UNITS
            </div>
            
            <div class="barcode-placeholder">
              ORDER-${String(order.id).padStart(6, '0')}
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={handlePrint} data-testid="button-print-shipping-label">
          <Printer className="h-4 w-4 mr-2" />
          Print Shipping Label
        </Button>
      </div>

      <div className="border-2 border-foreground rounded-lg p-5 max-w-md mx-auto bg-card">
        <div className="text-center border-b-2 border-foreground pb-4 mb-4">
          <h2 className="text-xl font-bold">KYRO 360</h2>
          <p className="text-xs text-muted-foreground">CCTV Installation & Security Solutions</p>
        </div>
        
        <div className="mb-4">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Ship To:</p>
          <div className="bg-muted/50 p-4 rounded-md border">
            <p className="text-lg font-bold mb-2">{order.billingName}</p>
            <p className="text-sm">{order.billingAddress}</p>
            <p className="text-sm">{order.billingCity}, {order.billingState}</p>
            <p className="text-sm">PIN: {order.billingZip}</p>
            <p className="text-sm font-bold mt-2 flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {order.billingPhone}
            </p>
          </div>
        </div>
        
        <div className="flex justify-between border-t-2 border-dashed border-foreground pt-4 mt-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase">Order ID</p>
            <p className="font-bold">#{order.id}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase">Date</p>
            <p className="font-bold">{order.createdAt ? format(new Date(order.createdAt), "dd/MM/yy") : "N/A"}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase">Type</p>
            <p className="font-bold">{order.userType?.toUpperCase() || "CUSTOMER"}</p>
          </div>
        </div>
        
        <div className="bg-foreground text-background text-center py-2 mt-4 rounded font-bold flex items-center justify-center gap-2">
          <Package className="h-4 w-4" />
          {order.items.length} ITEM{order.items.length > 1 ? 'S' : ''} | {order.items.reduce((sum, item) => sum + item.quantity, 0)} UNITS
        </div>
        
        <div className="text-center border border-dashed border-muted-foreground p-2 mt-4 text-sm text-muted-foreground">
          ORDER-{String(order.id).padStart(6, '0')}
        </div>
      </div>
    </div>
  );
}
