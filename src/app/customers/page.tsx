
"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoreHorizontal, PlusCircle, MessageSquare, IndianRupee, Eye } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

const initialCustomers = [
  { id: 'CUST001', name: 'Arjun Kumar', phone: '9876543210', address: '123, MG Road, Bangalore', pending: 2500, photoUrl: 'https://placehold.co/40x40.png' },
  { id: 'CUST002', name: 'Walk-in Customer', phone: '', address: '', pending: 0, photoUrl: 'https://placehold.co/40x40.png' },
  { id: 'CUST003', name: 'Sunita Sharma', phone: '9123456789', address: '456, Park Street, Kolkata', pending: 0, photoUrl: 'https://placehold.co/40x40.png' },
  { id: 'CUST004', name: 'Ramesh Patel', phone: '9988776655', address: '789, Gandhi Nagar, Ahmedabad', pending: 1250.50, photoUrl: 'https://placehold.co/40x40.png' },
  { id: 'CUST005', name: 'Priya Iyer', phone: '9234567890', address: '321, Anna Salai, Chennai', pending: 0, photoUrl: 'https://placehold.co/40x40.png' },
];

export default function CustomersPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [customers, setCustomers] = useState([]);
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false);
    const [isHistoryDialogOpen, setHistoryDialogOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [customerHistory, setCustomerHistory] = useState([]);
    const [formData, setFormData] = useState({ name: '', phone: '', address: '' });
    const [paymentAmount, setPaymentAmount] = useState(0);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [shopDetails, setShopDetails] = useState({ name: "Your Shop" });

     useEffect(() => {
        const savedCustomers = JSON.parse(localStorage.getItem('customers') || 'null');
        if (savedCustomers) {
            setCustomers(savedCustomers);
        } else {
            setCustomers(initialCustomers);
            localStorage.setItem('customers', JSON.stringify(initialCustomers));
        }

        const savedShopDetails = JSON.parse(localStorage.getItem('shopDetails') || 'null');
        if(savedShopDetails) {
            setShopDetails(savedShopDetails);
        }
    }, []);

    useEffect(() => {
        if (selectedCustomer && isDialogOpen) {
            setFormData({
                name: selectedCustomer.name,
                phone: selectedCustomer.phone,
                address: selectedCustomer.address,
            });
            setPhotoPreview(selectedCustomer.photoUrl);
        } else {
            setFormData({ name: '', phone: '', address: '' });
            setPhotoPreview(null);
        }
    }, [selectedCustomer, isDialogOpen]);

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
        let updatedCustomers;
        if (selectedCustomer) {
            updatedCustomers = customers.map(c => c.id === selectedCustomer.id ? { ...c, ...formData, photoUrl: photoPreview || c.photoUrl } : c);
            toast({ title: "Customer Updated", description: `${formData.name}'s details have been updated.` });
        } else {
            const newCustomer = {
                id: `CUST${Date.now()}`,
                ...formData,
                pending: 0,
                photoUrl: photoPreview || 'https://placehold.co/40x40.png',
            };
            updatedCustomers = [...customers, newCustomer];
            toast({ title: "Customer Added", description: `${formData.name} has been added to your customer list.` });
        }
        setCustomers(updatedCustomers);
        localStorage.setItem('customers', JSON.stringify(updatedCustomers));
        closeDialog();
    };
    
    const openDialog = (customer = null) => {
        setSelectedCustomer(customer);
        setDialogOpen(true);
    };

    const closeDialog = () => {
        setSelectedCustomer(null);
        setDialogOpen(false);
        setPhotoPreview(null);
    };
    
    const openPaymentDialog = (customer) => {
        setSelectedCustomer(customer);
        setPaymentAmount(customer.pending);
        setPaymentDialogOpen(true);
    };

    const closePaymentDialog = () => {
        setSelectedCustomer(null);
        setPaymentDialogOpen(false);
        setPaymentAmount(0);
    };
    
    const openHistoryDialog = (customer) => {
        setSelectedCustomer(customer);
        const savedInvoices = JSON.parse(localStorage.getItem('invoices') || '[]');
        const history = savedInvoices.filter(inv => inv.customer.id === customer.id);
        setCustomerHistory(history);
        setHistoryDialogOpen(true);
    };

    const closeHistoryDialog = () => {
        setSelectedCustomer(null);
        setCustomerHistory([]);
        setHistoryDialogOpen(false);
    };

    const handlePaymentSubmit = () => {
        if (!selectedCustomer || paymentAmount <= 0) return;

        if (paymentAmount > selectedCustomer.pending) {
            toast({
                variant: "destructive",
                title: "Invalid Amount",
                description: "Payment amount cannot be greater than the pending dues.",
            });
            return;
        }
        
        const updatedCustomers = customers.map(c => 
            c.id === selectedCustomer.id 
            ? { ...c, pending: c.pending - paymentAmount }
            : c
        );
        setCustomers(updatedCustomers);
        localStorage.setItem('customers', JSON.stringify(updatedCustomers));


        toast({
            title: "Payment Recorded",
            description: `₹${paymentAmount.toFixed(2)} recorded for ${selectedCustomer.name}.`,
        });

        closePaymentDialog();
    };

    const handleWhatsAppReminder = (customer) => {
        const message = `Hello ${customer.name}, this is a friendly reminder from ${shopDetails.name} that your payment of ₹${customer.pending.toFixed(2)} is due. Please clear it at your earliest convenience. Thank you!`;
        const whatsappUrl = `https://wa.me/91${customer.phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline">Customers</h1>
                <Button onClick={() => openDialog()}>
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
                                    <TableCell className={`text-right font-semibold ${customer.pending > 0 ? 'text-destructive' : 'text-green-600'}`}>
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
                                                <DropdownMenuItem onClick={() => openDialog(customer)}>Edit Details</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => openHistoryDialog(customer)}>View History</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                {customer.pending > 0 && (
                                                  <>
                                                    <DropdownMenuItem onClick={() => openPaymentDialog(customer)}>
                                                        <IndianRupee className="mr-2 h-4 w-4" />
                                                        Record Payment
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleWhatsAppReminder(customer)} disabled={!customer.phone}>
                                                        <MessageSquare className="mr-2 h-4 w-4" />
                                                        Send Reminder
                                                    </DropdownMenuItem>
                                                  </>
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
                <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => {if(isDialogOpen) e.preventDefault()}} onEscapeKeyDown={closeDialog}>
                    <DialogHeader>
                        <DialogTitle>{selectedCustomer ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
                        <DialogDescription>
                            Fill in the details. Click save when you're done.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" placeholder="Customer Name" className="col-span-3" value={formData.name} onChange={handleInputChange}/>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="phone" className="text-right">Phone</Label>
                            <Input id="phone" type="tel" placeholder="Phone Number" className="col-span-3" value={formData.phone} onChange={handleInputChange} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="address" className="text-right">Address</Label>
                            <Input id="address" placeholder="Full Address" className="col-span-3" value={formData.address} onChange={handleInputChange}/>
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
                        <Button type="submit" onClick={handleSubmit}>Save Customer</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isPaymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => {if(isPaymentDialogOpen) e.preventDefault()}} onEscapeKeyDown={closePaymentDialog}>
                    <DialogHeader>
                        <DialogTitle>Record Payment</DialogTitle>
                        <DialogDescription>
                            Record a payment for <span className="font-semibold">{selectedCustomer?.name}</span>.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                       <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">Current Pending Dues</p>
                            <p className="text-2xl font-bold">₹{selectedCustomer?.pending.toFixed(2)}</p>
                       </div>
                        <div className="space-y-2">
                            <Label htmlFor="payment-amount">Payment Amount</Label>
                            <div className="relative">
                               <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                               <Input 
                                 id="payment-amount" 
                                 type="number" 
                                 placeholder="Enter amount received" 
                                 className="pl-8"
                                 value={paymentAmount}
                                 onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                                 max={selectedCustomer?.pending}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={closePaymentDialog}>Cancel</Button>
                        <Button type="submit" onClick={handlePaymentSubmit}>Save Payment</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            
            <Dialog open={isHistoryDialogOpen} onOpenChange={setHistoryDialogOpen}>
                <DialogContent className="sm:max-w-2xl" onEscapeKeyDown={closeHistoryDialog}>
                    <DialogHeader>
                        <DialogTitle>Invoice History: {selectedCustomer?.name}</DialogTitle>
                        <DialogDescription>
                            Showing all past invoices for this customer.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[60vh] overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Invoice ID</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customerHistory.length > 0 ? customerHistory.map(invoice => (
                                    <TableRow key={invoice.id}>
                                        <TableCell className="font-medium">{invoice.id}</TableCell>
                                        <TableCell>{new Date(invoice.date).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">₹{invoice.total.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => router.push(`/invoices?view=${invoice.id}`)}>
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                            No invoice history found for this customer.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={closeHistoryDialog}>Close</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

    

    