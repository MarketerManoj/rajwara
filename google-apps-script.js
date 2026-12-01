/**
 * ============================================================================
 * RAJWARA ROYALE — GOOGLE SHEETS CRM INTEGRATION (Google Apps Script)
 * ============================================================================
 * HOW TO SETUP:
 * 1. Open Google Sheets (sheets.google.com) -> Create a new blank spreadsheet.
 * 2. Name it: "Jaipur Royal Travel - Leads CRM".
 * 3. Go to Extensions -> Apps Script.
 * 4. Delete any existing code and paste this entire file.
 * 5. Save (Ctrl+S), then select `setupCRMHeaders` from the function dropdown
 *    at the top and click "Run" (grant permissions when asked).
 * 6. Click "Deploy" -> "New deployment":
 *    - Select type: "Web app"
 *    - Description: "Jaipur Landing Page CRM"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 7. Click "Deploy", copy the Web App URL, and paste it into `config.js`
 *    under `appsScriptUrl`.
 * ============================================================================
 */

const SHEET_NAME = "Leads_CRM";

function setupCRMHeaders() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  const headers = [
    "Lead ID",
    "Timestamp",
    "Full Name",
    "Phone Number",
    "Email",
    "Preferred Package",
    "Travel Date",
    "Guests",
    "Budget Range",
    "CTA Source",
    "UTM Source",
    "UTM Medium",
    "UTM Campaign",
    "Landing Page URL",
    "Lead Status",
    "Assigned To",
    "Follow-Up Date",
    "Notes",
  ];

  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setBackground("#5C0A1E");
  headerRange.setFontColor("#F6E7C1");
  headerRange.setFontWeight("bold");
  headerRange.setHorizontalAlignment("center");
  sheet.setFrozenRows(1);

  // Add CRM Status dropdown validation for rows 2 to 1000
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(
      [
        "New Lead",
        "Contacted",
        "Itinerary Sent",
        "Negotiation",
        "Confirmed",
        "Lost",
      ],
      true
    )
    .build();
  sheet.getRange("O2:O1000").setDataValidation(statusRule);

  // Auto-resize columns for clean CRM view
  for (let i = 1; i <= headers.length; i++) {
    sheet.setColumnWidth(i, i === 2 || i === 14 ? 190 : 150);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      setupCRMHeaders();
      sheet = ss.getSheetByName(SHEET_NAME);
    }

    let data = {};
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else {
      data = e.parameter || {};
    }

    const lastRow = sheet.getLastRow();
    const leadNumber = String(lastRow).padStart(4, "0");
    const leadId = "JPR-" + leadNumber;
    const timestamp = Utilities.formatDate(
      new Date(),
      "Asia/Kolkata",
      "dd-MMM-yyyy HH:mm:ss"
    );

    const row = [
      leadId,
      timestamp,
      data.fullName || "",
      data.phone || "",
      data.email || "",
      data.packageName || "Custom Royal Plan",
      data.travelDate || "",
      data.guests || "",
      data.budget || "",
      data.ctaSource || "Direct Form",
      data.utmSource || "",
      data.utmMedium || "",
      data.utmCampaign || "",
      data.pageUrl || "",
      "New Lead",
      "Unassigned",
      "",
      data.notes || "",
    ];

    sheet.appendRow(row);

    return ContentService.createTextOutput(
      JSON.stringify({ status: "success", leadId: leadId })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: error.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ status: "active", service: "Rajwara Royale CRM Webhook" })
  ).setMimeType(ContentService.MimeType.JSON);
}
