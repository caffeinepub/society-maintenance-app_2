# Specification

## Summary
**Goal:** Add a receipt generator for paid maintenance records in the Maintenance page.

**Planned changes:**
- Add a printer/receipt icon button on each row in the Maintenance table where the status is "paid"
- Clicking the button opens a receipt modal displaying: society name header, receipt number (derived from record ID), unit number, member name, month/year of maintenance, amount paid, payment method (Cash/UPI/Other), UPI transaction reference (if applicable), payment date, and a "Paid" stamp/badge
- Add a "Print" button inside the modal that triggers the browser print dialog scoped to the receipt content only
- Add print-specific CSS to hide sidebar, navigation, and all other UI elements when printing, showing only the receipt content

**User-visible outcome:** Users can click a receipt icon on any paid maintenance record to view and print a clean, professional receipt directly from the browser.
