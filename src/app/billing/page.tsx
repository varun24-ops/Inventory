
"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Minus, Trash2, Save, Eye, QrCode, FileText } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";

export default function BillingPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [discount, setDiscount] = useState(0);
  const [selectedCustomerId, setSelectedCustomerId] = useState('CUST002'); // Default to Walk-in
  const [isInvoiceDialogOpen, setInvoiceDialogOpen] = useState(false);
  const [lastInvoice, setLastInvoice] = useState(null);

  // Data states
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [shopDetails, setShopDetails] = useState({});

  useEffect(() => {
    // Load data from localStorage
    const savedProducts = JSON.parse(localStorage.getItem('products') || '[]');
    const savedCustomers = JSON.parse(localStorage.getItem('customers') || '[]');
    const savedShopDetails = JSON.parse(localStorage.getItem('shopDetails') || '{}');
    
    setProducts(savedProducts);
    setCustomers(savedCustomers.length > 0 ? savedCustomers : [
        { id: 'CUST001', name: 'Arjun Kumar', phone: '9876543210' },
        { id: 'CUST002', name: 'Walk-in Customer', phone: '' },
        { id: 'CUST003', name: 'Sunita Sharma', phone: '9876543211' },
    ]);
    setShopDetails(Object.keys(savedShopDetails).length > 0 ? savedShopDetails : {
        name: "PV Subramaniam Electricals",
        address: "123, Main Bazaar, Near Clock Tower, Anytown, 123456",
        phone: "9876543210",
        gstin: "29ABCDE1234F1Z5",
    });

    const walkinCustomer = savedCustomers.find(c => c.name === 'Walk-in Customer');
    if (walkinCustomer) {
        setSelectedCustomerId(walkinCustomer.id);
    } else {
        setSelectedCustomerId('CUST002');
    }

  }, []);

  const addToCart = (product) => {
    if(product.stock <= 0) {
        toast({ variant: "destructive", title: "Out of Stock", description: `${product.name} is out of stock.` });
        return;
    }
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
         if (existing.quantity >= product.stock) {
            toast({ variant: "destructive", title: "Stock Limit Reached", description: `Cannot add more of ${product.name}.` });
            return prevCart;
        }
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, quantity) => {
    const product = products.find(p => p.id === productId);
    if (quantity > product.stock) {
        toast({ variant: "destructive", title: "Stock Limit Reached", description: `Only ${product.stock} units of ${product.name} available.` });
        return;
    }
    if (quantity < 1) {
      removeFromCart(productId);
    } else {
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const resetBill = () => {
    setCart([]);
    setDiscount(0);
    setSearchTerm("");
    const walkinCustomer = customers.find(c => c.name === 'Walk-in Customer');
    setSelectedCustomerId(walkinCustomer ? walkinCustomer.id : 'CUST002');
  };
  
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const gst = subtotal * 0.18;
  const total = subtotal + gst - discount;

  const handleSave = (view = false) => {
      if (cart.length === 0) {
          toast({
              variant: "destructive",
              title: "Empty Bill",
              description: "Cannot save an empty bill. Please add products.",
          });
          return;
      }
      
      const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

      const invoice = {
          id: `INV-${Date.now()}`,
          date: new Date().toISOString(),
          customer: selectedCustomer,
          items: cart,
          subtotal,
          gst,
          discount,
          total,
          shopDetails
      };

      // Update product stock
      const updatedProducts = [...products];
      cart.forEach(cartItem => {
          const productIndex = updatedProducts.findIndex(p => p.id === cartItem.id);
          if (productIndex !== -1) {
              updatedProducts[productIndex].stock -= cartItem.quantity;
          }
      });
      setProducts(updatedProducts);
      localStorage.setItem('products', JSON.stringify(updatedProducts));

      // Update customer pending dues
      const updatedCustomers = [...customers];
      const customerIndex = updatedCustomers.findIndex(c => c.id === selectedCustomerId);
      if(customerIndex !== -1) {
          updatedCustomers[customerIndex].pending = (updatedCustomers[customerIndex].pending || 0) + total;
      }
      setCustomers(updatedCustomers);
      localStorage.setItem('customers', JSON.stringify(updatedCustomers));


      // Save invoice to local storage
      const savedInvoices = JSON.parse(localStorage.getItem('invoices') || '[]');
      savedInvoices.push(invoice);
      localStorage.setItem('invoices', JSON.stringify(savedInvoices));

      setLastInvoice(invoice);

      const action = view ? "saved and is ready for viewing" : "saved";
      toast({
          title: "Invoice Saved",
          description: `The invoice has been successfully ${action}.`,
          action: (
              <Button variant="outline" size="sm" onClick={() => router.push('/invoices')}>
                  View Invoices
              </Button>
          ),
      });

      if (view) {
          setInvoiceDialogOpen(true);
      } else {
          resetBill();
      }
  };

  const handlePrint = () => {
      const printContent = document.getElementById("invoice-print-area")?.innerHTML;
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
      setInvoiceDialogOpen(false);
      resetBill();
  };
  
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Create Bill</CardTitle>
            <div className="flex gap-2 pt-2">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search products..."
                        className="w-full pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                 <Button variant="outline" size="icon" onClick={() => alert('Barcode scanner not implemented.')}>
                    <QrCode className="h-4 w-4" />
                    <span className="sr-only">Scan Barcode</span>
                </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>
                        <Badge variant={product.stock < 20 ? 'destructive' : 'secondary'}>{product.stock}</Badge>
                    </TableCell>
                    <TableCell>₹{product.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" onClick={() => addToCart(product)} disabled={product.stock <= 0}>Add</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card className="sticky top-6">
          <CardHeader>
            <CardTitle className="font-headline">Bill Details</CardTitle>
             <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
                <SelectTrigger>
                    <SelectValue placeholder="Select a customer" />
                </SelectTrigger>
                <SelectContent>
                    {customers.map(c => (
                         <SelectItem key={c.id} value={c.id}>
                             <div className="flex items-center gap-2">
                                <Avatar className="w-6 h-6">
                                    <AvatarImage src={`https://placehold.co/40x40.png`} data-ai-hint="person portrait" />
                                    <AvatarFallback>{c.name.substring(0,2)}</AvatarFallback>
                                </Avatar>
                                <span>{c.name}</span>
                             </div>
                         </SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {cart.length === 0 ? (
                <p className="text-muted-foreground text-center">Your bill is empty</p>
            ) : (
                <div className="flex flex-col gap-4 max-h-64 overflow-y-auto pr-2">
                    {cart.map(item => (
                        <div key={item.id} className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-sm text-muted-foreground">₹{item.price.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus className="h-3 w-3"/></Button>
                                <span>{item.quantity}</span>
                                <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus className="h-3 w-3"/></Button>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFromCart(item.id)}><Trash2 className="h-3 w-3 text-red-500"/></Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            <Separator className="my-4" />

            <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span>GST (18%)</span>
                    <span>₹{gst.toFixed(2)}</span>
                </div>
                 <div className="flex justify-between items-center">
                    <span>Discount</span>
                    <Input 
                        type="number" 
                        placeholder="₹0.00" 
                        className="w-24 h-8 text-right"
                        value={discount === 0 ? '' : discount}
                        onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    />
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-bold text-base">
                    <span>Total</span>
                    <span>₹{total.toFixed(2)}</span>
                </div>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button className="w-full" onClick={() => handleSave(false)}>
                <Save className="mr-2 h-4 w-4" /> Save Invoice
            </Button>
            <Button variant="secondary" className="w-full" onClick={() => handleSave(true)}>
                <Printer className="mr-2 h-4 w-4" /> Save & Print
            </Button>
            <Button variant="outline" className="w-full" onClick={() => handleSave(true)}>
                <FileText className="mr-2 h-4 w-4" /> View as PDF
            </Button>
          </CardFooter>
        </Card>
      </div>

       <Dialog open={isInvoiceDialogOpen} onOpenChange={setInvoiceDialogOpen}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Invoice</DialogTitle>
                    <DialogDescription>
                        Review the invoice below. You can print it or save it as a PDF.
                    </DialogDescription>
                </DialogHeader>
                {lastInvoice && (
                  <div id="invoice-print-area" className="text-sm">
                      <div className="mb-4 text-center">
                          <h2 className="font-bold text-lg">{lastInvoice.shopDetails.name}</h2>
                          <p>{lastInvoice.shopDetails.address}</p>
                          <p>Phone: {lastInvoice.shopDetails.phone} | GSTIN: {lastInvoice.shopDetails.gstin}</p>
                      </div>
                      <Separator className="my-4"/>
                      <div className="mb-4 grid grid-cols-2">
                          <div>
                              <h3 className="font-bold">Bill To:</h3>
                              <p>{lastInvoice.customer.name}</p>
                              <p>{lastInvoice.customer.phone}</p>
                          </div>
                          <div className="text-right">
                               <p><span className="font-bold">Invoice #:</span> {lastInvoice.id}</p>
                               <p><span className="font-bold">Date:</span> {new Date(lastInvoice.date).toLocaleDateString()}</p>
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
                              {lastInvoice.items.map(item => (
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
                                  <span>₹{lastInvoice.subtotal.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                  <span>GST (18%):</span>
                                  <span>₹{lastInvoice.gst.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                  <span>Discount:</span>
                                  <span>- ₹{lastInvoice.discount.toFixed(2)}</span>
                              </div>
                              <Separator/>
                              <div className="flex justify-between font-bold text-base">
                                  <span>Total:</span>
                                  <span>₹{lastInvoice.total.toFixed(2)}</span>
                              </div>
                          </div>
                      </div>
                  </div>
                )}
                <DialogFooter>
                    <Button variant="outline" onClick={() => { setInvoiceDialogOpen(false); resetBill(); }}>Cancel</Button>
                    <Button onClick={handlePrint}>
                        <Printer className="mr-2 h-4 w-4" /> Print / Save PDF
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
