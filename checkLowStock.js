// LOW STOCK EMAIL ALERT — runs automatically every morning
// This script checks all products and emails a summary of low-stock items

function checkLowStock() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Products');
  var data = sheet.getDataRange().getValues();
  var lowStockItems = [];

  for (var i = 1; i < data.length; i++) {
    var productName  = data[i][1];
    var reorderLevel = data[i][5];
    var currentStock = data[i][6];

    if (currentStock <= reorderLevel) {
      lowStockItems.push(
        productName + ' — Stock: ' + currentStock + ' (Reorder at: ' + reorderLevel + ')'
      );
    }
  }

  if (lowStockItems.length > 0) {
    var subject = 'LOW STOCK ALERT — ' + lowStockItems.length + ' items need reordering';
    var body = 'The following products are low on stock:\n\n';
    body += lowStockItems.join('\n');
    body += '\n\nPlease log into the Inventory App to raise purchase orders.';
    MailApp.sendEmail("[manager@company.com](mailto:manager@company.com)", subject, body);
    Logger.log('Alert sent!');
  } else {
    Logger.log('All stock levels OK.');
  }
}