/**
 * SMCI — Lead capture ke Google Sheets (Orderflow Masterclass).
 *
 * Script ini container-bound — deploy LANGSUNG di dalam sheet leads
 * yang sudah ditentukan untuk campaign ini:
 *   https://docs.google.com/spreadsheets/d/1F5cf1NR7B4xisYvF_7TDvZv_3V2nquu2ZG8TSv_8gcA/edit
 *
 * DEPLOY:
 *   1. Buka sheet di atas (pastikan kamu punya akses edit).
 *   2. Extensions → Apps Script. Hapus isi default, tempel seluruh file ini.
 *   3. Deploy → New deployment → pilih tipe "Web app".
 *        - Description : SMCI Orderflow Masterclass leads
 *        - Execute as  : Me
 *        - Who has access : Anyone
 *   4. Authorize saat diminta. Salin URL "Web app" yang berakhiran /exec.
 *   5. Tempel URL itu ke VITE_SHEETS_ENDPOINT di .env front-end.
 *
 * Setiap submit dari form akan menambah 1 baris di sheet "Leads".
 * Header dibuat otomatis pada baris pertama bila sheet masih kosong.
 *
 * Kolom "Tanggal Webinar" diisi dari nilai WEBINAR_BATCH_DATE yang
 * di-hardcode di landing.tsx — jadi tiap deploy/batch webinar otomatis
 * tertandai, dan leads dari batch berbeda bisa dibedakan di sheet ini.
 */

var SHEET_NAME = "Leads";
var HEADERS = ["Timestamp", "Nama", "WhatsApp", "Email", "Pengalaman", "Tanggal Webinar", "Source", "Page"];

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
    }

    var d = parsePayload_(e);

    sheet.appendRow([
      d.timestamp || new Date().toISOString(),
      d.nama || "",
      d.whatsapp || "",
      d.email || "",
      d.experience || "",
      d.webinarDate || "",
      d.source || "",
      d.page || "",
    ]);

    return jsonOut_({ result: "success" });
  } catch (err) {
    return jsonOut_({ result: "error", message: String(err) });
  }
}

function doGet() {
  return ContentService.createTextOutput(
    "SMCI lead endpoint aktif."
  );
}

/** Terima payload JSON (text/plain) atau form-encoded. */
function parsePayload_(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (ignore) {
      // bukan JSON — jatuh ke parameter di bawah
    }
  }
  return (e && e.parameter) ? e.parameter : {};
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
