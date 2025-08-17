
"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

const products = [
  { id: 'PROD001', name: 'Havells Ceiling Fan', brand: 'Havells', category: 'Fans', cost: 1800, price: 2200, stock: 30, photoUrl: 'https://placehold.co/40x40.png', "data-ai-hint": "ceiling fan" },
  { id: 'PROD002', name: 'Finolex Wires 1.5mm', brand: 'Finolex', category: 'Wires', cost: 1500, price: 1800, stock: 15, photoUrl: 'https://placehold.co/40x40.png', "data-ai-hint": "wire coil" },
  { id: 'PROD003', name: 'Anchor Roma Switch', brand: 'Anchor', category: 'Switches', cost: 30, price: 45, stock: 250, photoUrl: 'https://placehold.co/40x40.png', "data-ai-hint": "light switch" },
  { id: 'PROD004', name: 'Philips LED Bulb 9W', brand: 'Philips', category: 'Lighting', cost: 80, price: 120, stock: 500, photoUrl: 'https://placehold.co/40x40.png', "data-ai-hint": "light bulb" },
];

const lowStockThreshold = 20;

export default function ProductsPage() {
    const [isDialogOpen, setDialogOpen] = useState(false);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline">Products</h1>
                <Button onClick={() => setDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Product
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Product List</CardTitle>
                    <CardDescription>Manage your products, view stock levels, and update pricing.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                                <TableHead className="text-center">Stock</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-4">
                                            <Image src={product.photoUrl} alt={product.name} width={40} height={40} className="rounded-md" data-ai-hint={product['data-ai-hint']} />
                                            <div>
                                                <div className="font-medium">{product.name}</div>
                                                <div className="text-sm text-muted-foreground">{product.brand}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{product.category}</TableCell>
                                    <TableCell className="text-right">₹{product.price.toFixed(2)}</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant={product.stock < lowStockThreshold ? 'destructive' : 'secondary'}>
                                            {product.stock}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => setDialogOpen(true)}>Edit</DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-[480px]">
                    <DialogHeader>
                        <DialogTitle>Add New Product</DialogTitle>
                        <DialogDescription>
                            Enter product details below.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" placeholder="Product Name" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="brand" className="text-right">Brand</Label>
                            <Input id="brand" placeholder="Product Brand" className="col-span-3" />
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="category" className="text-right">Category</Label>
                            <Input id="category" placeholder="Product Category" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="grid grid-cols-2 items-center gap-2">
                                <Label htmlFor="cost" className="text-right">Cost</Label>
                                <Input id="cost" type="number" placeholder="₹" />
                            </div>
                            <div className="grid grid-cols-2 items-center gap-2">
                                <Label htmlFor="price" className="text-right">Price</Label>
                                <Input id="price" type="number" placeholder="₹" />
                            </div>
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="stock" className="text-right">Stock</Label>
                            <Input id="stock" type="number" placeholder="Initial quantity" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="photo" className="text-right">Photo</Label>
                            <Input id="photo" type="file" className="col-span-3" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={() => setDialogOpen(false)}>Save Product</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
