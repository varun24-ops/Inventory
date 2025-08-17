
"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Eye, Printer } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function InvoicesPage() {
    const [invoices, setInvoices] = useState([]);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [isDialogOpen, setDialogOpen] = useState(false);
    const searchParams = useSearchParams();

    useEffect(() => {
        const savedInvoices = JSON.parse(localStorage.getItem('invoices') || '[]');
        savedInvoices.sort((a, b) => new Date(b.date) - new Date(a.date));
        setInvoices(savedInvoices);

        const invoiceIdToView = searchParams.get('view');
        if (invoiceIdToView) {
            const invoice = savedInvoices.find(inv => inv.id === invoiceIdToView);
            if (invoice) {
                viewInvoice(invoice);
            }
        }
    }, [searchParams]);

    const viewInvoice = (invoice) => {
        setSelectedInvoice(invoice);
        setDialogOpen(true);
    };

    const handlePrint = () => {
        const printContent = document.getElementById("invoice-print-area-view")?.innerHTML;
        const printWindow = window.open('', '_blank', 'height=600,width=800');
        if (printWindow && printContent) {
            printWindow.document.write('<html><head><title>Invoice</title>');
            printWindow.document.write('<style>body{font-family: Arial, sans-serif; margin: 2rem;} table{width: 100%; border-collapse: collapse;} th, td{border: 1px solid #ddd; padding: 8px;} th{background-color: #f2f2f2;} .text-right{text-align: right;} .font-bold{font-weight: bold;} .mt-4{margin-top: 1rem;} .mb-4{margin-bottom: 1rem;}</style>');
            printWindow.document.write('</head><body>');
            printWindow.document.write(printContent);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
            printWindow.close();
        }
        setDialogOpen(false);
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline">Invoices</h1>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Saved Invoices</CardTitle>
                    <CardDescription>View all your past transactions.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Invoice ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoices.length > 0 ? invoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell className="font-medium">{invoice.id}</TableCell>
                                    <TableCell>{new Date(invoice.date).toLocaleDateString()}</TableCell>
                                    <TableCell>{invoice.customer.name}</TableCell>
                                    <TableCell className="text-right">₹{invoice.total.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => viewInvoice(invoice)}>
                                            <Eye className="h-4 w-4" />
                                            <span className="sr-only">View Invoice</span>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                                        No invoices found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            
            <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Invoice Details</DialogTitle>
                        <DialogDescription>
                            Viewing invoice {selectedInvoice?.id}.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedInvoice && (
                      <div id="invoice-print-area-view" className="text-sm">
                          <div className="mb-4 text-center">
                              <h2 className="font-bold text-lg">{selectedInvoice.shopDetails.name}</h2>
                              <p>{selectedInvoice.shopDetails.address}</p>
                              <p>Phone: {selectedInvoice.shopDetails.phone} | GSTIN: {selectedInvoice.shopDetails.gstin}</p>
                          </div>
                          <Separator className="my-4"/>
                          <div className="mb-4 grid grid-cols-2">
                              <div>
                                  <h3 className="font-bold">Bill To:</h3>
                                  <p>{selectedInvoice.customer.name}</p>
                                  <p>{selectedInvoice.customer.phone}</p>
                              </div>
                              <div className="text-right">
                                   <p><span className="font-bold">Invoice #:</span> {selectedInvoice.id}</p>
                                   <p><span className="font-bold">Date:</span> {new Date(selectedInvoice.date).toLocaleDateString()}</p>
                              </div>
                          </div>
                          <Table>
                              <TableHeader>
                                  <TableRow>
                                      <TableHead>Product</TableHead>
                                      <TableHead className="text-right">Quantity</TableHead>
                                      <TableHead className="text-right">Price</TableHead>
                                      <TableHead className="text-right">Amount</TableHead>
                                  </TableRow>
                              </TableHeader>
                              <TableBody>
                                  {selectedInvoice.items.map(item => (
                                      <TableRow key={item.id}>
                                          <TableCell>{item.name}</TableCell>
                                          <TableCell className="text-right">{item.quantity}</TableCell>
                                          <TableCell className="text-right">₹{item.price.toFixed(2)}</TableCell>
                                          <TableCell className="text-right">₹{(item.price * item.quantity).toFixed(2)}</TableCell>
                                      </TableRow>
                                  ))}
                              </TableBody>
                          </Table>
                          <div className="mt-4 flex justify-end">
                              <div className="w-64 space-y-2">
                                   <div className="flex justify-between">
                                      <span>Subtotal:</span>
                                      <span>₹{selectedInvoice.subtotal.toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                      <span>GST (18%):</span>
                                      <span>₹{selectedInvoice.gst.toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                      <span>Discount:</span>
                                      <span>- ₹{selectedInvoice.discount.toFixed(2)}</span>
                                  </div>
                                  <Separator/>
                                  <div className="flex justify-between font-bold text-base">
                                      <span>Total:</span>
                                      <span>₹{selectedInvoice.total.toFixed(2)}</span>
                                  </div>
                              </div>
                          </div>
                      </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Close</Button>
                        <Button onClick={handlePrint}>
                            <Printer className="mr-2 h-4 w-4" /> Print / Save PDF
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

    

    