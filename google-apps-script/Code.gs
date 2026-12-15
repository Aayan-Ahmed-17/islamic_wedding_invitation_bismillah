/**
 * Google Apps Script Web App Bridge — "Events" Sheet Database (Mehfil-e-Naat & Bayan)
 *
 * SETUP:
 * 1. Create a NEW Google Sheet (separate from your Weddings sheet) and open Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and save.
 * 3. In Project Settings -> Script Properties, add:
 *      Key: APPS_SCRIPT_SECRET
 *      Value: <same random secret as EVENTS_APPS_SCRIPT_SECRET (or APPS_SCRIPT_SECRET) in Vercel>
 * 4. Run initializeSheetOnce() once from the Apps Script editor to create the "Events" tab.
 * 5. Click Deploy -> New deployment -> Web app:
 *      Execute as: Me
 *      Who has access: Anyone
 * 6. Copy the /exec Web App URL into EVENTS_APPS_SCRIPT_URL in .env.local and Vercel.
 */

const SHEET_NAME = 'Events';

const HEADERS = [
  'slug',
  'status',
  'event_title',
  'host_name',
  'seal_monogram',
  'event_date',
  'display_date',
  'hijri_date',
  'speaker_1_name',
  'speaker_1_role',
  'speaker_2_name',
  'speaker_2_role',
  'schedule_json',
  'venue_name',
  'venue_address',
  'google_maps_url',
  'closing_message',
  'closing_dua_arabic',
  'closing_dua_translation',
  'expires_at',
  'created_at',
  'updated_at',
  'bride_name',
  'groom_name',
];

/**
 * Run manually once from the Apps Script editor to initialize the "Events" tab.
 */
function initializeSheetOnce() {
  ensureSheet_();
}

function ensureSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  const firstRowRange = sheet.getRange(1, 1, 1, HEADERS.length);
  const existing = firstRowRange.getValues()[0];
  let changed = false;
  const updatedHeaders = existing.map(function (cell, idx) {
    const val = String(cell).trim();
    if (!val) {
      changed = true;
      return HEADERS[idx];
    }
    return cell;
  });
  if (changed) {
    firstRowRange.setNumberFormat('@');
    firstRowRange.setValues([updatedHeaders]);
    firstRowRange.setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getExpectedSecret_() {
  return PropertiesService.getScriptProperties().getProperty('APPS_SCRIPT_SECRET') || '';
}

function isAuthorized_(provided) {
  const expected = getExpectedSecret_();
  if (!expected || !provided || expected.length !== provided.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ provided.charCodeAt(i);
  }
  return diff === 0;
}

function rowToObject_(headers, row) {
  const obj = {};
  for (let i = 0; i < headers.length; i++) {
    const key = headers[i];
    const val = row[i];
    obj[key] = val === null || val === undefined ? '' : String(val);
  }
  return obj;
}

function objectToRow_(headers, obj) {
  return headers.map(function (h) {
    const v = obj[h];
    return v === null || v === undefined ? '' : String(v);
  });
}

function findRowIndexBySlug_(sheet, slug) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const slugs = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
  const target = String(slug || '').trim().toLowerCase();
  for (let i = 0; i < slugs.length; i++) {
    if (String(slugs[i][0]).trim().toLowerCase() === target) {
      return i + 2;
    }
  }
  return -1;
}

function isRecordExpired_(record) {
  if (String(record.status).toLowerCase() === 'expired') {
    return true;
  }
  const exp = Date.parse(record.expires_at);
  if (!isNaN(exp) && Date.now() > exp) {
    return true;
  }
  return false;
}

function stripSensitiveForExpired_(record) {
  return {
    slug: record.slug,
    status: 'expired',
    event_title: record.event_title,
    bride_name: record.bride_name || '',
    groom_name: record.groom_name || '',
    display_date: record.display_date,
    hijri_date: record.hijri_date,
    expires_at: record.expires_at,
  };
}

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || (params.slug ? 'get' : 'health')).toLowerCase();
    const secret = String(params.secret || '');
    const scope = String(params.scope || 'public').toLowerCase();

    if (action === 'health') {
      return jsonResponse_({ ok: true, service: 'events-bridge', tab: SHEET_NAME });
    }

    const sheet = ensureSheet_();

    if (action === 'list') {
      if (!isAuthorized_(secret)) {
        return jsonResponse_({ ok: false, error: 'UNAUTHORIZED' });
      }
      const lastRow = sheet.getLastRow();
      if (lastRow < 2) {
        return jsonResponse_({ ok: true, data: [] });
      }
      const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getDisplayValues();
      const items = rows
        .map(function (r) { return rowToObject_(HEADERS, r); })
        .filter(function (item) { return item.slug !== ''; });
      return jsonResponse_({ ok: true, data: items });
    }

    if (action === 'get') {
      const slug = String(params.slug || '').trim().toLowerCase();
      if (!slug) {
        return jsonResponse_({ ok: false, error: 'MISSING_SLUG' });
      }
      const rowIndex = findRowIndexBySlug_(sheet, slug);
      if (rowIndex === -1) {
        return jsonResponse_({ ok: false, error: 'NOT_FOUND' });
      }
      const row = sheet.getRange(rowIndex, 1, 1, HEADERS.length).getDisplayValues()[0];
      const record = rowToObject_(HEADERS, row);

      const isAdmin = scope === 'admin' && isAuthorized_(secret);
      if (isAdmin) {
        return jsonResponse_({ ok: true, expired: isRecordExpired_(record), data: record });
      }

      if (String(record.status).toLowerCase() === 'draft') {
        return jsonResponse_({ ok: false, error: 'NOT_FOUND' });
      }

      if (isRecordExpired_(record)) {
        return jsonResponse_({
          ok: true,
          expired: true,
          data: stripSensitiveForExpired_(record),
        });
      }

      return jsonResponse_({ ok: true, expired: false, data: record });
    }

    return jsonResponse_({ ok: false, error: 'UNKNOWN_ACTION' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'SERVER_ERROR', message: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);

    if (!isAuthorized_(String(body.secret || ''))) {
      return jsonResponse_({ ok: false, error: 'UNAUTHORIZED' });
    }

    const action = String(body.action || '').toLowerCase();
    const sheet = ensureSheet_();
    const nowIso = new Date().toISOString();

    if (action === 'create') {
      const payload = body.data || {};
      const slug = String(payload.slug || '').trim().toLowerCase();
      if (!slug) {
        return jsonResponse_({ ok: false, error: 'MISSING_SLUG' });
      }
      if (findRowIndexBySlug_(sheet, slug) !== -1) {
        return jsonResponse_({ ok: false, error: 'SLUG_EXISTS' });
      }

      const record = Object.assign({}, payload, {
        slug: slug,
        created_at: nowIso,
        updated_at: nowIso,
      });
      const nextRow = sheet.getLastRow() + 1;
      const range = sheet.getRange(nextRow, 1, 1, HEADERS.length);
      range.setNumberFormat('@');
      range.setValues([objectToRow_(HEADERS, record)]);

      return jsonResponse_({ ok: true, data: record });
    }

    if (action === 'update') {
      const payload = body.data || {};
      const lookupSlug = String(body.original_slug || payload.slug || '').trim().toLowerCase();
      const newSlug = String(payload.slug || lookupSlug).trim().toLowerCase();
      if (!lookupSlug || !newSlug) {
        return jsonResponse_({ ok: false, error: 'MISSING_SLUG' });
      }

      const rowIndex = findRowIndexBySlug_(sheet, lookupSlug);
      if (rowIndex === -1) {
        return jsonResponse_({ ok: false, error: 'NOT_FOUND' });
      }

      if (newSlug !== lookupSlug && findRowIndexBySlug_(sheet, newSlug) !== -1) {
        return jsonResponse_({ ok: false, error: 'SLUG_EXISTS' });
      }

      const existingRow = sheet.getRange(rowIndex, 1, 1, HEADERS.length).getDisplayValues()[0];
      const existing = rowToObject_(HEADERS, existingRow);

      const record = Object.assign({}, existing, payload, {
        slug: newSlug,
        created_at: existing.created_at || nowIso,
        updated_at: nowIso,
      });

      const range = sheet.getRange(rowIndex, 1, 1, HEADERS.length);
      range.setNumberFormat('@');
      range.setValues([objectToRow_(HEADERS, record)]);

      return jsonResponse_({ ok: true, data: record });
    }

    if (action === 'delete') {
      const slug = String(body.slug || '').trim().toLowerCase();
      if (!slug) {
        return jsonResponse_({ ok: false, error: 'MISSING_SLUG' });
      }
      const rowIndex = findRowIndexBySlug_(sheet, slug);
      if (rowIndex === -1) {
        return jsonResponse_({ ok: false, error: 'NOT_FOUND' });
      }
      sheet.deleteRow(rowIndex);
      return jsonResponse_({ ok: true, deleted: slug });
    }

    return jsonResponse_({ ok: false, error: 'UNKNOWN_ACTION' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'SERVER_ERROR', message: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {
      // Lock already released
    }
  }
}
