# **App Name**: PV Subramaniam Electricals

## Core Features:

- Customer Management: Store customer details: name, phone, address, photo (taken via camera or uploaded from files). Track purchase history (linked to bills). Track pending payments with due dates. One-click WhatsApp reminder for dues.
- Product & Inventory Management: Add/Edit/Delete products with: Product name, brand, category. Purchase cost, selling price. Stock count (auto-update on billing). Product photo (camera or gallery). Barcode/QR code scanning for fast billing. Low stock alerts with thresholds. Goods Entry Page: Add goods purchased (from suppliers) with date, quantity, cost. Goods List Page: View past entries, search by supplier/product, export option.
- Billing & Invoice: Add multiple products to a bill. Apply discounts & GST/tax. Auto stock decrement when bill is saved. Save bills in Firestore. Generate PDF invoice with shop details (header/footer, logo). Share/print invoice via WhatsApp or printer.
- Reports & Dashboard: Dashboard with: Daily/Monthly sales. Profit vs purchase cost. Top-selling products. Pending payments summary. Export reports to CSV/Excel/Google Drive.
- Reminders & Payments: Track dues per customer. Automatic notification when due date arrives. WhatsApp/SMS reminder template: “Hello [Customer Name], your payment of ₹[amount] for invoice [#] is due on [date]. Please pay at the earliest. – PV Subramaniam Electricals”
- User & Staff Management: Login system (Firebase Auth). Roles: Admin (your father): Full access. Staff: Can only create bills & update stock. Role stored in Firestore.
- Backup & Sync: Firebase sync (Firestore + Storage). Offline mode with SQLite (auto-sync when online). Export customers, products, bills, goods entries as Excel.

## Style Guidelines:

- Primary color: Deep sky blue (#3498DB) to inspire confidence and professionalism in the app.
- Background color: Very light blue (#EBF5FB), a desaturated tone of the primary that keeps the screen airy and comfortable.
- Accent color: A muted bluish purple (#8E44AD), providing a modern contrast that isn't too abrasive
- Body and headline font: 'PT Sans' (sans-serif), suitable for both headlines and body text due to its modern and slightly warm appearance.
- Consistent use of flat design icons for a modern, clean user interface.
- Fully responsive layout to ensure usability across phones and tablets.
- Subtle animations for loading indicators and button interactions to enhance user experience.