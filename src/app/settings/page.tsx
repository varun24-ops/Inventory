
"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";

const defaultShopDetails = {
    name: "PV Subramaniam Electricals",
    address: "123, Main Bazaar, Near Clock Tower, Anytown, 123456",
    phone: "9876543210",
    gstin: "29ABCDE1234F1Z5",
    logo: "https://placehold.co/80x80.png"
};

export default function SettingsPage() {
    const { toast } = useToast();
    const [shopDetails, setShopDetails] = useState(defaultShopDetails);
    const [logoPreview, setLogoPreview] = useState(defaultShopDetails.logo);

    useEffect(() => {
        const savedDetails = JSON.parse(localStorage.getItem('shopDetails') || 'null');
        if (savedDetails) {
            setShopDetails(savedDetails);
            setLogoPreview(savedDetails.logo || defaultShopDetails.logo);
        }
    }, []);

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setShopDetails(prev => ({...prev, [id]: value}));
    };

    const handleLogoChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setLogoPreview(result);
                setShopDetails(prev => ({...prev, logo: result}));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSaveChanges = () => {
        localStorage.setItem('shopDetails', JSON.stringify(shopDetails));
        toast({
            title: "Settings Saved",
            description: "Your shop details have been updated successfully.",
        });
    };

    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-3xl font-bold font-headline">Settings</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Shop Details</CardTitle>
                    <CardDescription>
                        This information will be displayed on your invoices.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={logoPreview} alt="Shop Logo" data-ai-hint="company logo" />
                            <AvatarFallback>{shopDetails.name.substring(0,2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1.5">
                            <Label htmlFor="logo">Shop Logo</Label>
                            <Input id="logo" type="file" onChange={handleLogoChange} accept="image/*"/>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="name">Shop Name</Label>
                        <Input id="name" value={shopDetails.name} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Textarea id="address" value={shopDetails.address} onChange={handleInputChange} />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" type="tel" value={shopDetails.phone} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="gstin">GSTIN</Label>
                            <Input id="gstin" value={shopDetails.gstin} onChange={handleInputChange} />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button onClick={handleSaveChanges}>Save Changes</Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>
                        Manage staff access to the application.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {/* User management UI would go here */}
                    <p className="text-muted-foreground">User and staff management features are coming soon.</p>
                </CardContent>
            </Card>
        </div>
    );
}
