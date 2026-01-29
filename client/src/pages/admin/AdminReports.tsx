import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, Building2, Package, ShoppingCart, Target, Camera, AlertTriangle, HardHat } from "lucide-react";
import { DateRangeFilter, SelectFilter, ReportActions, ReportContainer } from "@/components/reports/ReportFilters";
import { exportToPDF, exportToExcel, formatDate, formatCurrency, type ReportData, type ReportColumn } from "@/lib/report-utils";
import { districtsList, getCitiesForDistrict } from "@/lib/tamilnadu-locations";
import { AppShell } from "@/components/AppShell";

const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "assigned", label: "Assigned" },
  { value: "site_visit_scheduled", label: "Site Visit Scheduled" },
  { value: "site_visit_done", label: "Site Visit Done" },
  { value: "quotation_sent", label: "Quotation Sent" },
  { value: "quotation_approved", label: "Quotation Approved" },
  { value: "work_in_progress", label: "Work In Progress" },
  { value: "work_completed", label: "Work Completed" },
  { value: "payment_pending", label: "Payment Pending" },
  { value: "payment_collected", label: "Payment Collected" },
  { value: "closed", label: "Closed" },
  { value: "cancelled", label: "Cancelled" },
];

const PRIORITIES = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
];

const SOURCES = [
  { value: "web", label: "Web" },
  { value: "call", label: "Call" },
  { value: "manual", label: "Manual" },
];

const ORDER_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "payment_initiated", label: "Payment Initiated" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

const PAYMENT_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
];

const WORKER_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const NVR_ISSUE_STATUSES = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const SEVERITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

function CustomerReport() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [district, setDistrict] = useState("all");
  const [city, setCity] = useState("all");
  const [isRegistered, setIsRegistered] = useState("all");
  const [applyFilters, setApplyFilters] = useState(false);

  const cities = district && district !== "all" ? getCitiesForDistrict(district) : [];

  const queryParams = new URLSearchParams();
  if (fromDate) queryParams.set("fromDate", fromDate);
  if (toDate) queryParams.set("toDate", toDate);
  if (district !== "all") queryParams.set("district", district);
  if (city !== "all") queryParams.set("city", city);
  if (isRegistered !== "all") queryParams.set("isRegistered", isRegistered);

  const { data: customers = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/reports/customers", { fromDate, toDate, district, city, isRegistered }],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reports/customers?${queryParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch customers report");
      return res.json();
    },
    enabled: applyFilters,
  });

  const columns: ReportColumn[] = [
    { key: "_index", label: "S.No" },
    { key: "fullName", label: "Name" },
    { key: "phoneNumber", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "district", label: "District" },
    { key: "city", label: "City" },
    { key: "createdAt", label: "Registered On", format: (v) => formatDate(v) },
  ];

  const customersWithIndex = customers.map((c: any, i: number) => ({ ...c, _index: i + 1 }));

  const handleExportPDF = () => {
    const report: ReportData = {
      title: "Customer Report",
      columns,
      data: customersWithIndex,
      filters: { "Date Range": fromDate && toDate ? `${fromDate} to ${toDate}` : "All", District: district !== "all" ? district : "All", City: city !== "all" ? city : "All" },
      generatedAt: new Date(),
    };
    exportToPDF(report);
  };

  const handleExportExcel = () => {
    const report: ReportData = { title: "Customer Report", columns, data: customersWithIndex, filters: { "Date Range": fromDate && toDate ? `${fromDate} to ${toDate}` : "All", District: district !== "all" ? district : "All" }, generatedAt: new Date() };
    exportToExcel(report);
  };

  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setDistrict("all");
    setCity("all");
    setIsRegistered("all");
    setApplyFilters(false);
  };

  return (
    <ReportContainer
      title="Customer Report"
      filterSection={
        <>
          <div className="md:col-span-2">
            <DateRangeFilter fromDate={fromDate} toDate={toDate} onFromDateChange={setFromDate} onToDateChange={setToDate} />
          </div>
          <SelectFilter label="District" value={district} options={districtsList.map(d => ({ value: d, label: d }))} onChange={(v) => { setDistrict(v); setCity("all"); }} testId="filter-district" />
          <SelectFilter label="City" value={city} options={cities.map(c => ({ value: c, label: c }))} onChange={setCity} testId="filter-city" />
          <SelectFilter label="Registration Status" value={isRegistered} options={[{ value: "true", label: "Registered" }, { value: "false", label: "Not Registered" }]} onChange={setIsRegistered} testId="filter-registered" />
        </>
      }
      actions={<ReportActions onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} onReset={resetFilters} onApplyFilters={() => setApplyFilters(true)} isLoading={isLoading} />}
    >
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" />Customers ({customers.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
          ) : customers.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No customers found. Apply filters to generate report.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>{columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}</TableRow></TableHeader>
                <TableBody>
                  {customersWithIndex.map((customer: any) => (
                    <TableRow key={customer.id}>
                      {columns.map(col => <TableCell key={col.key}>{col.format ? col.format(customer[col.key], customer) : (customer[col.key] || "-")}</TableCell>)}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </ReportContainer>
  );
}

function PartnerReport() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [district, setDistrict] = useState("all");
  const [subscriptionStatus, setSubscriptionStatus] = useState("all");
  const [isVerified, setIsVerified] = useState("all");
  const [applyFilters, setApplyFilters] = useState(false);

  const partnerParams = new URLSearchParams();
  if (fromDate) partnerParams.set("fromDate", fromDate);
  if (toDate) partnerParams.set("toDate", toDate);
  if (district !== "all") partnerParams.set("district", district);
  if (subscriptionStatus !== "all") partnerParams.set("subscriptionStatus", subscriptionStatus);
  if (isVerified !== "all") partnerParams.set("isVerified", isVerified);

  const { data: partners = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/reports/partners", { fromDate, toDate, district, subscriptionStatus, isVerified }],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reports/partners?${partnerParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch partners report");
      return res.json();
    },
    enabled: applyFilters,
  });

  const columns: ReportColumn[] = [
    { key: "id", label: "ID" },
    { key: "shopName", label: "Shop Name" },
    { key: "ownerName", label: "Owner" },
    { key: "phoneNumber", label: "Phone" },
    { key: "shopDistrict", label: "District" },
    { key: "shopCity", label: "City" },
    { key: "subscriptionActive", label: "Subscription", format: (v) => v ? "Active" : "Inactive" },
    { key: "isVerified", label: "Verified", format: (v) => v ? "Yes" : "No" },
    { key: "rating", label: "Rating" },
    { key: "createdAt", label: "Joined", format: (v) => formatDate(v) },
  ];

  const handleExportPDF = () => {
    const report: ReportData = { title: "Partner Report", columns, data: partners, filters: { "Date Range": fromDate && toDate ? `${fromDate} to ${toDate}` : "All", District: district !== "all" ? district : "All", Subscription: subscriptionStatus !== "all" ? subscriptionStatus : "All" }, generatedAt: new Date() };
    exportToPDF(report);
  };

  const handleExportExcel = () => {
    const report: ReportData = { title: "Partner Report", columns, data: partners, generatedAt: new Date() };
    exportToExcel(report);
  };

  const resetFilters = () => { setFromDate(""); setToDate(""); setDistrict("all"); setSubscriptionStatus("all"); setIsVerified("all"); setApplyFilters(false); };

  return (
    <ReportContainer
      title="Partner Report"
      filterSection={
        <>
          <div className="md:col-span-2"><DateRangeFilter fromDate={fromDate} toDate={toDate} onFromDateChange={setFromDate} onToDateChange={setToDate} /></div>
          <SelectFilter label="District" value={district} options={districtsList.map(d => ({ value: d, label: d }))} onChange={setDistrict} testId="filter-district" />
          <SelectFilter label="Subscription" value={subscriptionStatus} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} onChange={setSubscriptionStatus} testId="filter-subscription" />
          <SelectFilter label="Verified" value={isVerified} options={[{ value: "true", label: "Yes" }, { value: "false", label: "No" }]} onChange={setIsVerified} testId="filter-verified" />
        </>
      }
      actions={<ReportActions onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} onReset={resetFilters} onApplyFilters={() => setApplyFilters(true)} isLoading={isLoading} />}
    >
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5" />Partners ({partners.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div> : partners.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No partners found. Apply filters to generate report.</p>
          ) : (
            <div className="overflow-x-auto"><Table><TableHeader><TableRow>{columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}</TableRow></TableHeader><TableBody>{partners.map((p: any) => (<TableRow key={p.id}>{columns.map(col => <TableCell key={col.key}>{col.format ? col.format(p[col.key], p) : (p[col.key] || "-")}</TableCell>)}</TableRow>))}</TableBody></Table></div>
          )}
        </CardContent>
      </Card>
    </ReportContainer>
  );
}

function ProductReport() {
  const [category, setCategory] = useState("all");
  const [brand, setBrand] = useState("all");
  const [inStock, setInStock] = useState("all");
  const [applyFilters, setApplyFilters] = useState(false);

  const { data: categories = [] } = useQuery<any[]>({ queryKey: ["/api/product-categories"] });
  const { data: brands = [] } = useQuery<any[]>({ queryKey: ["/api/product-brands"] });

  const productParams = new URLSearchParams();
  if (category !== "all") productParams.set("category", category);
  if (brand !== "all") productParams.set("brand", brand);
  if (inStock !== "all") productParams.set("inStock", inStock);

  const { data: products = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/reports/products", { category, brand, inStock }],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reports/products?${productParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch products report");
      return res.json();
    },
    enabled: applyFilters,
  });

  const columns: ReportColumn[] = [
    { key: "id", label: "ID" },
    { key: "name", label: "Product Name" },
    { key: "brand", label: "Brand" },
    { key: "category", label: "Category" },
    { key: "customerPrice", label: "Customer Price", format: (v) => formatCurrency(v) },
    { key: "partnerPrice", label: "Partner Price", format: (v) => formatCurrency(v) },
    { key: "inStock", label: "In Stock", format: (v) => v ? "Yes" : "No" },
  ];

  const handleExportPDF = () => { exportToPDF({ title: "Product Report", columns, data: products, generatedAt: new Date() }); };
  const handleExportExcel = () => { exportToExcel({ title: "Product Report", columns, data: products, generatedAt: new Date() }); };
  const resetFilters = () => { setCategory("all"); setBrand("all"); setInStock("all"); setApplyFilters(false); };

  return (
    <ReportContainer
      title="Product Report"
      filterSection={
        <>
          <SelectFilter label="Category" value={category} options={categories.map((c: any) => ({ value: c.name, label: c.name }))} onChange={setCategory} testId="filter-category" />
          <SelectFilter label="Brand" value={brand} options={brands.map((b: any) => ({ value: b.name, label: b.name }))} onChange={setBrand} testId="filter-brand" />
          <SelectFilter label="Stock Status" value={inStock} options={[{ value: "true", label: "In Stock" }, { value: "false", label: "Out of Stock" }]} onChange={setInStock} testId="filter-stock" />
        </>
      }
      actions={<ReportActions onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} onReset={resetFilters} onApplyFilters={() => setApplyFilters(true)} isLoading={isLoading} />}
    >
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Package className="w-5 h-5" />Products ({products.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div> : products.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No products found. Apply filters to generate report.</p>
          ) : (
            <div className="overflow-x-auto"><Table><TableHeader><TableRow>{columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}</TableRow></TableHeader><TableBody>{products.map((p: any) => (<TableRow key={p.id}>{columns.map(col => <TableCell key={col.key}>{col.format ? col.format(p[col.key], p) : (p[col.key] || "-")}</TableCell>)}</TableRow>))}</TableBody></Table></div>
          )}
        </CardContent>
      </Card>
    </ReportContainer>
  );
}

function SalesReport() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [userType, setUserType] = useState("all");
  const [applyFilters, setApplyFilters] = useState(false);

  const salesParams = new URLSearchParams();
  if (fromDate) salesParams.set("fromDate", fromDate);
  if (toDate) salesParams.set("toDate", toDate);
  if (status !== "all") salesParams.set("status", status);
  if (paymentStatus !== "all") salesParams.set("paymentStatus", paymentStatus);
  if (userType !== "all") salesParams.set("userType", userType);

  const { data: sales = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/reports/sales", { fromDate, toDate, status, paymentStatus, userType }],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reports/sales?${salesParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch sales report");
      return res.json();
    },
    enabled: applyFilters,
  });

  const columns: ReportColumn[] = [
    { key: "id", label: "Order ID" },
    { key: "customerName", label: "Customer" },
    { key: "customerPhone", label: "Phone" },
    { key: "total", label: "Amount", format: (v) => formatCurrency(v) },
    { key: "status", label: "Status" },
    { key: "paymentStatus", label: "Payment" },
    { key: "userType", label: "User Type" },
    { key: "createdAt", label: "Date", format: (v) => formatDate(v) },
  ];

  const totalSales = sales.reduce((sum: number, s: any) => sum + parseFloat(s.total || 0), 0);

  const handleExportPDF = () => { exportToPDF({ title: "Sales Report", columns, data: sales, filters: { "Date Range": fromDate && toDate ? `${fromDate} to ${toDate}` : "All", Status: status !== "all" ? status : "All", "Total Sales": formatCurrency(totalSales) }, generatedAt: new Date() }); };
  const handleExportExcel = () => { exportToExcel({ title: "Sales Report", columns, data: sales, generatedAt: new Date() }); };
  const resetFilters = () => { setFromDate(""); setToDate(""); setStatus("all"); setPaymentStatus("all"); setUserType("all"); setApplyFilters(false); };

  return (
    <ReportContainer
      title="Sales Report"
      filterSection={
        <>
          <div className="md:col-span-2"><DateRangeFilter fromDate={fromDate} toDate={toDate} onFromDateChange={setFromDate} onToDateChange={setToDate} /></div>
          <SelectFilter label="Order Status" value={status} options={ORDER_STATUSES} onChange={setStatus} testId="filter-status" />
          <SelectFilter label="Payment Status" value={paymentStatus} options={PAYMENT_STATUSES} onChange={setPaymentStatus} testId="filter-payment" />
          <SelectFilter label="User Type" value={userType} options={[{ value: "customer", label: "Customer" }, { value: "provider", label: "Provider" }]} onChange={setUserType} testId="filter-usertype" />
        </>
      }
      actions={<ReportActions onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} onReset={resetFilters} onApplyFilters={() => setApplyFilters(true)} isLoading={isLoading} />}
    >
      {sales.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <Card><CardContent className="pt-4"><div className="text-2xl font-bold">{sales.length}</div><div className="text-sm text-muted-foreground">Total Orders</div></CardContent></Card>
          <Card><CardContent className="pt-4"><div className="text-2xl font-bold text-green-600">{formatCurrency(totalSales)}</div><div className="text-sm text-muted-foreground">Total Sales</div></CardContent></Card>
          <Card><CardContent className="pt-4"><div className="text-2xl font-bold">{sales.filter((s: any) => s.paymentStatus === "success").length}</div><div className="text-sm text-muted-foreground">Paid Orders</div></CardContent></Card>
          <Card><CardContent className="pt-4"><div className="text-2xl font-bold">{formatCurrency(totalSales / (sales.length || 1))}</div><div className="text-sm text-muted-foreground">Avg Order Value</div></CardContent></Card>
        </div>
      )}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><ShoppingCart className="w-5 h-5" />Orders ({sales.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div> : sales.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No sales found. Apply filters to generate report.</p>
          ) : (
            <div className="overflow-x-auto"><Table><TableHeader><TableRow>{columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}</TableRow></TableHeader><TableBody>{sales.map((s: any) => (<TableRow key={s.id}>{columns.map(col => <TableCell key={col.key}>{col.format ? col.format(s[col.key], s) : (s[col.key] || "-")}</TableCell>)}</TableRow>))}</TableBody></Table></div>
          )}
        </CardContent>
      </Card>
    </ReportContainer>
  );
}

function LeadsReport() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [source, setSource] = useState("all");
  const [providerId, setProviderId] = useState("all");
  const [applyFilters, setApplyFilters] = useState(false);

  const { data: providers = [] } = useQuery<any[]>({ queryKey: ["/api/admin/reports/providers-list"] });

  const leadsParams = new URLSearchParams();
  if (fromDate) leadsParams.set("fromDate", fromDate);
  if (toDate) leadsParams.set("toDate", toDate);
  if (status !== "all") leadsParams.set("status", status);
  if (priority !== "all") leadsParams.set("priority", priority);
  if (source !== "all") leadsParams.set("source", source);
  if (providerId !== "all") leadsParams.set("providerId", providerId);

  const { data: leads = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/reports/leads", { fromDate, toDate, status, priority, source, providerId }],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reports/leads?${leadsParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leads report");
      return res.json();
    },
    enabled: applyFilters,
  });

  const columns: ReportColumn[] = [
    { key: "id", label: "Lead ID" },
    { key: "customerName", label: "Customer" },
    { key: "customerPhone", label: "Phone" },
    { key: "customerCity", label: "City" },
    { key: "status", label: "Status" },
    { key: "priority", label: "Priority" },
    { key: "source", label: "Source" },
    { key: "quotationAmount", label: "Quotation", format: (v) => v ? formatCurrency(v) : "-" },
    { key: "createdAt", label: "Created", format: (v) => formatDate(v) },
  ];

  const handleExportPDF = () => { exportToPDF({ title: "Leads Report", columns, data: leads, generatedAt: new Date() }); };
  const handleExportExcel = () => { exportToExcel({ title: "Leads Report", columns, data: leads, generatedAt: new Date() }); };
  const resetFilters = () => { setFromDate(""); setToDate(""); setStatus("all"); setPriority("all"); setSource("all"); setProviderId("all"); setApplyFilters(false); };

  return (
    <ReportContainer
      title="Leads Report"
      filterSection={
        <>
          <div className="md:col-span-2"><DateRangeFilter fromDate={fromDate} toDate={toDate} onFromDateChange={setFromDate} onToDateChange={setToDate} /></div>
          <SelectFilter label="Status" value={status} options={LEAD_STATUSES} onChange={setStatus} testId="filter-status" />
          <SelectFilter label="Priority" value={priority} options={PRIORITIES} onChange={setPriority} testId="filter-priority" />
          <SelectFilter label="Source" value={source} options={SOURCES} onChange={setSource} testId="filter-source" />
          <SelectFilter label="Provider" value={providerId} options={providers.map((p: any) => ({ value: String(p.id), label: p.name }))} onChange={setProviderId} testId="filter-provider" />
        </>
      }
      actions={<ReportActions onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} onReset={resetFilters} onApplyFilters={() => setApplyFilters(true)} isLoading={isLoading} />}
    >
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Target className="w-5 h-5" />Leads ({leads.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div> : leads.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No leads found. Apply filters to generate report.</p>
          ) : (
            <div className="overflow-x-auto"><Table><TableHeader><TableRow>{columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}</TableRow></TableHeader><TableBody>{leads.map((l: any) => (<TableRow key={l.id}>{columns.map(col => <TableCell key={col.key}>{col.format ? col.format(l[col.key], l) : (l[col.key] || "-")}</TableCell>)}</TableRow>))}</TableBody></Table></div>
          )}
        </CardContent>
      </Card>
    </ReportContainer>
  );
}

function NvrReport() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [brand, setBrand] = useState("all");
  const [providerId, setProviderId] = useState("all");
  const [applyFilters, setApplyFilters] = useState(false);

  const { data: providers = [] } = useQuery<any[]>({ queryKey: ["/api/admin/reports/providers-list"] });

  const nvrParams = new URLSearchParams();
  if (fromDate) nvrParams.set("fromDate", fromDate);
  if (toDate) nvrParams.set("toDate", toDate);
  if (brand !== "all") nvrParams.set("brand", brand);
  if (providerId !== "all") nvrParams.set("providerId", providerId);

  const { data: nvrs = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/reports/nvrs", { fromDate, toDate, brand, providerId }],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reports/nvrs?${nvrParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch NVR report");
      return res.json();
    },
    enabled: applyFilters,
  });

  const columns: ReportColumn[] = [
    { key: "id", label: "ID" },
    { key: "serialNumber", label: "Serial Number" },
    { key: "brand", label: "Brand" },
    { key: "model", label: "Model" },
    { key: "customerName", label: "Customer" },
    { key: "customerPhone", label: "Phone" },
    { key: "installedAt", label: "Installed", format: (v) => formatDate(v) },
    { key: "createdAt", label: "Added", format: (v) => formatDate(v) },
  ];

  const handleExportPDF = () => { exportToPDF({ title: "NVR Report", columns, data: nvrs, generatedAt: new Date() }); };
  const handleExportExcel = () => { exportToExcel({ title: "NVR Report", columns, data: nvrs, generatedAt: new Date() }); };
  const resetFilters = () => { setFromDate(""); setToDate(""); setBrand("all"); setProviderId("all"); setApplyFilters(false); };

  return (
    <ReportContainer
      title="NVR Report"
      filterSection={
        <>
          <div className="md:col-span-2"><DateRangeFilter fromDate={fromDate} toDate={toDate} onFromDateChange={setFromDate} onToDateChange={setToDate} /></div>
          <SelectFilter label="Brand" value={brand} options={[{ value: "Hikvision", label: "Hikvision" }, { value: "Dahua", label: "Dahua" }, { value: "CP Plus", label: "CP Plus" }]} onChange={setBrand} testId="filter-brand" />
          <SelectFilter label="Provider" value={providerId} options={providers.map((p: any) => ({ value: String(p.id), label: p.name }))} onChange={setProviderId} testId="filter-provider" />
        </>
      }
      actions={<ReportActions onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} onReset={resetFilters} onApplyFilters={() => setApplyFilters(true)} isLoading={isLoading} />}
    >
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Camera className="w-5 h-5" />NVRs ({nvrs.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div> : nvrs.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No NVRs found. Apply filters to generate report.</p>
          ) : (
            <div className="overflow-x-auto"><Table><TableHeader><TableRow>{columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}</TableRow></TableHeader><TableBody>{nvrs.map((n: any) => (<TableRow key={n.id}>{columns.map(col => <TableCell key={col.key}>{col.format ? col.format(n[col.key], n) : (n[col.key] || "-")}</TableCell>)}</TableRow>))}</TableBody></Table></div>
          )}
        </CardContent>
      </Card>
    </ReportContainer>
  );
}

function NvrIssuesReport() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [status, setStatus] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [applyFilters, setApplyFilters] = useState(false);

  const issueParams = new URLSearchParams();
  if (fromDate) issueParams.set("fromDate", fromDate);
  if (toDate) issueParams.set("toDate", toDate);
  if (status !== "all") issueParams.set("status", status);
  if (severity !== "all") issueParams.set("severity", severity);

  const { data: issues = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/reports/nvr-issues", { fromDate, toDate, status, severity }],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reports/nvr-issues?${issueParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch NVR issues report");
      return res.json();
    },
    enabled: applyFilters,
  });

  const columns: ReportColumn[] = [
    { key: "id", label: "ID" },
    { key: "serialNumber", label: "NVR Serial" },
    { key: "incidentType", label: "Incident Type" },
    { key: "severity", label: "Severity" },
    { key: "status", label: "Status" },
    { key: "summary", label: "Summary" },
    { key: "reportedAt", label: "Reported", format: (v) => formatDate(v) },
    { key: "resolvedAt", label: "Resolved", format: (v) => formatDate(v) },
  ];

  const handleExportPDF = () => { exportToPDF({ title: "NVR Issues Report", columns, data: issues, generatedAt: new Date() }); };
  const handleExportExcel = () => { exportToExcel({ title: "NVR Issues Report", columns, data: issues, generatedAt: new Date() }); };
  const resetFilters = () => { setFromDate(""); setToDate(""); setStatus("all"); setSeverity("all"); setApplyFilters(false); };

  return (
    <ReportContainer
      title="NVR Issues Report"
      filterSection={
        <>
          <div className="md:col-span-2"><DateRangeFilter fromDate={fromDate} toDate={toDate} onFromDateChange={setFromDate} onToDateChange={setToDate} /></div>
          <SelectFilter label="Status" value={status} options={NVR_ISSUE_STATUSES} onChange={setStatus} testId="filter-status" />
          <SelectFilter label="Severity" value={severity} options={SEVERITIES} onChange={setSeverity} testId="filter-severity" />
        </>
      }
      actions={<ReportActions onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} onReset={resetFilters} onApplyFilters={() => setApplyFilters(true)} isLoading={isLoading} />}
    >
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5" />NVR Issues ({issues.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div> : issues.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No issues found. Apply filters to generate report.</p>
          ) : (
            <div className="overflow-x-auto"><Table><TableHeader><TableRow>{columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}</TableRow></TableHeader><TableBody>{issues.map((i: any) => (<TableRow key={i.id}>{columns.map(col => <TableCell key={col.key}>{col.format ? col.format(i[col.key], i) : (i[col.key] || "-")}</TableCell>)}</TableRow>))}</TableBody></Table></div>
          )}
        </CardContent>
      </Card>
    </ReportContainer>
  );
}

function WorkersReport() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [status, setStatus] = useState("all");
  const [providerId, setProviderId] = useState("all");
  const [hasAadhaar, setHasAadhaar] = useState("all");
  const [applyFilters, setApplyFilters] = useState(false);

  const { data: providers = [] } = useQuery<any[]>({ queryKey: ["/api/admin/reports/providers-list"] });

  const workerParams = new URLSearchParams();
  if (fromDate) workerParams.set("fromDate", fromDate);
  if (toDate) workerParams.set("toDate", toDate);
  if (status !== "all") workerParams.set("status", status);
  if (providerId !== "all") workerParams.set("providerId", providerId);
  if (hasAadhaar !== "all") workerParams.set("hasAadhaar", hasAadhaar);

  const { data: workers = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/reports/workers", { fromDate, toDate, status, providerId, hasAadhaar }],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reports/workers?${workerParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch workers report");
      return res.json();
    },
    enabled: applyFilters,
  });

  const columns: ReportColumn[] = [
    { key: "id", label: "ID" },
    { key: "fullName", label: "Name" },
    { key: "aadhaarNumber", label: "Aadhaar" },
    { key: "providerName", label: "Provider" },
    { key: "providerPhone", label: "Provider Phone" },
    { key: "status", label: "Status" },
    { key: "submittedAt", label: "Submitted", format: (v) => formatDate(v) },
    { key: "reviewedAt", label: "Reviewed", format: (v) => formatDate(v) },
  ];

  const handleExportPDF = () => { exportToPDF({ title: "Workers Report", columns, data: workers, generatedAt: new Date() }); };
  const handleExportExcel = () => { exportToExcel({ title: "Workers Report", columns, data: workers, generatedAt: new Date() }); };
  const resetFilters = () => { setFromDate(""); setToDate(""); setStatus("all"); setProviderId("all"); setHasAadhaar("all"); setApplyFilters(false); };

  return (
    <ReportContainer
      title="Workers Report"
      filterSection={
        <>
          <div className="md:col-span-2"><DateRangeFilter fromDate={fromDate} toDate={toDate} onFromDateChange={setFromDate} onToDateChange={setToDate} /></div>
          <SelectFilter label="Status" value={status} options={WORKER_STATUSES} onChange={setStatus} testId="filter-status" />
          <SelectFilter label="Provider" value={providerId} options={providers.map((p: any) => ({ value: String(p.id), label: p.name }))} onChange={setProviderId} testId="filter-provider" />
          <SelectFilter label="Aadhaar Verified" value={hasAadhaar} options={[{ value: "true", label: "Yes" }, { value: "false", label: "No" }]} onChange={setHasAadhaar} testId="filter-aadhaar" />
        </>
      }
      actions={<ReportActions onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} onReset={resetFilters} onApplyFilters={() => setApplyFilters(true)} isLoading={isLoading} />}
    >
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><HardHat className="w-5 h-5" />Workers ({workers.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div> : workers.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No workers found. Apply filters to generate report.</p>
          ) : (
            <div className="overflow-x-auto"><Table><TableHeader><TableRow>{columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}</TableRow></TableHeader><TableBody>{workers.map((w: any) => (<TableRow key={w.id}>{columns.map(col => <TableCell key={col.key}>{col.format ? col.format(w[col.key], w) : (w[col.key] || "-")}</TableCell>)}</TableRow>))}</TableBody></Table></div>
          )}
        </CardContent>
      </Card>
    </ReportContainer>
  );
}

export default function AdminReports() {
  return (
    <AppShell>
      <div className="p-4 md:p-6">
        <h1 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Reports</h1>
        <Tabs defaultValue="customers" className="space-y-4">
          <TabsList className="flex flex-wrap gap-1 h-auto">
            <TabsTrigger value="customers" className="flex items-center gap-1" data-testid="tab-customers"><Users className="w-4 h-4" />Customers</TabsTrigger>
            <TabsTrigger value="partners" className="flex items-center gap-1" data-testid="tab-partners"><Building2 className="w-4 h-4" />Partners</TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-1" data-testid="tab-products"><Package className="w-4 h-4" />Products</TabsTrigger>
            <TabsTrigger value="sales" className="flex items-center gap-1" data-testid="tab-sales"><ShoppingCart className="w-4 h-4" />Sales</TabsTrigger>
            <TabsTrigger value="leads" className="flex items-center gap-1" data-testid="tab-leads"><Target className="w-4 h-4" />Leads</TabsTrigger>
            <TabsTrigger value="nvrs" className="flex items-center gap-1" data-testid="tab-nvrs"><Camera className="w-4 h-4" />NVRs</TabsTrigger>
            <TabsTrigger value="nvr-issues" className="flex items-center gap-1" data-testid="tab-nvr-issues"><AlertTriangle className="w-4 h-4" />NVR Issues</TabsTrigger>
            <TabsTrigger value="workers" className="flex items-center gap-1" data-testid="tab-workers"><HardHat className="w-4 h-4" />Workers</TabsTrigger>
          </TabsList>
          <TabsContent value="customers"><CustomerReport /></TabsContent>
          <TabsContent value="partners"><PartnerReport /></TabsContent>
          <TabsContent value="products"><ProductReport /></TabsContent>
          <TabsContent value="sales"><SalesReport /></TabsContent>
          <TabsContent value="leads"><LeadsReport /></TabsContent>
          <TabsContent value="nvrs"><NvrReport /></TabsContent>
          <TabsContent value="nvr-issues"><NvrIssuesReport /></TabsContent>
          <TabsContent value="workers"><WorkersReport /></TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
