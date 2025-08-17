
"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { IndianRupee, Package, Users, Receipt } from "lucide-react";
import Image from "next/image";

const initialSalesData = [
  { name: 'Jan', sales: 0 },
  { name: 'Feb', sales: 0 },
  { name: 'Mar', sales: 0 },
  { name: 'Apr', sales: 0 },
  { name: 'May', sales: 0 },
  { name: 'Jun', sales: 0 },
  { name: 'Jul', sales: 0 },
  { name: 'Aug', sales: 0 },
  { name: 'Sep', sales: 0 },
  { name: 'Oct', sales: 0 },
  { name: 'Nov', sales: 0 },
  { name: 'Dec', sales: 0 },
];


export default function DashboardPage() {
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [pendingPayments, setPendingPayments] = useState(0);
    const [todaysSalesCount, setTodaysSalesCount] = useState(0);
    const [lowStockCount, setLowStockCount] = useState(0);
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [salesData, setSalesData] = useState(initialSalesData);

    useEffect(() => {
        // In a real app, you'd fetch this data. For now, we'll use localStorage.
        const allInvoices = JSON.parse(localStorage.getItem('invoices') || '[]');
        const allProducts = JSON.parse(localStorage.getItem('products') || '[]');
        const allCustomers = JSON.parse(localStorage.getItem('customers') || '[]');
        
        // Calculate Total Revenue
        const revenue = allInvoices.reduce((acc, inv) => acc + inv.total, 0);
        setTotalRevenue(revenue);

        // Calculate Pending Payments
        const pending = allCustomers.reduce((acc, cust) => acc + cust.pending, 0);
        setPendingPayments(pending);
        
        // Calculate Today's Sales
        const today = new Date().toISOString().split('T')[0];
        const todayInvoices = allInvoices.filter(inv => inv.date.startsWith(today));
        setTodaysSalesCount(todayInvoices.length);

        // Calculate Low Stock Items
        const lowStockThreshold = 20;
        const lowStockItems = allProducts.filter(p => p.stock < lowStockThreshold).length;
        setLowStockCount(lowStockItems);

        // Get Recent Transactions
        const sortedInvoices = [...allInvoices].sort((a, b) => new Date(b.date) - new Date(a.date));
        setRecentTransactions(sortedInvoices.slice(0, 4).map(inv => ({
            id: inv.id,
            customer: inv.customer.name,
            amount: inv.total,
            status: allCustomers.find(c => c.id === inv.customer.id)?.pending > 0 ? 'Pending' : 'Paid'
        })));
        
        // Get Top Products
        const productSales = {};
        allInvoices.forEach(inv => {
            inv.items.forEach(item => {
                if(productSales[item.id]) {
                    productSales[item.id] += item.quantity;
                } else {
                    productSales[item.id] = item.quantity;
                }
            });
        });

        const sortedTopProducts = allProducts
            .map(p => ({...p, sold: productSales[p.id] || 0}))
            .sort((a, b) => b.sold - a.sold)
            .slice(0, 3);
        setTopProducts(sortedTopProducts);

        // Aggregate sales data by month
        const monthlySales = [...initialSalesData];
        allInvoices.forEach(inv => {
            const monthIndex = new Date(inv.date).getMonth();
            monthlySales[monthIndex].sales += inv.total;
        });
        setSalesData(monthlySales);

    }, []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Across all invoices</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{pendingPayments.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Across all customers</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{todaysSalesCount}</div>
            <p className="text-xs text-muted-foreground">Total invoices generated</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockCount}</div>
            <p className="text-xs text-muted-foreground">Items below threshold</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value / 1000}K`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                  }}
                   formatter={(value) => `₹${Number(value).toLocaleString()}`}
                />
                <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your last 4 invoices.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                {recentTransactions.map(t => (
                  <TableRow key={t.id}>
                    <TableCell>
                      <div className="font-medium">{t.customer}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">{t.id}</div>
                    </TableCell>
                    <TableCell className="text-right">₹{t.amount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                       <Badge variant={t.status === 'Paid' ? 'default' : 'destructive'} className="capitalize">{t.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Selling Products</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="text-center">Units Sold</TableHead>
                <TableHead className="text-center">Stock Left</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topProducts.map(p => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <Image src={p.photoUrl || "https://placehold.co/40x40.png"} alt={p.name} width={40} height={40} className="rounded-md" data-ai-hint={p['data-ai-hint']}/>
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{p.sold}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={p.stock < 20 ? 'destructive' : 'outline'}>{p.stock}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

    