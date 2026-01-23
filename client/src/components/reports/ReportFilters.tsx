import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, FileSpreadsheet, FileText, Filter, RotateCcw } from "lucide-react";
import { getDateRangePresets } from "@/lib/report-utils";

interface DateRangeFilterProps {
  fromDate: string;
  toDate: string;
  onFromDateChange: (date: string) => void;
  onToDateChange: (date: string) => void;
}

export function DateRangeFilter({ fromDate, toDate, onFromDateChange, onToDateChange }: DateRangeFilterProps) {
  const presets = getDateRangePresets();
  
  const applyPreset = (preset: keyof typeof presets) => {
    const range = presets[preset];
    onFromDateChange(range.from.toISOString().split('T')[0]);
    onToDateChange(range.to.toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {Object.entries(presets).map(([key, { label }]) => (
          <Button
            key={key}
            variant="outline"
            size="sm"
            onClick={() => applyPreset(key as keyof typeof presets)}
            className="text-xs h-7"
            data-testid={`preset-${key}`}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="flex gap-2">
        <div className="flex-1">
          <Label className="text-xs">From Date</Label>
          <Input
            type="date"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
            className="h-9"
            data-testid="filter-from-date"
          />
        </div>
        <div className="flex-1">
          <Label className="text-xs">To Date</Label>
          <Input
            type="date"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
            className="h-9"
            data-testid="filter-to-date"
          />
        </div>
      </div>
    </div>
  );
}

interface SelectFilterProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  placeholder?: string;
  testId?: string;
}

export function SelectFilter({ label, value, options, onChange, placeholder = "All", testId }: SelectFilterProps) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-9" data-testid={testId}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{placeholder}</SelectItem>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

interface ReportActionsProps {
  onExportPDF: () => void;
  onExportExcel: () => void;
  onReset: () => void;
  onApplyFilters: () => void;
  isLoading?: boolean;
}

export function ReportActions({ onExportPDF, onExportExcel, onReset, onApplyFilters, isLoading }: ReportActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={onApplyFilters} disabled={isLoading} data-testid="btn-apply-filters">
        <Filter className="w-4 h-4 mr-2" />
        Apply Filters
      </Button>
      <Button variant="outline" onClick={onReset} data-testid="btn-reset-filters">
        <RotateCcw className="w-4 h-4 mr-2" />
        Reset
      </Button>
      <Button variant="outline" onClick={onExportPDF} disabled={isLoading} data-testid="btn-export-pdf">
        <FileText className="w-4 h-4 mr-2" />
        Export PDF
      </Button>
      <Button variant="outline" onClick={onExportExcel} disabled={isLoading} data-testid="btn-export-excel">
        <FileSpreadsheet className="w-4 h-4 mr-2" />
        Export Excel
      </Button>
    </div>
  );
}

interface ReportContainerProps {
  title: string;
  children: React.ReactNode;
  filterSection: React.ReactNode;
  actions: React.ReactNode;
}

export function ReportContainer({ title, children, filterSection, actions }: ReportContainerProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      
      <Card>
        <CardContent className="pt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filterSection}
          </div>
          <div className="flex justify-between items-center pt-2 border-t">
            {actions}
          </div>
        </CardContent>
      </Card>
      
      {children}
    </div>
  );
}
