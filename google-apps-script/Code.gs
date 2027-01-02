/**
 * Google Apps Script Web App for "Methaq - Visitors Analytics"
 *
 * Setup (takes 30 seconds):
 * 1. Open the "Methaq - Visitors Analytics" Google Sheet.
 * 2. Go to Extensions -> Apps Script.
 * 3. Delete any existing code, paste this file, and Save.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Authorize and copy the generated Web App URL (ends with /exec).
 */

var SHEET_NAME = "Visits";

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: "Methaq Visitors Analytics" })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var data = JSON.parse(raw);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Timestamp",
        "Country",
        "CountryCode",
        "Governorate",
        "City",
        "Latitude",
        "Longitude",
        "Source",
        "Device",
        "Page",
      ]);
    }

    var timestamp = Utilities.formatDate(
      new Date(),
      "Africa/Cairo",
      "yyyy-MM-dd HH:mm:ss"
    );

    sheet.appendRow([
      timestamp,
      String(data.country || ""),
      String(data.countryCode || ""),
      String(data.governorate || ""),
      String(data.city || ""),
      data.lat != null ? data.lat : "",
      data.lon != null ? data.lon : "",
      String(data.source || ""),
      String(data.device || ""),
      String(data.page || "/"),
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
