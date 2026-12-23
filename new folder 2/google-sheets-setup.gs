/**
 * Google Apps Script endpoint for the Refund Request form.
 *
 * Setup:
 * 1. Open the destination Google Sheet and choose Extensions > Apps Script.
 * 2. Replace the editor contents with this script and save.
 * 3. Choose Deploy > New deployment > Web app.
 * 4. Set Execute as: Me. Set Who has access: Anyone. Deploy and authorize access.
 * 5. Copy the Web app URL ending in /exec into GOOGLE_SHEETS_WEB_APP_URL in index.html.
 */
const SHEET_NAME = 'Refund Requests';

const HEADERS = [
  'Submitted At',
  'Full Name',
  'Email Address',
  'Street Address',
  'City',
  'State / Province',
  'ZIP / Postal Code',
  'Product',
  'Bill Number',
  'Phone Number',
  'Refund Amount'
];

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Request body is missing.' });
    }

    const data = JSON.parse(e.postData.contents);
    const required = [
      'name',
      'email',
      'address',
      'city',
      'state',
      'zip',
      'product',
      'billNumber',
      'phoneNumber',
      'refundAmount'
    ];

    const missing = required.filter(function (key) {
      return data[key] === undefined || String(data[key]).trim() === '';
    });

    if (missing.length) {
      return jsonResponse_({
        ok: false,
        error: 'Missing required fields.',
        fields: missing
      });
    }

    const amount = Number(data.refundAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return jsonResponse_({
        ok: false,
        error: 'Refund amount must be greater than zero.'
      });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);

    try {
      const sheet = getOrCreateSheet_();

      sheet.appendRow([
        new Date(),
        safeCell_(data.name),
        safeCell_(data.email),
        safeCell_(data.address),
        safeCell_(data.city),
        safeCell_(data.state),
        safeCell_(data.zip),
        safeCell_(data.product),
        safeCell_(data.billNumber),
        safeCell_(data.phoneNumber),
        amount
      ]);
    } finally {
      lock.releaseLock();
    }

    return jsonResponse_({
      ok: true,
      message: 'Refund request received.'
    });
  } catch (error) {
    console.error(error);

    return jsonResponse_({
      ok: false,
      error: 'Could not save this refund request.'
    });
  }
}

function getOrCreateSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();

  if (!spreadsheet) {
    throw new Error('Bind this script to the destination Google Sheet.');
  }

  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  } else if (sheet.getLastRow() > 0) {
    const columnCount = Math.max(sheet.getLastColumn(), HEADERS.length);
    const existingHeaders = sheet
      .getRange(1, 1, 1, columnCount)
      .getDisplayValues()[0]
      .map(function (header) {
        return String(header).trim();
      });

    const headersMatch = HEADERS.every(function (header, index) {
      return existingHeaders[index] === header;
    }) && existingHeaders.slice(HEADERS.length).every(function (header) {
      return header === '';
    });

    if (!headersMatch) {
      const containsBankDataHeaders = [
        'Bank Name',
        'Account Number',
        'Routing Number'
      ].some(function (header) {
        return existingHeaders.indexOf(header) !== -1;
      });

      if (!containsBankDataHeaders) {
        throw new Error(
          'The existing sheet has different columns. Review it and use a new sheet for this form.'
        );
      }

      const legacyName = SHEET_NAME + ' - legacy';

      if (spreadsheet.getSheetByName(legacyName)) {
        throw new Error(
          'A legacy sheet already exists. Review the existing sheets and choose a new destination.'
        );
      }

      sheet.setName(legacyName);
      sheet = spreadsheet.insertSheet(SHEET_NAME);
    }
  }

  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  sheet.autoResizeColumns(1, HEADERS.length);

  return sheet;
}

// Prevent submitted values starting with formula characters from being treated as formulas.
function safeCell_(value) {
  const text = String(value == null ? '' : value).trim();
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse_(body) {
  return ContentService
    .createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}