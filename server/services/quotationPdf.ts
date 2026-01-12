import PDFDocument from "pdfkit";

interface QuotationItem {
  description: string;
  quantity: number;
  unit: string | null;
  unitPrice: string;
  amount: string;
}

interface QuotationData {
  quotationNumber: string;
  customerType: string;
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
    gstNumber: string | null;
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
      const pageWidth = 595;
      const contentWidth = pageWidth - 100;

      const isExternal = quotation.customerType === "external";

      if (isExternal) {
        const shopName = quotation.provider.shopName || quotation.provider.ownerName || "Partner";
        doc.fontSize(22).fillColor(primaryColor).text(shopName, 50, 50);
        let headerY = 76;
        if (quotation.provider.shopContact) {
          doc.fontSize(10).fillColor(lightGray).text(`Tel: ${quotation.provider.shopContact}`, 50, headerY);
          headerY += 12;
        }
        if (quotation.provider.gstNumber) {
          doc.fontSize(10).fillColor(textColor).text(`GSTIN: ${quotation.provider.gstNumber}`, 50, headerY);
          headerY += 12;
        }
        if (quotation.provider.shopAddress) {
          doc.fontSize(9).fillColor(lightGray).text(quotation.provider.shopAddress, 50, headerY, { width: 250 });
        }
      } else {
        doc.fontSize(22).fillColor(primaryColor).text("KYRO 360", 50, 50);
        doc.fontSize(10).fillColor(lightGray).text("CCTV Services", 50, 76);
      }

      doc.fontSize(18).fillColor(textColor).text("QUOTATION", 350, 50, { width: 195, align: "right" });
      doc.fontSize(10).fillColor(lightGray).text(`#${quotation.quotationNumber}`, 350, 72, { width: 195, align: "right" });

      doc.moveTo(50, 110).lineTo(545, 110).strokeColor(lightGray).lineWidth(0.5).stroke();

      let y = 125;

      if (!isExternal && (quotation.provider.shopName || quotation.provider.ownerName)) {
        doc.fontSize(9).fillColor(primaryColor).text("FROM:", 50, y);
        y += 12;
        doc.fontSize(9).fillColor(textColor);
        if (quotation.provider.shopName) {
          doc.text(quotation.provider.shopName, 50, y);
          y += 11;
        }
        if (quotation.provider.ownerName) {
          doc.text(quotation.provider.ownerName, 50, y);
          y += 11;
        }
        if (quotation.provider.shopAddress) {
          doc.text(quotation.provider.shopAddress, 50, y, { width: 200 });
          y += doc.heightOfString(quotation.provider.shopAddress, { width: 200 });
        }
        if (quotation.provider.shopContact) {
          doc.text(`Tel: ${quotation.provider.shopContact}`, 50, y);
          y += 11;
        }
      }

      let customerY = 125;
      doc.fontSize(9).fillColor(primaryColor).text("BILL TO:", 320, customerY);
      customerY += 12;
      doc.fontSize(9).fillColor(textColor);
      doc.text(quotation.customerName, 320, customerY, { width: 225 });
      customerY += 11;
      if (quotation.customerPhone) {
        doc.text(`Tel: ${quotation.customerPhone}`, 320, customerY);
        customerY += 11;
      }
      if (quotation.customerEmail) {
        doc.text(quotation.customerEmail, 320, customerY);
        customerY += 11;
      }
      if (quotation.customerAddress) {
        doc.text(quotation.customerAddress, 320, customerY, { width: 225 });
        customerY += doc.heightOfString(quotation.customerAddress, { width: 225 });
      }

      y = Math.max(y, customerY) + 15;

      doc.fontSize(9).fillColor(lightGray);
      doc.text(`Date: ${quotation.createdAt ? new Date(quotation.createdAt).toLocaleDateString("en-IN") : "-"}`, 50, y);
      if (quotation.validUntil) {
        doc.text(`Valid Until: ${new Date(quotation.validUntil).toLocaleDateString("en-IN")}`, 320, y, { width: 225, align: "right" });
      }
      y += 18;

      if (quotation.projectDescription) {
        doc.fontSize(9).fillColor(primaryColor).text("PROJECT:", 50, y);
        y += 12;
        doc.fontSize(9).fillColor(textColor).text(quotation.projectDescription, 50, y, { width: contentWidth });
        y += doc.heightOfString(quotation.projectDescription, { width: contentWidth }) + 8;
      }

      y += 8;
      const tableTop = y;
      const colX = {
        desc: 50,
        qty: 255,
        unit: 305,
        price: 365,
        amount: 455,
      };
      const colWidths = {
        desc: 200,
        qty: 45,
        unit: 55,
        price: 85,
        amount: 90,
      };

      doc.rect(50, tableTop, contentWidth, 18).fill(primaryColor);
      doc.fontSize(8).fillColor("#ffffff");
      doc.text("Description", colX.desc + 5, tableTop + 5, { width: colWidths.desc - 10 });
      doc.text("Qty", colX.qty, tableTop + 5, { width: colWidths.qty, align: "center" });
      doc.text("Unit", colX.unit, tableTop + 5, { width: colWidths.unit, align: "center" });
      doc.text("Unit Price", colX.price, tableTop + 5, { width: colWidths.price, align: "right" });
      doc.text("Amount", colX.amount, tableTop + 5, { width: colWidths.amount, align: "right" });

      y = tableTop + 22;
      doc.fillColor(textColor).fontSize(8);

      quotation.items.forEach((item, index) => {
        const isEven = index % 2 === 0;
        const descHeight = doc.heightOfString(item.description, { width: colWidths.desc - 10 });
        const rowHeight = Math.max(16, descHeight + 6);
        
        if (isEven) {
          doc.rect(50, y - 2, contentWidth, rowHeight).fill("#f9fafb");
        }
        doc.fillColor(textColor);
        doc.text(item.description, colX.desc + 5, y, { width: colWidths.desc - 10 });
        doc.text(String(item.quantity), colX.qty, y, { width: colWidths.qty, align: "center" });
        doc.text(item.unit || "nos", colX.unit, y, { width: colWidths.unit, align: "center" });
        doc.text(`${parseFloat(item.unitPrice).toLocaleString("en-IN")}`, colX.price, y, { width: colWidths.price, align: "right" });
        doc.text(`${parseFloat(item.amount).toLocaleString("en-IN")}`, colX.amount, y, { width: colWidths.amount, align: "right" });
        y += rowHeight;
      });

      y += 12;
      doc.moveTo(350, y).lineTo(545, y).strokeColor(lightGray).lineWidth(0.5).stroke();
      y += 8;

      const summaryLabelX = 360;
      const summaryValueX = 455;
      const summaryValueWidth = 90;
      
      doc.fontSize(9).fillColor(textColor);
      doc.text("Subtotal:", summaryLabelX, y);
      doc.text(`${parseFloat(quotation.subtotal).toLocaleString("en-IN")}`, summaryValueX, y, { width: summaryValueWidth, align: "right" });
      y += 14;

      if (quotation.taxRate && quotation.taxAmount) {
        doc.text(`GST (${parseFloat(quotation.taxRate).toFixed(0)}%):`, summaryLabelX, y);
        doc.text(`${parseFloat(quotation.taxAmount).toLocaleString("en-IN")}`, summaryValueX, y, { width: summaryValueWidth, align: "right" });
        y += 14;
      }

      if (quotation.discountAmount && parseFloat(quotation.discountAmount) > 0) {
        doc.text("Discount:", summaryLabelX, y);
        doc.text(`-${parseFloat(quotation.discountAmount).toLocaleString("en-IN")}`, summaryValueX, y, { width: summaryValueWidth, align: "right" });
        y += 14;
      }

      doc.moveTo(350, y).lineTo(545, y).strokeColor(lightGray).lineWidth(0.5).stroke();
      y += 6;
      doc.fontSize(11).fillColor(primaryColor).font("Helvetica-Bold");
      doc.text("Total:", summaryLabelX, y);
      doc.text(`Rs. ${parseFloat(quotation.totalAmount).toLocaleString("en-IN")}`, summaryValueX, y, { width: summaryValueWidth, align: "right" });
      doc.font("Helvetica");
      y += 25;

      if (quotation.notes) {
        doc.fontSize(9).fillColor(primaryColor).text("Notes:", 50, y);
        y += 11;
        doc.fontSize(8).fillColor(textColor).text(quotation.notes, 50, y, { width: contentWidth });
        y += doc.heightOfString(quotation.notes, { width: contentWidth }) + 12;
      }

      if (quotation.termsAndConditions) {
        doc.fontSize(9).fillColor(primaryColor).text("Terms & Conditions:", 50, y);
        y += 11;
        doc.fontSize(8).fillColor(textColor).text(quotation.termsAndConditions, 50, y, { width: contentWidth });
      }

      const pageHeight = doc.page.height;
      doc.fontSize(7).fillColor(lightGray);
      doc.text("Thank you for your business!", 50, pageHeight - 45, { align: "center", width: contentWidth });
      if (!isExternal) {
        doc.text("Generated by Kyro 360 CCTV Services Platform", 50, pageHeight - 35, { align: "center", width: contentWidth });
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
