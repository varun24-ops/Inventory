
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function SettingsPage() {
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
                            <AvatarImage src="https://placehold.co/80x80.png" alt="Shop Logo" data-ai-hint="company logo" />
                            <AvatarFallback>PV</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1.5">
                            <Label htmlFor="logo">Shop Logo</Label>
                            <Input id="logo" type="file" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="shop-name">Shop Name</Label>
                        <Input id="shop-name" defaultValue="PV Subramaniam Electricals" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Textarea id="address" defaultValue="123, Main Bazaar, Near Clock Tower, Anytown, 123456" />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" type="tel" defaultValue="9876543210" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="gstin">GSTIN</Label>
                            <Input id="gstin" defaultValue="29ABCDE1234F1Z5" />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button>Save Changes</Button>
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
