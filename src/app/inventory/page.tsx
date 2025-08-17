
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Download } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePicker } from "@/components/date-picker";

const pastEntries = [
  { id: 'GE001', supplier: 'ABC Distributors', date: '2023-05-15', items: 5, totalCost: 45000 },
  { id: 'GE002', supplier: 'XYZ Wholesalers', date: '2023-05-18', items: 12, totalCost: 80000 },
  { id: 'GE003', supplier: 'Lights & More', date: '2023-05-22', items: 3, totalCost: 12000 },
];

export default function InventoryPage() {
    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-3xl font-bold font-headline">Inventory / Goods Entry</h1>

            <Tabs defaultValue="new-entry">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="new-entry">New Goods Entry</TabsTrigger>
                    <TabsTrigger value="past-entries">Past Entries</TabsTrigger>
                </TabsList>
                <TabsContent value="new-entry">
                    <Card>
                        <CardHeader>
                            <CardTitle>Add Goods Purchased</CardTitle>
                            <CardDescription>Add new stock received from suppliers.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                           <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="supplier">Supplier Name</Label>
                                    <Input id="supplier" placeholder="e.g., ABC Distributors" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="purchase-date">Purchase Date</Label>
                                    <DatePicker />
                                </div>
                           </div>
                           <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Products</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {/* This would be a dynamic list */}
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-12 gap-2 items-center">
                                            <div className="col-span-5"><Input placeholder="Product Name" /></div>
                                            <div className="col-span-3"><Input type="number" placeholder="Quantity" /></div>
                                            <div className="col-span-3"><Input type="number" placeholder="Cost per item" /></div>
                                            <div className="col-span-1"><Button variant="ghost" size="icon" className="text-destructive">&times;</Button></div>
                                        </div>
                                         <div className="grid grid-cols-12 gap-2 items-center">
                                            <div className="col-span-5"><Input placeholder="Product Name" /></div>
                                            <div className="col-span-3"><Input type="number" placeholder="Quantity" /></div>
                                            <div className="col-span-3"><Input type="number" placeholder="Cost per item" /></div>
                                            <div className="col-span-1"><Button variant="ghost" size="icon" className="text-destructive">&times;</Button></div>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" className="mt-4">
                                        <PlusCircle className="mr-2 h-4 w-4"/> Add Product
                                    </Button>
                                </CardContent>
                           </Card>
                           <div className="flex justify-end">
                                <Button>Save Goods Entry</Button>
                           </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="past-entries">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Past Goods Entries</CardTitle>
                                <CardDescription>View historical stock entries.</CardDescription>
                            </div>
                            <Button variant="outline">
                                <Download className="mr-2 h-4 w-4" /> Export
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Entry ID</TableHead>
                                        <TableHead>Supplier</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-center">Items</TableHead>
                                        <TableHead className="text-right">Total Cost</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pastEntries.map((entry) => (
                                        <TableRow key={entry.id}>
                                            <TableCell className="font-medium">{entry.id}</TableCell>
                                            <TableCell>{entry.supplier}</TableCell>
                                            <TableCell>{entry.date}</TableCell>
                                            <TableCell className="text-center">{entry.items}</TableCell>
                                            <TableCell className="text-right">₹{entry.totalCost.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
