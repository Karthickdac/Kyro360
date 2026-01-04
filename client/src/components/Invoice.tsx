import { format } from "date-fns";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Order, OrderItem, Product } from "@shared/schema";

type OrderWithItems = Order & { items: (OrderItem & { product: Product })[] };

interface InvoiceProps {
  order: OrderWithItems;
  isPartnerPricing?: boolean;
}

const GST_RATE = 0.18;

export function Invoice({ order, isPartnerPricing = false }: InvoiceProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price);
  };

  const calculateItemTotal = (item: OrderItem & { product: Product }) => {
    const price = isPartnerPricing ? Number(item.product.partnerPrice) : Number(item.product.customerPrice);
    return price * item.quantity;
  };

  const subtotal = order.items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  const baseAmount = subtotal / (1 + GST_RATE);
  const cgst = baseAmount * (GST_RATE / 2);
  const sgst = baseAmount * (GST_RATE / 2);
  const totalGst = cgst + sgst;

  const handlePrint = () => {
    const printContent = document.getElementById('invoice-content');
    if (!printContent) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice #${order.id}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
            .invoice-header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .company-name { font-size: 24px; font-weight: bold; color: #1a1a1a; }
            .company-tagline { font-size: 12px; color: #666; margin-top: 4px; }
            .invoice-title { font-size: 20px; margin-top: 10px; }
            .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
            .invoice-details-left, .invoice-details-right { width: 48%; }
            .section-title { font-weight: bold; font-size: 14px; margin-bottom: 8px; color: #1a1a1a; }
            .address-line { font-size: 12px; line-height: 1.6; color: #444; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th { background: #f5f5f5; padding: 10px; text-align: left; font-size: 12px; border-bottom: 2px solid #333; }
            td { padding: 10px; font-size: 12px; border-bottom: 1px solid #ddd; }
            .text-right { text-align: right; }
            .summary-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; }
            .summary-section { width: 300px; margin-left: auto; margin-top: 20px; }
            .total-row { font-weight: bold; font-size: 16px; border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; }
            .gst-info { background: #f9f9f9; padding: 15px; margin-top: 20px; font-size: 11px; }
            .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #666; border-top: 1px solid #ddd; padding-top: 20px; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <div class="invoice-header">
            <div class="company-name">KYRO 360</div>
            <div class="company-tagline">CCTV Installation & Security Solutions</div>
            <div class="invoice-title">TAX INVOICE</div>
          </div>
          
          <div class="invoice-details">
            <div class="invoice-details-left">
              <div class="section-title">Bill To:</div>
              <div class="address-line">${order.billingName}</div>
              <div class="address-line">${order.billingAddress}</div>
              <div class="address-line">${order.billingCity}, ${order.billingState} - ${order.billingZip}</div>
              <div class="address-line">Phone: ${order.billingPhone}</div>
              <div class="address-line">Email: ${order.billingEmail}</div>
            </div>
            <div class="invoice-details-right" style="text-align: right;">
              <div class="section-title">Invoice Details:</div>
              <div class="address-line">Invoice No: INV-${String(order.id).padStart(6, '0')}</div>
              <div class="address-line">Order ID: #${order.id}</div>
              <div class="address-line">Date: ${order.createdAt ? format(new Date(order.createdAt), "dd MMM yyyy") : "N/A"}</div>
              <div class="address-line" style="margin-top: 10px;">GSTIN: 33AAACK1234A1Z5</div>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th style="width: 40px;">#</th>
                <th>Description</th>
                <th class="text-right" style="width: 80px;">Qty</th>
                <th class="text-right" style="width: 120px;">Unit Price</th>
                <th class="text-right" style="width: 120px;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map((item, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${item.product.name}</td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">Rs. ${formatPrice(isPartnerPricing ? Number(item.product.partnerPrice) : Number(item.product.customerPrice))}</td>
                  <td class="text-right">Rs. ${formatPrice(calculateItemTotal(item))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="summary-section">
            <div class="summary-row">
              <span>Subtotal (incl. GST):</span>
              <span>Rs. ${formatPrice(subtotal)}</span>
            </div>
            <div class="summary-row">
              <span>Taxable Amount:</span>
              <span>Rs. ${formatPrice(baseAmount)}</span>
            </div>
            <div class="summary-row">
              <span>CGST (9%):</span>
              <span>Rs. ${formatPrice(cgst)}</span>
            </div>
            <div class="summary-row">
              <span>SGST (9%):</span>
              <span>Rs. ${formatPrice(sgst)}</span>
            </div>
            <div class="summary-row total-row">
              <span>Total Amount:</span>
              <span>Rs. ${formatPrice(subtotal)}</span>
            </div>
          </div>
          
          <div class="gst-info">
            <strong>GST Summary:</strong><br/>
            Total GST (18%): Rs. ${formatPrice(totalGst)} (CGST: Rs. ${formatPrice(cgst)} + SGST: Rs. ${formatPrice(sgst)})<br/>
            HSN Code: 8525 (CCTV Cameras & Equipment)
          </div>
          
          <div class="footer">
            <p>Thank you for your business!</p>
            <p style="margin-top: 8px;">This is a computer generated invoice and does not require a signature.</p>
            <p style="margin-top: 4px;">For queries, contact: support@kyro360.com | +91 98765 43210</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 justify-end print:hidden">
        <Button variant="outline" size="sm" onClick={handlePrint} data-testid="button-print-invoice">
          <Printer className="h-4 w-4 mr-2" />
          Print Invoice
        </Button>
      </div>

      <div id="invoice-content" className="border rounded-lg p-6 bg-card">
        <div className="text-center border-b pb-4 mb-4">
          <h2 className="text-xl font-bold">KYRO 360</h2>
          <p className="text-xs text-muted-foreground">CCTV Installation & Security Solutions</p>
          <p className="text-lg font-semibold mt-2">TAX INVOICE</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div>
            <p className="font-semibold mb-1">Bill To:</p>
            <p>{order.billingName}</p>
            <p>{order.billingAddress}</p>
            <p>{order.billingCity}, {order.billingState} - {order.billingZip}</p>
            <p>Phone: {order.billingPhone}</p>
            <p>Email: {order.billingEmail}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold mb-1">Invoice Details:</p>
            <p>Invoice No: INV-{String(order.id).padStart(6, '0')}</p>
            <p>Order ID: #{order.id}</p>
            <p>Date: {order.createdAt ? format(new Date(order.createdAt), "dd MMM yyyy") : "N/A"}</p>
            <p className="mt-2 text-muted-foreground">GSTIN: 33AAACK1234A1Z5</p>
          </div>
        </div>

        <div className="border rounded-md overflow-hidden mb-4">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-2 text-left w-10">#</th>
                <th className="p-2 text-left">Description</th>
                <th className="p-2 text-right w-16">Qty</th>
                <th className="p-2 text-right w-24">Unit Price</th>
                <th className="p-2 text-right w-24">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={item.id} className="border-t">
                  <td className="p-2">{index + 1}</td>
                  <td className="p-2">{item.product.name}</td>
                  <td className="p-2 text-right">{item.quantity}</td>
                  <td className="p-2 text-right">
                    Rs. {formatPrice(isPartnerPricing ? Number(item.product.partnerPrice) : Number(item.product.customerPrice))}
                  </td>
                  <td className="p-2 text-right">
                    Rs. {formatPrice(calculateItemTotal(item))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <div className="w-64 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal (incl. GST):</span>
              <span>Rs. {formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Taxable Amount:</span>
              <span>Rs. {formatPrice(baseAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">CGST (9%):</span>
              <span>Rs. {formatPrice(cgst)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">SGST (9%):</span>
              <span>Rs. {formatPrice(sgst)}</span>
            </div>
            <div className="flex justify-between font-bold pt-2 border-t">
              <span>Total Amount:</span>
              <span>Rs. {formatPrice(subtotal)}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-muted/50 rounded-md text-xs">
          <p className="font-semibold">GST Summary:</p>
          <p>Total GST (18%): Rs. {formatPrice(totalGst)} (CGST: Rs. {formatPrice(cgst)} + SGST: Rs. {formatPrice(sgst)})</p>
          <p>HSN Code: 8525 (CCTV Cameras & Equipment)</p>
        </div>

        <div className="mt-6 text-center text-xs text-muted-foreground border-t pt-4">
          <p>Thank you for your business!</p>
          <p className="mt-1">This is a computer generated invoice and does not require a signature.</p>
          <p className="mt-1">For queries, contact: support@kyro360.com | +91 98765 43210</p>
        </div>
      </div>
    </div>
  );
}
