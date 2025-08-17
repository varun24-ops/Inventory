
"use client";
import { useState, useEffect } from "react";
import { DateRange } from "react-day-picker";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DatePickerWithRange } from "@/components/date-picker-with-range";
import { Download } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Pie, PieChart, Cell, Legend } from 'recharts';
import { IndianRupee, TrendingUp, ShoppingBag, Package } from "lucide-react";
import { subDays, startOfMonth, endOfMonth } from 'date-fns';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#dd84d8'];

export default function ReportsPage() {
    const [dateRange, setDateRange] = useState({
        from: startOfMonth(new Date()),
        to: endOfMonth(new Date()),
    });
    
    const [reportData, setReportData] = useState({
        totalSales: 0,
        netProfit: 0,
        totalInvoices: 0,
        productsSoldCount: 0,
        salesByMonth: [],
        topProducts: [],
    });

    useEffect(() => {
        const allInvoices = JSON.parse(localStorage.getItem('invoices') || '[]');
        const allProducts = JSON.parse(localStorage.getItem('products') || '[]');

        const filteredInvoices = allInvoices.filter(inv => {
            if (!dateRange?.from || !dateRange?.to) return true;
            const invDate = new Date(inv.date);
            return invDate >= dateRange.from && invDate <= dateRange.to;
        });

        let totalSales = 0;
        let totalCost = 0;
        let productsSoldCount = 0;
        const categorySales = {};
        
        filteredInvoices.forEach(inv => {
            totalSales += inv.total;
            inv.items.forEach(item => {
                const product = allProducts.find(p => p.id === item.id);
                if (product) {
                    totalCost += (product.cost || 0) * item.quantity;
                    const category = product.category || 'Uncategorized';
                    if(categorySales[category]) {
                        categorySales[category] += item.quantity;
                    } else {
                        categorySales[category] = item.quantity;
                    }
                }
                productsSoldCount += item.quantity;
            });
        });

        const netProfit = totalSales - totalCost;
        
        const topProductsData = Object.entries(categorySales)
            .map(([name, value]) => ({ name, value }))
            .sort((a,b) => b.value - a.value);

        // For Sales vs Profit chart, we'll just show overall for the period
         const salesChartData = [{
            name: "Selected Period",
            sales: totalSales,
            profit: netProfit
        }];


        setReportData({
            totalSales,
            netProfit,
            totalInvoices: filteredInvoices.length,
            productsSoldCount,
            salesByMonth: salesChartData,
            topProducts: topProductsData,
        });

    }, [dateRange]);

    const handleExport = () => {
        // Basic export implementation
        const dataToExport = [
            ["Metric", "Value"],
            ["Total Sales", reportData.totalSales.toFixed(2)],
            ["Net Profit", reportData.netProfit.toFixed(2)],
            ["Total Invoices", reportData.totalInvoices],
            ["Products Sold", reportData.productsSoldCount],
        ];
        let csvContent = "data:text/csv;charset=utf-8,";
        dataToExport.forEach(rowArray => {
            let row = rowArray.join(",");
            csvContent += row + "\r\n";
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `report_${dateRange.from?.toISOString().split('T')[0]}_to_${dateRange.to?.toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
    };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold font-headline">Reports</h1>
        <div className="flex items-center gap-2">
          <DatePickerWithRange date={dateRange} setDate={setDateRange} />
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{reportData.totalSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">For the selected period</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{reportData.netProfit.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Profit margin: {reportData.totalSales > 0 ? ((reportData.netProfit / reportData.totalSales) * 100).toFixed(1) : 0}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.totalInvoices}</div>
            <p className="text-xs text-muted-foreground">Avg. value: ₹{reportData.totalInvoices > 0 ? (reportData.totalSales/reportData.totalInvoices).toFixed(2) : '0.00'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products Sold</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.productsSoldCount}</div>
            <p className="text-xs text-muted-foreground">Units sold in period</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <Card className="md:col-span-3">
            <CardHeader>
                <CardTitle>Sales vs Profit</CardTitle>
                <CardDescription>Performance for the selected date range.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData.salesByMonth}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis yAxisId="left" orientation="left" stroke="#8884d8" fontSize={12} tickFormatter={(val) => `₹${val/1000}k`} />
                        <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" fontSize={12} tickFormatter={(val) => `₹${val/1000}k`} />
                        <Tooltip formatter={(value, name) => [`₹${Number(value).toFixed(2)}`, name]}/>
                        <Legend />
                        <Bar yAxisId="left" dataKey="sales" fill="#8884d8" name="Sales" />
                        <Bar yAxisId="right" dataKey="profit" fill="#82ca9d" name="Profit" />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
        <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle>Top Product Categories</CardTitle>
                <CardDescription>By units sold.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={reportData.topProducts}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {reportData.topProducts.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value} units`]}/>
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

    