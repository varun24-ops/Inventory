
"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoreHorizontal, PlusCircle, MessageSquare, Phone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const customers = [
  { id: 'CUST001', name: 'Arjun Kumar', phone: '9876543210', address: '123, MG Road, Bangalore', pending: 2500, photoUrl: 'https://placehold.co/40x40.png' },
  { id: 'CUST002', name: 'Sunita Sharma', phone: '9123456789', address: '456, Park Street, Kolkata', pending: 0, photoUrl: 'https://placehold.co/40x40.png' },
  { id: 'CUST003', name: 'Ramesh Patel', phone: '9988776655', address: '789, Gandhi Nagar, Ahmedabad', pending: 1250.50, photoUrl: 'https://placehold.co/40x40.png' },
  { id: 'CUST004', name: 'Priya Iyer', phone: '9234567890', address: '321, Anna Salai, Chennai', pending: 0, photoUrl: 'https://placehold.co/40x40.png' },
];


export default function CustomersPage() {
    const [isDialogOpen, setDialogOpen] = useState(false);

    const handleWhatsAppReminder = (customer) => {
        const message = `Hello ${customer.name}, your payment of ₹${customer.pending.toFixed(2)} is due. Please pay at the earliest. – PV Subramaniam Electricals`;
        const whatsappUrl = `https://wa.me/${customer.phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline">Customers</h1>
                <Button onClick={() => setDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Customer
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Customer List</CardTitle>
                    <CardDescription>Manage your customers and view their pending payments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Customer</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead className="text-right">Pending Dues</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {customers.map((customer) => (
                                <TableRow key={customer.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-4">
                                            <Avatar>
                                                <AvatarImage src={customer.photoUrl} alt={customer.name} data-ai-hint="person portrait" />
                                                <AvatarFallback>{customer.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <div className="font-medium">{customer.name}</div>
                                                <div className="text-sm text-muted-foreground">{customer.address}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{customer.phone}</TableCell>
                                    <TableCell className={`text-right font-semibold ${customer.pending > 0 ? 'text-destructive' : ''}`}>
                                        ₹{customer.pending.toFixed(2)}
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
                                                <DropdownMenuItem>View History</DropdownMenuItem>
                                                {customer.pending > 0 && (
                                                    <DropdownMenuItem onClick={() => handleWhatsAppReminder(customer)}>
                                                        <MessageSquare className="mr-2 h-4 w-4" />
                                                        Send Reminder
                                                    </DropdownMenuItem>
                                                )}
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
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Add New Customer</DialogTitle>
                        <DialogDescription>
                            Fill in the details to add a new customer. Click save when you're done.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" placeholder="Customer Name" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="phone" className="text-right">Phone</Label>
                            <Input id="phone" type="tel" placeholder="Phone Number" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="address" className="text-right">Address</Label>
                            <Input id="address" placeholder="Full Address" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="photo" className="text-right">Photo</Label>
                            <Input id="photo" type="file" className="col-span-3" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={() => setDialogOpen(false)}>Save Customer</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
