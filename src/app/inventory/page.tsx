
"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Download, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePicker } from "@/components/date-picker";
import { useToast } from "@/hooks/use-toast";

const initialProductRow = { productName: '', quantity: '', costPerItem: '' };

export default function InventoryPage() {
    const { toast } = useToast();
    const [pastEntries, setPastEntries] = useState([]);
    const [supplier, setSupplier] = useState('');
    const [purchaseDate, setPurchaseDate] = useState(new Date());
    const [productRows, setProductRows] = useState([initialProductRow]);
    const [activeTab, setActiveTab] = useState("new-entry");

    useEffect(() => {
        const savedEntries = JSON.parse(localStorage.getItem('goodsEntries') || '[]');
        setPastEntries(savedEntries);
    }, []);

    const handleProductRowChange = (index, field, value) => {
        const newRows = [...productRows];
        newRows[index][field] = value;
        setProductRows(newRows);
    };

    const addProductRow = () => {
        setProductRows([...productRows, { ...initialProductRow }]);
    };
    
    const removeProductRow = (index) => {
        const newRows = productRows.filter((_, i) => i !== index);
        setProductRows(newRows);
    };

    const saveGoodsEntry = () => {
        if (!supplier || !purchaseDate || productRows.some(p => !p.productName || !p.quantity || !p.costPerItem)) {
            toast({
                variant: "destructive",
                title: "Incomplete Form",
                description: "Please fill all supplier, date, and product fields.",
            });
            return;
        }

        const totalCost = productRows.reduce((acc, row) => {
            const quantity = parseInt(row.quantity, 10) || 0;
            const cost = parseFloat(row.costPerItem) || 0;
            return acc + (quantity * cost);
        }, 0);

        const newEntry = {
            id: `GE-${Date.now()}`,
            supplier: supplier,
            date: purchaseDate.toISOString().split('T')[0],
            items: productRows.length,
            totalCost: totalCost,
            products: productRows,
        };

        const updatedEntries = [...pastEntries, newEntry];
        setPastEntries(updatedEntries);
        localStorage.setItem('goodsEntries', JSON.stringify(updatedEntries));

        // Update product stock
        const allProducts = JSON.parse(localStorage.getItem('products') || '[]');
        productRows.forEach(row => {
            const productName = row.productName.trim();
            const existingProduct = allProducts.find(p => p.name.toLowerCase() === productName.toLowerCase());
            if (existingProduct) {
                existingProduct.stock += parseInt(row.quantity, 10);
                existingProduct.cost = parseFloat(row.costPerItem); // Optionally update cost
            } else {
                // Add as new product if it doesn't exist
                const newProduct = {
                    id: `PROD-${Date.now()}-${Math.random()}`,
                    name: productName,
                    brand: 'N/A',
                    category: 'N/A',
                    cost: parseFloat(row.costPerItem),
                    price: parseFloat(row.costPerItem) * 1.2, // default 20% markup
                    stock: parseInt(row.quantity, 10),
                    photoUrl: 'https://placehold.co/40x40.png',
                    'data-ai-hint': 'product'
                };
                allProducts.push(newProduct);
            }
        });
        localStorage.setItem('products', JSON.stringify(allProducts));
        
        toast({
            title: "Goods Entry Saved",
            description: `Entry from ${supplier} has been saved.`
        });
        
        // Reset form and switch tab
        setSupplier('');
        setPurchaseDate(new Date());
        setProductRows([initialProductRow]);
        setActiveTab("past-entries");
    };

    const exportToCSV = () => {
        if (pastEntries.length === 0) {
            toast({
                variant: "destructive",
                title: "No Data",
                description: "There are no entries to export.",
            });
            return;
        }
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Entry ID,Supplier,Date,Items,Total Cost\r\n";
        pastEntries.forEach(entry => {
            csvContent += `${entry.id},${entry.supplier},${entry.date},${entry.items},${entry.totalCost}\r\n`;
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "goods_entries.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-3xl font-bold font-headline">Inventory / Goods Entry</h1>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="new-entry">New Goods Entry</TabsTrigger>
                    <TabsTrigger value="past-entries">Past Entries</TabsTrigger>
                </TabsList>
                <TabsContent value="new-entry">
                    <Card>
                        <CardHeader>
                            <CardTitle>Add Goods Purchased</CardTitle>
                            <CardDescription>Add new stock received from suppliers. This will update your product inventory.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                           <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="supplier">Supplier Name</Label>
                                    <Input id="supplier" placeholder="e.g., ABC Distributors" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="purchase-date">Purchase Date</Label>
                                    <DatePicker date={purchaseDate} setDate={setPurchaseDate} />
                                </div>
                           </div>
                           <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Products</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {productRows.map((row, index) => (
                                            <div key={index} className="grid grid-cols-12 gap-2 items-center">
                                                <div className="col-span-5"><Input placeholder="Product Name (must match existing)" value={row.productName} onChange={(e) => handleProductRowChange(index, 'productName', e.target.value)} /></div>
                                                <div className="col-span-3"><Input type="number" placeholder="Quantity" value={row.quantity} onChange={(e) => handleProductRowChange(index, 'quantity', e.target.value)} /></div>
                                                <div className="col-span-3"><Input type="number" placeholder="Cost per item (₹)" value={row.costPerItem} onChange={(e) => handleProductRowChange(index, 'costPerItem', e.target.value)} /></div>
                                                <div className="col-span-1">
                                                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeProductRow(index)} disabled={productRows.length === 1}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <Button variant="outline" size="sm" className="mt-4" onClick={addProductRow}>
                                        <PlusCircle className="mr-2 h-4 w-4"/> Add Product
                                    </Button>
                                </CardContent>
                           </Card>
                           <div className="flex justify-end">
                                <Button onClick={saveGoodsEntry}>Save Goods Entry</Button>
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
                            <Button variant="outline" onClick={exportToCSV}>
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
                                    {[...pastEntries].sort((a, b) => new Date(b.date) - new Date(a.date)).map((entry) => (
                                        <TableRow key={entry.id}>
                                            <TableCell className="font-medium">{entry.id}</TableCell>
                                            <TableCell>{entry.supplier}</TableCell>
                                            <TableCell>{new Date(entry.date).toLocaleDateString()}</TableCell>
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

    