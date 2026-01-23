import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ReportColumn {
  key: string;
  label: string;
  format?: (value: any, row: any) => string;
}

export interface ReportData {
  title: string;
  columns: ReportColumn[];
  data: any[];
  filters?: Record<string, string>;
  generatedAt?: Date;
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatCurrency(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return '-';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(num);
}

export function exportToExcel(report: ReportData, filename?: string) {
  const headers = report.columns.map(col => col.label);
  const rows = report.data.map(row => 
    report.columns.map(col => {
      const value = row[col.key];
      return col.format ? col.format(value, row) : (value ?? '-');
    })
  );

  const wsData = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  const colWidths = report.columns.map((col, i) => {
    const maxLength = Math.max(
      col.label.length,
      ...rows.map(row => String(row[i] ?? '').length)
    );
    return { wch: Math.min(Math.max(maxLength + 2, 10), 50) };
  });
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Report');

  if (report.filters && Object.keys(report.filters).length > 0) {
    const filterData = [['Filter', 'Value']];
    Object.entries(report.filters).forEach(([key, value]) => {
      if (value) filterData.push([key, value]);
    });
    const filterWs = XLSX.utils.aoa_to_sheet(filterData);
    XLSX.utils.book_append_sheet(wb, filterWs, 'Filters');
  }

  const exportFilename = filename || `${report.title.replace(/\s+/g, '_')}_${formatDate(new Date())}.xlsx`;
  XLSX.writeFile(wb, exportFilename);
}

export function exportToPDF(report: ReportData, filename?: string) {
  const doc = new jsPDF({
    orientation: report.columns.length > 6 ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(report.title, 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${formatDateTime(report.generatedAt || new Date())}`, 14, 22);

  let yPosition = 28;
  if (report.filters && Object.keys(report.filters).length > 0) {
    doc.setFontSize(9);
    const filterText = Object.entries(report.filters)
      .filter(([_, value]) => value)
      .map(([key, value]) => `${key}: ${value}`)
      .join(' | ');
    if (filterText) {
      doc.text(`Filters: ${filterText}`, 14, yPosition);
      yPosition += 6;
    }
  }

  const headers = report.columns.map(col => col.label);
  const rows = report.data.map(row => 
    report.columns.map(col => {
      const value = row[col.key];
      return col.format ? col.format(value, row) : (value ?? '-');
    })
  );

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: yPosition,
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
    margin: { top: 10, left: 14, right: 14 },
  });

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    );
  }

  const exportFilename = filename || `${report.title.replace(/\s+/g, '_')}_${formatDate(new Date())}.pdf`;
  doc.save(exportFilename);
}

export function getDateRangePresets() {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  return {
    today: {
      label: 'Today',
      from: startOfToday,
      to: today
    },
    yesterday: {
      label: 'Yesterday',
      from: new Date(startOfToday.getTime() - 86400000),
      to: new Date(startOfToday.getTime() - 1)
    },
    last7days: {
      label: 'Last 7 Days',
      from: new Date(startOfToday.getTime() - 7 * 86400000),
      to: today
    },
    last30days: {
      label: 'Last 30 Days',
      from: new Date(startOfToday.getTime() - 30 * 86400000),
      to: today
    },
    thisMonth: {
      label: 'This Month',
      from: new Date(today.getFullYear(), today.getMonth(), 1),
      to: today
    },
    lastMonth: {
      label: 'Last Month',
      from: new Date(today.getFullYear(), today.getMonth() - 1, 1),
      to: new Date(today.getFullYear(), today.getMonth(), 0)
    },
    thisYear: {
      label: 'This Year',
      from: new Date(today.getFullYear(), 0, 1),
      to: today
    }
  };
}
