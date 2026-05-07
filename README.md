# 📦 Inventory Management System

> **Real-time inventory management app that automatically alerts warehouse teams when stock hits reorder levels — eliminating stockouts and reducing manual stock-checking time by up to 80%.**

<p align="center">
  <a href="https://www.appsheet.com/start/487aec7a-c938-4e85-89ed-7c2f1499b07b">
    <img src="https://img.shields.io/badge/🚀%20Launch%20Live%20App-AppSheet-blue?style=for-the-badge" alt="Launch App"/>
  </a>
  &nbsp;&nbsp;
  <a href="https://datastudio.google.com/reporting/664f7f15-fb7e-4fb3-9f98-7de0d5ee0c2b/page/AnLxF">
    <img src="https://img.shields.io/badge/📊%20View%20Live%20Dashboard-Looker%20Studio-green?style=for-the-badge" alt="View Dashboard"/>
  </a>
  &nbsp;&nbsp;
  <a href="https://docs.google.com/spreadsheets/d/e/2PACX-1vRdGDuUslGyeAxI6I4QervXNJjURpruhaoIwfBx8pfQ7iBVUp0feyS4GUiY66KEgSsCSfXaS0q4anF9/pubhtml">
    <img src="https://img.shields.io/badge/📋%20View%20Data-Google%20Sheets-orange?style=for-the-badge" alt="View Data"/>
  </a>
</p>

---

## 📸 Screenshots

### Looker Studio Dashboard
![Inventory Dashboard](images/report.png)

### AppSheet Live App
![Inventory App](images/app.png)

---

## 🧩 The Problem

Warehouse teams in small and medium businesses typically manage stock using static spreadsheets. This creates three critical problems:

- **Stockouts happen silently** — nobody knows a product has run out until a customer orders it or a staff member physically checks the shelf
- **Manual stock counts are time-consuming** — staff spend hours each week counting items and updating spreadsheets by hand
- **No visibility for managers** — there is no single place to see stock levels, supplier information, and movement trends in real time

This project solves all three problems with a fully automated, real-time inventory system built entirely on free Google Workspace tools.

---

## ✅ The Solution

A fully integrated inventory management system consisting of four connected components:

| Component | Tool | Purpose |
|---|---|---|
| Live Data Backend | Google Sheets | Stores all products, stock movements and supplier data with live formulas |
| Web & Mobile App | AppSheet | Allows warehouse staff to add products and log stock movements from any device |
| Automated Alerts | Google Apps Script | Sends daily email alerts when products fall below reorder level |
| Management Dashboard | Looker Studio | Visualises stock levels, movement trends and low-stock alerts in real time |

---

## 🛠️ Tools Used

| Tool | Purpose | Link |
|---|---|---|
| [Google Sheets](https://sheets.google.com) | Database and formula engine | Free with Google account |
| [AppSheet](https://appsheet.com) | No-code mobile and web app builder | Free tier available |
| [Google Apps Script](https://script.google.com) | Automation and email alerts | Free with Google account |
| [Looker Studio](https://lookerstudio.google.com) | Business intelligence dashboard | Free with Google account |

---

## 📂 Dataset

The system uses three interconnected tables stored as tabs in a single Google Sheets file named `inventory-mgt`.

### Table 1 — Products
Stores the master list of all products in the warehouse.

| Column | Type | Description |
|---|---|---|
| ProductID | Text (Key) | Unique identifier e.g. P001 |
| ProductName | Text | Name of the product |
| Category | Text | Electronics, Furniture or Stationery |
| SupplierID | Text | Foreign key linking to Suppliers table |
| Unit | Text | Unit of measurement e.g. pcs, ream, box |
| ReorderLevel | Number | Minimum stock level before alert triggers |
| CurrentStock | Number (Formula) | Live stock count calculated by SUMIFS formula |
| UnitCost | Price | Cost per unit in GBP |
| StockStatus | Text (Formula) | AUTO — shows OK or LOW STOCK |
| SupplierName | Text (Formula) | AUTO — looked up from Suppliers table |

**Sample data:**

| ProductID | ProductName | Category | ReorderLevel | CurrentStock | StockStatus |
|---|---|---|---|---|---|
| P001 | Wireless Mouse | Electronics | 10 | 45 | OK |
| P002 | USB-C Hub | Electronics | 5 | 8 | OK |
| P003 | Office Chair | Furniture | 3 | 12 | OK |
| P004 | A4 Paper Ream | Stationery | 20 | 60 | OK |
| P005 | Blue Pen Box | Stationery | 15 | 30 | OK |
| P006 | Standing Desk | Furniture | 2 | 5 | OK |
| P007 | Webcam HD | Electronics | 8 | 3 | LOW STOCK |
| P008 | Stapler | Stationery | 10 | 22 | OK |

### Table 2 — Stock_Movements
Records every stock movement in or out of the warehouse. This is the source of truth for live stock levels.

| Column | Type | Description |
|---|---|---|
| MovementID | Text (Key) | Unique identifier e.g. M001 |
| ProductID | Text (Ref) | Links to Products table |
| Type | Enum | IN (stock arriving) or OUT (stock leaving) |
| Quantity | Number | Number of units moved |
| Date | Date | Date of movement |
| Notes | Text | Reason e.g. Initial stock, Sold to client |
| RecordedBy | Text | Staff member who recorded the movement |

### Table 3 — Suppliers
Stores supplier contact details referenced by the Products table.

| Column | Type | Description |
|---|---|---|
| SupplierID | Text (Key) | Unique identifier e.g. S001 |
| SupplierName | Text | Company name |
| ContactEmail | Text | Supplier email address |
| Phone | Text | Contact number |
| LeadTimeDays | Number | Days between order and delivery |

---

## 🔢 Key Formulas

### 1. Live Stock Calculation (SUMIFS)
Placed in the `CurrentStock` column of the Products tab. Automatically calculates live stock for every product by summing all IN movements and subtracting all OUT movements.

```
=IFERROR(
  SUMIFS(Stock_Movements!D:D, Stock_Movements!B:B, A2, Stock_Movements!C:C, "IN")
  -
  SUMIFS(Stock_Movements!D:D, Stock_Movements!B:B, A2, Stock_Movements!C:C, "OUT"),
0)
```

**How it works:**
- `SUMIFS(Stock_Movements!D:D, ...)` — looks in the Quantity column (D) of Stock_Movements
- `Stock_Movements!B:B, A2` — filters to only rows where ProductID matches this product
- `Stock_Movements!C:C, "IN"` — further filters to only IN movements
- The second SUMIFS does the same for OUT movements and subtracts it
- `IFERROR(..., 0)` — returns 0 if no movements exist yet instead of showing an error

### 2. Stock Status Alert (IF)
Placed in the `StockStatus` column. Compares current stock against the reorder level and flags items that need reordering.

```
=IF(G2<=F2, "LOW STOCK", "OK")
```

**How it works:**
- `G2` — CurrentStock (the live formula result)
- `F2` — ReorderLevel (the minimum acceptable quantity)
- If stock is at or below reorder level → shows LOW STOCK
- Otherwise → shows OK

### 3. Supplier Name Lookup (VLOOKUP)
Placed in the `SupplierName` column. Automatically pulls the supplier company name from the Suppliers tab using the SupplierID.

```
=IFERROR(VLOOKUP(D2, Suppliers!A:B, 2, FALSE), "Unknown")
```

**How it works:**
- `D2` — the SupplierID in the current Products row
- `Suppliers!A:B` — looks through columns A and B of the Suppliers tab
- `2` — returns the second column (SupplierName) when a match is found
- `FALSE` — requires an exact match
- `IFERROR(..., "Unknown")` — shows Unknown if supplier is not found

---

## ⚙️ Apps Script Automation

The automated email alert script runs every morning at 7am via a time-driven trigger. It checks every product in the Products tab and sends a summary email listing all items below their reorder level.

```javascript
function checkLowStock() {
  // Open the spreadsheet and the Products tab
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Products');

  // Get all data rows (skip row 1 which is the header)
  var data = sheet.getDataRange().getValues();

  // Build a list of low-stock items
  var lowStockItems = [];

  for (var i = 1; i < data.length; i++) {
    var productName  = data[i][1];  // Column B = ProductName
    var reorderLevel = data[i][5];  // Column F = ReorderLevel
    var currentStock = data[i][6];  // Column G = CurrentStock

    // If stock is at or below reorder level, add to alert list
    if (currentStock <= reorderLevel) {
      lowStockItems.push(
        productName + ' — Stock: ' + currentStock + ' (Reorder at: ' + reorderLevel + ')'
      );
    }
  }

  // Only send email if there are low-stock items
  if (lowStockItems.length > 0) {
    var subject = 'LOW STOCK ALERT — ' + lowStockItems.length + ' items need reordering';
    var body = 'The following products are low on stock:\n\n';
    body += lowStockItems.join('\n');
    body += '\n\nPlease log into the Inventory App to raise purchase orders.';
    MailApp.sendEmail(Session.getActiveUser().getEmail(), subject, body);
  }
}
```

**To set up the daily trigger:**
1. Open Apps Script via Extensions > Apps Script in your Google Sheet
2. Click the clock icon (Triggers) in the left sidebar
3. Click Add Trigger
4. Function: `checkLowStock`
5. Event source: Time-driven
6. Type: Day timer
7. Time: 7am to 8am
8. Save and authorise

---

## 📱 AppSheet App Features

| Feature | Description |
|---|---|
| Product List | View all products grouped by category |
| Add Product | Add new products via mobile or web form |
| Log Movement | Record stock IN or OUT with quantity, date and notes |
| Low Stock Alert View | Filtered view showing only products below reorder level |
| Live Sync | All changes sync instantly to Google Sheets and back |

**App is accessible at:**
👉 [https://www.appsheet.com/start/487aec7a-c938-4e85-89ed-7c2f1499b07b](https://www.appsheet.com/start/487aec7a-c938-4e85-89ed-7c2f1499b07b)

---

## 📊 Looker Studio Dashboard

The dashboard connects directly to the Google Sheets data and updates in real time. It contains five visual components:

| Chart | Type | Data Source | Purpose |
|---|---|---|---|
| Total Products | Scorecard | Products | Shows total number of products |
| Low Stock Items | Scorecard + Filter | Products | Count of items below reorder level |
| Stock by Product | Bar Chart | Products | Visual comparison of stock levels |
| Products by Category | Pie Chart | Products | Category breakdown |
| Stock Movements Over Time | Time Series | Stock_Movements | Movement trends over time |

**Dashboard is accessible at:**
👉 [https://datastudio.google.com/reporting/664f7f15-fb7e-4fb3-9f98-7de0d5ee0c2b/page/AnLxF](https://datastudio.google.com/reporting/664f7f15-fb7e-4fb3-9f98-7de0d5ee0c2b/page/AnLxF)

---

## 🏗️ How to Recreate This Project

1. Create a Google Sheet named `inventory-mgt` with three tabs: `Products`, `Stock_Movements`, `Suppliers`
2. Paste the sample datasets from the Dataset section above into each tab
3. Add the three formulas to the Products tab (CurrentStock, StockStatus, SupplierName)
4. Go to [appsheet.com](https://appsheet.com) and create a new app from the Google Sheet
5. Configure table relationships and create the Low Stock Alert slice view
6. Go to Extensions > Apps Script and paste the `checkLowStock` function, set up the daily trigger
7. Go to [lookerstudio.google.com](https://lookerstudio.google.com) and connect the Google Sheet as a data source
8. Build the five charts as described in the Looker Studio section above

---

## 📁 Repository Structure

```
inventory-management-appsheet/
│
├── README.md                  ← This file — full project documentation
├── checkLowStock.js           ← Apps Script automation code
├── sample_data/
│   ├── products.csv           ← Sample Products dataset
│   ├── stock_movements.csv    ← Sample Stock Movements dataset
│   └── suppliers.csv          ← Sample Suppliers dataset
└── screenshots/
    ├── report.png             ← Looker Studio dashboard screenshot
    └── app.png                ← AppSheet live app screenshot
```

---

## 👤 Author

Built as a capstone portfolio project for the **Data Analyst role at ERP Launchpad**.

Demonstrates proficiency in:
- ✅ Google Workspace tools — Sheets, AppSheet, Apps Script, Looker Studio
- ✅ Advanced spreadsheet formulas — SUMIFS, VLOOKUP, IF, IFERROR
- ✅ No-code app development with AppSheet
- ✅ JavaScript automation with Google Apps Script
- ✅ Business intelligence reporting with Looker Studio
- ✅ Multi-table data modelling and relational data design

---

*Built with Google Workspace tools — AppSheet · Google Sheets · Apps Script · Looker Studio*
