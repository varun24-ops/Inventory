
"use client";
import { useState, useEffect } from "react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";

const initialProducts = [
  { id: 'PROD001', name: 'Havells Ceiling Fan', brand: 'Havells', category: 'Fans', cost: 1800, price: 2200, stock: 30, photoUrl: 'https://placehold.co/40x40.png', "data-ai-hint": "ceiling fan" },
  { id: 'PROD002', name: 'Finolex Wires 1.5mm', brand: 'Finolex', category: 'Wires', cost: 1500, price: 1800, stock: 15, photoUrl: 'https://placehold.co/40x40.png', "data-ai-hint": "wire coil" },
  { id: 'PROD003', name: 'Anchor Roma Switch', brand: 'Anchor', category: 'Switches', cost: 30, price: 45, stock: 250, photoUrl: 'https://placehold.co/40x40.png', "data-ai-hint": "light switch" },
  { id: 'PROD004', name: 'Philips LED Bulb 9W', brand: 'Philips', category: 'Lighting', cost: 80, price: 120, stock: 500, photoUrl: 'https://placehold.co/40x40.png', "data-ai-hint": "light bulb" },
];

const lowStockThreshold = 20;

export default function ProductsPage() {
    const { toast } = useToast();
    const [products, setProducts] = useState([]);
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [formData, setFormData] = useState({ name: '', brand: '', category: '', cost: '', price: '', stock: '' });
    const [photoPreview, setPhotoPreview] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const savedProducts = JSON.parse(localStorage.getItem('products') || 'null');
        if (savedProducts) {
            setProducts(savedProducts);
        } else {
            // First time load, set initial products
            setProducts(initialProducts);
            localStorage.setItem('products', JSON.stringify(initialProducts));
        }
    }, []);

    useEffect(() => {
        if (selectedProduct) {
            setFormData({
                name: selectedProduct.name,
                brand: selectedProduct.brand,
                category: selectedProduct.category,
                cost: selectedProduct.cost,
                price: selectedProduct.price,
                stock: selectedProduct.stock,
            });
            setPhotoPreview(selectedProduct.photoUrl);
        } else {
            setFormData({ name: '', brand: '', category: '', cost: '', price: '', stock: '' });
            setPhotoPreview(null);
        }
    }, [selectedProduct, isDialogOpen]);

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handlePhotoChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSubmit = () => {
        const productData = {
            ...formData,
            cost: parseFloat(formData.cost) || 0,
            price: parseFloat(formData.price) || 0,
            stock: parseInt(formData.stock, 10) || 0,
            photoUrl: photoPreview || 'https://placehold.co/40x40.png'
        };

        let updatedProducts;
        if (selectedProduct) {
            updatedProducts = products.map(p => p.id === selectedProduct.id ? { ...selectedProduct, ...productData } : p);
            toast({ title: "Product Updated", description: `${productData.name} has been updated.` });
        } else {
            const newProduct = {
                id: `PROD-${Date.now()}`,
                ...productData
            };
            updatedProducts = [...products, newProduct];
            toast({ title: "Product Added", description: `${productData.name} has been added.` });
        }
        setProducts(updatedProducts);
        localStorage.setItem('products', JSON.stringify(updatedProducts));
        closeDialog();
    };

    const handleDelete = (productId) => {
        const updatedProducts = products.filter(p => p.id !== productId);
        setProducts(updatedProducts);
        localStorage.setItem('products', JSON.stringify(updatedProducts));
        toast({ title: "Product Deleted", description: "The product has been removed." });
    };

    const openDialog = (product = null) => {
        setSelectedProduct(product);
        setDialogOpen(true);
    };

    const closeDialog = () => {
        setSelectedProduct(null);
        setDialogOpen(false);
        setPhotoPreview(null);
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline">Products</h1>
                <Button onClick={() => openDialog()}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Product
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Product List</CardTitle>
                    <CardDescription>Manage your products, view stock levels, and update pricing.</CardDescription>
                    <Input 
                        placeholder="Search products by name, brand, category..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="max-w-sm"
                    />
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
                            {filteredProducts.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-4">
                                            <Image src={product.photoUrl || "https://placehold.co/40x40.png"} alt={product.name} width={40} height={40} className="rounded-md object-cover" data-ai-hint={product['data-ai-hint']} />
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
                                                <DropdownMenuItem onClick={() => openDialog(product)}>Edit</DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(product.id)}>Delete</DropdownMenuItem>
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
                <DialogContent className="sm:max-w-[480px]" onInteractOutside={(e) => {if(isDialogOpen) e.preventDefault()}} onEscapeKeyDown={closeDialog}>
                    <DialogHeader>
                        <DialogTitle>{selectedProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                        <DialogDescription>
                            Enter product details below.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" placeholder="Product Name" className="col-span-3" value={formData.name} onChange={handleInputChange} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="brand" className="text-right">Brand</Label>
                            <Input id="brand" placeholder="Product Brand" className="col-span-3" value={formData.brand} onChange={handleInputChange} />
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="category" className="text-right">Category</Label>
                            <Input id="category" placeholder="Product Category" className="col-span-3" value={formData.category} onChange={handleInputChange} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="grid grid-cols-2 items-center gap-2">
                                <Label htmlFor="cost" className="text-right">Cost</Label>
                                <Input id="cost" type="number" placeholder="₹" value={formData.cost} onChange={handleInputChange} />
                            </div>
                            <div className="grid grid-cols-2 items-center gap-2">
                                <Label htmlFor="price" className="text-right">Price</Label>
                                <Input id="price" type="number" placeholder="₹" value={formData.price} onChange={handleInputChange} />
                            </div>
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="stock" className="text-right">Stock</Label>
                            <Input id="stock" type="number" placeholder="Initial quantity" className="col-span-3" value={formData.stock} onChange={handleInputChange} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="photo" className="text-right">Photo</Label>
                             <div className="col-span-3 flex items-center gap-4">
                                {photoPreview && <Avatar><AvatarImage src={photoPreview} /><AvatarFallback>P</AvatarFallback></Avatar>}
                                <Input id="photo" type="file" className="flex-1" onChange={handlePhotoChange} accept="image/*" />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                         <Button variant="outline" onClick={closeDialog}>Cancel</Button>
                        <Button type="submit" onClick={handleSubmit}>Save Product</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

    