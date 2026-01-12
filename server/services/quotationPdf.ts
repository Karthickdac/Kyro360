import PDFDocument from "pdfkit";
import { PassThrough } from "stream";

interface QuotationItem {
  description: string;
  quantity: number;
  unit: string | null;
  unitPrice: string;
  amount: string;
}

interface QuotationData {
  quotationNumber: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  customerAddress: string | null;
  projectDescription: string | null;
  subtotal: string;
  taxRate: string | null;
  taxAmount: string | null;
  discountAmount: string | null;
  totalAmount: string;
  validUntil: Date | null;
  notes: string | null;
  termsAndConditions: string | null;
  createdAt: Date | null;
  items: QuotationItem[];
  provider: {
    shopName: string | null;
    ownerName: string | null;
    shopAddress: string | null;
    shopContact: string | null;
  };
}

export async function generateQuotationPdf(quotation: QuotationData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const buffers: Buffer[] = [];

      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      doc.on("error", reject);

      const primaryColor = "#1e40af";
      const textColor = "#374151";
      const lightGray = "#9ca3af";

      doc.fontSize(24).fillColor(primaryColor).text("KYRO 360", 50, 50);
      doc.fontSize(10).fillColor(lightGray).text("CCTV Services", 50, 78);

      doc.fontSize(20).fillColor(textColor).text("QUOTATION", 400, 50, { align: "right" });
      doc.fontSize(10).fillColor(lightGray).text(`#${quotation.quotationNumber}`, 400, 78, { align: "right" });

      doc.moveTo(50, 100).lineTo(545, 100).strokeColor(lightGray).lineWidth(0.5).stroke();

      let y = 120;

      if (quotation.provider.shopName || quotation.provider.ownerName) {
        doc.fontSize(10).fillColor(primaryColor).text("FROM:", 50, y);
        y += 15;
        doc.fontSize(10).fillColor(textColor);
        if (quotation.provider.shopName) {
          doc.text(quotation.provider.shopName, 50, y);
          y += 12;
        }
        if (quotation.provider.ownerName) {
          doc.text(quotation.provider.ownerName, 50, y);
          y += 12;
        }
        if (quotation.provider.shopAddress) {
          doc.text(quotation.provider.shopAddress, 50, y, { width: 200 });
          y += doc.heightOfString(quotation.provider.shopAddress, { width: 200 });
        }
        if (quotation.provider.shopContact) {
          doc.text(`Tel: ${quotation.provider.shopContact}`, 50, y);
          y += 12;
        }
      }

      let customerY = 120;
      doc.fontSize(10).fillColor(primaryColor).text("TO:", 350, customerY);
      customerY += 15;
      doc.fontSize(10).fillColor(textColor);
      doc.text(quotation.customerName, 350, customerY);
      customerY += 12;
      if (quotation.customerPhone) {
        doc.text(`Tel: ${quotation.customerPhone}`, 350, customerY);
        customerY += 12;
      }
      if (quotation.customerEmail) {
        doc.text(quotation.customerEmail, 350, customerY);
        customerY += 12;
      }
      if (quotation.customerAddress) {
        doc.text(quotation.customerAddress, 350, customerY, { width: 195 });
        customerY += doc.heightOfString(quotation.customerAddress, { width: 195 });
      }

      y = Math.max(y, customerY) + 20;

      doc.fontSize(10).fillColor(lightGray);
      doc.text(`Date: ${quotation.createdAt ? new Date(quotation.createdAt).toLocaleDateString("en-IN") : "-"}`, 50, y);
      if (quotation.validUntil) {
        doc.text(`Valid Until: ${new Date(quotation.validUntil).toLocaleDateString("en-IN")}`, 350, y, { align: "right" });
      }
      y += 20;

      if (quotation.projectDescription) {
        doc.fontSize(10).fillColor(primaryColor).text("PROJECT DESCRIPTION:", 50, y);
        y += 15;
        doc.fontSize(10).fillColor(textColor).text(quotation.projectDescription, 50, y, { width: 495 });
        y += doc.heightOfString(quotation.projectDescription, { width: 495 }) + 10;
      }

      y += 10;
      const tableTop = y;
      const colWidths = { desc: 200, qty: 50, unit: 60, price: 80, amount: 80 };
      const colX = {
        desc: 50,
        qty: 260,
        unit: 320,
        price: 390,
        amount: 480,
      };

      doc.rect(50, tableTop, 495, 20).fill(primaryColor);
      doc.fontSize(9).fillColor("#ffffff");
      doc.text("Description", colX.desc + 5, tableTop + 6);
      doc.text("Qty", colX.qty, tableTop + 6, { width: colWidths.qty, align: "center" });
      doc.text("Unit", colX.unit, tableTop + 6, { width: colWidths.unit, align: "center" });
      doc.text("Unit Price", colX.price, tableTop + 6, { width: colWidths.price, align: "right" });
      doc.text("Amount", colX.amount, tableTop + 6, { width: colWidths.amount, align: "right" });

      y = tableTop + 25;
      doc.fillColor(textColor).fontSize(9);

      quotation.items.forEach((item, index) => {
        const isEven = index % 2 === 0;
        if (isEven) {
          doc.rect(50, y - 3, 495, 18).fill("#f9fafb");
        }
        doc.fillColor(textColor);
        const descHeight = doc.heightOfString(item.description, { width: colWidths.desc - 10 });
        doc.text(item.description, colX.desc + 5, y, { width: colWidths.desc - 10 });
        doc.text(String(item.quantity), colX.qty, y, { width: colWidths.qty, align: "center" });
        doc.text(item.unit || "nos", colX.unit, y, { width: colWidths.unit, align: "center" });
        doc.text(`₹${parseFloat(item.unitPrice).toLocaleString("en-IN")}`, colX.price, y, { width: colWidths.price, align: "right" });
        doc.text(`₹${parseFloat(item.amount).toLocaleString("en-IN")}`, colX.amount, y, { width: colWidths.amount, align: "right" });
        y += Math.max(18, descHeight + 6);
      });

      y += 10;
      doc.moveTo(350, y).lineTo(545, y).strokeColor(lightGray).lineWidth(0.5).stroke();
      y += 10;

      const summaryX = 400;
      doc.fontSize(10).fillColor(textColor);
      doc.text("Subtotal:", summaryX, y);
      doc.text(`₹${parseFloat(quotation.subtotal).toLocaleString("en-IN")}`, 480, y, { width: 65, align: "right" });
      y += 15;

      if (quotation.taxRate && quotation.taxAmount) {
        doc.text(`GST (${quotation.taxRate}%):`, summaryX, y);
        doc.text(`₹${parseFloat(quotation.taxAmount).toLocaleString("en-IN")}`, 480, y, { width: 65, align: "right" });
        y += 15;
      }

      if (quotation.discountAmount && parseFloat(quotation.discountAmount) > 0) {
        doc.text("Discount:", summaryX, y);
        doc.text(`-₹${parseFloat(quotation.discountAmount).toLocaleString("en-IN")}`, 480, y, { width: 65, align: "right" });
        y += 15;
      }

      doc.moveTo(400, y).lineTo(545, y).strokeColor(lightGray).lineWidth(0.5).stroke();
      y += 8;
      doc.fontSize(12).fillColor(primaryColor).font("Helvetica-Bold");
      doc.text("Total:", summaryX, y);
      doc.text(`₹${parseFloat(quotation.totalAmount).toLocaleString("en-IN")}`, 480, y, { width: 65, align: "right" });
      doc.font("Helvetica");
      y += 30;

      if (quotation.notes) {
        doc.fontSize(10).fillColor(primaryColor).text("Notes:", 50, y);
        y += 12;
        doc.fontSize(9).fillColor(textColor).text(quotation.notes, 50, y, { width: 495 });
        y += doc.heightOfString(quotation.notes, { width: 495 }) + 15;
      }

      if (quotation.termsAndConditions) {
        doc.fontSize(10).fillColor(primaryColor).text("Terms & Conditions:", 50, y);
        y += 12;
        doc.fontSize(9).fillColor(textColor).text(quotation.termsAndConditions, 50, y, { width: 495 });
      }

      const pageHeight = doc.page.height;
      doc.fontSize(8).fillColor(lightGray);
      doc.text("Thank you for your business!", 50, pageHeight - 50, { align: "center", width: 495 });
      doc.text("Generated by Kyro 360 CCTV Services Platform", 50, pageHeight - 38, { align: "center", width: 495 });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
