const RECEIPT_LABEL = "Portfolio Purchases";
const REVIEW_TAB = "Review";
const SHEET_ID_KEY = "PURCHASE_REVIEW_SHEET_ID";
const PUBLIC_ITEMS_KEY = "APPROVED_PURCHASES";
const SUGGESTION_COLUMN = 7;
const SUGGESTION_HEADER = "상품명 자동 제안 (비공개)";
const SUGGESTION_UNAVAILABLE = "상품명 확인 필요";
const MONTH_PATTERN = /^20\d{2}-(0[1-9]|1[0-2])$/;

function setupPurchases() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet?.getSheetByName(REVIEW_TAB)) {
    throw new Error("Run setupPurchases in the Apps Script project bound to the Review spreadsheet.");
  }

  const properties = PropertiesService.getScriptProperties();
  properties.setProperty(SHEET_ID_KEY, spreadsheet.getId());
  const handlers = new Set(ScriptApp.getProjectTriggers().map((trigger) => trigger.getHandlerFunction()));
  if (!handlers.has("syncReceiptCandidates")) {
    ScriptApp.newTrigger("syncReceiptCandidates").timeBased().everyHours(1).create();
  }
  if (!handlers.has("handleReviewEdit")) {
    ScriptApp.newTrigger("handleReviewEdit").forSpreadsheet(spreadsheet).onEdit().create();
  }
  syncReceiptCandidates();
}

function syncReceiptCandidates() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const properties = PropertiesService.getScriptProperties();
    const spreadsheet = SpreadsheetApp.openById(properties.getProperty(SHEET_ID_KEY));
    const review = spreadsheet.getSheetByName(REVIEW_TAB);
    const label = (Gmail.Users.Labels.list("me").labels || [])
      .find(({ name }) => name === RECEIPT_LABEL);

    if (label) {
      if (!review.getRange(1, SUGGESTION_COLUMN).getValue()) {
        review.getRange(1, SUGGESTION_COLUMN).setValue(SUGGESTION_HEADER);
      }

      const firstNewRow = Math.max(2, review.getLastRow() + 1);
      const existing = firstNewRow === 2 ? new Map() : new Map(
        review.getRange(2, 1, firstNewRow - 2, SUGGESTION_COLUMN).getValues()
          .flatMap(([id, , , publicName, , , suggestion], index) =>
            id ? [[String(id), { row: index + 2, done: Boolean(publicName || suggestion) }]] : []),
      );
      const { rows, suggestions } = receiptRows_(label.id, existing, spreadsheet.getSpreadsheetTimeZone());
      for (const { row, name } of suggestions) {
        review.getRange(row, SUGGESTION_COLUMN).setNumberFormat("@").setValue(name);
      }

      if (rows.length) {
        const requiredRows = firstNewRow + rows.length - 1;
        if (requiredRows > review.getMaxRows()) {
          review.insertRowsAfter(review.getMaxRows(), requiredRows - review.getMaxRows());
        }
        review.getRange(firstNewRow, 1, rows.length, 5).setNumberFormat("@");
        review.getRange(firstNewRow, SUGGESTION_COLUMN, rows.length).setNumberFormat("@");
        review.getRange(firstNewRow, 6, rows.length).insertCheckboxes();
        review.getRange(firstNewRow, 1, rows.length, SUGGESTION_COLUMN).setValues(rows);
      }
      if (rows.length || suggestions.length) SpreadsheetApp.flush();
    }
    publishApprovedPurchases_(review, true);
  } finally {
    lock.releaseLock();
  }
}

function receiptRows_(labelId, existing, timeZone) {
  const rows = [];
  const suggestions = [];
  let pageToken;
  do {
    const page = Gmail.Users.Messages.list("me", {
      labelIds: [labelId],
      q: "newer_than:90d",
      maxResults: 50,
      ...(pageToken ? { pageToken } : {}),
    });
    for (const { id } of page.messages || []) {
      const previous = existing.get(id);
      if (previous?.done || !/^[a-zA-Z0-9_-]+$/.test(id)) continue;
      const receipt = Gmail.Users.Messages.get("me", id, { format: "full" });
      if (!receipt.labelIds?.includes(labelId)) continue;
      const received = new Date(Number(receipt.internalDate));
      if (!Number.isFinite(received.getTime())) continue;

      const suggestion = purchaseSuggestion_(receipt);
      const reviewSuggestion = suggestion || SUGGESTION_UNAVAILABLE;
      if (previous) {
        suggestions.push({ row: previous.row, name: reviewSuggestion });
      } else {
        const subject = messageHeader_(receipt, "subject").replace(/[\r\n]+/g, " ").trim().slice(0, 240);
        const safeSubject = /^[=+\-@]/.test(subject) ? "'" + subject : subject;
        rows.push([
          id,
          Utilities.formatDate(received, timeZone, "yyyy-MM-dd"),
          safeSubject,
          suggestion,
          Utilities.formatDate(received, timeZone, "yyyy-MM"),
          Boolean(suggestion),
          reviewSuggestion,
        ]);
      }
      existing.set(id, { done: true });
      if (rows.length + suggestions.length === 50) break;
    }
    pageToken = page.nextPageToken;
  } while (pageToken && rows.length + suggestions.length < 50);
  return { rows, suggestions };
}

function handleReviewEdit(event) {
  const range = event?.range;
  if (!range || range.getSheet().getName() !== REVIEW_TAB ||
      range.getLastRow() < 2 || range.getLastColumn() < 2 || range.getColumn() > 6) return;

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    publishApprovedPurchases_(range.getSheet());
  } finally {
    lock.releaseLock();
  }
}

function publishApprovedPurchases_(review, sortReview = false) {
  const rowCount = review.getLastRow() - 1;
  const publicRange = rowCount > 0 ? review.getRange(2, 4, rowCount, 3) : null;
  const values = publicRange?.getValues() || [];
  const formulas = publicRange?.getFormulas() || [];
  const dates = rowCount > 0 ? review.getRange(2, 2, rowCount, 1).getDisplayValues().map(([day]) => day) : [];
  const items = values.flatMap(([name, month, approved], index) => {
    if (approved !== true || formulas[index].some(Boolean) ||
        typeof name !== "string" || typeof month !== "string" || !MONTH_PATTERN.test(month)) return [];

    const cleanName = name.replace(/\s+/g, " ").trim();
    return cleanName && cleanName.length <= 90 ? [{ name: cleanName, month, date: dates[index] }] : [];
  });
  items.sort((a, b) => b.month.localeCompare(a.month) || b.date.localeCompare(a.date));

  const published = items.slice(0, 5).map(({ name, month }) => ({ name, month }));
  PropertiesService.getScriptProperties().setProperty(PUBLIC_ITEMS_KEY, JSON.stringify({ items: published }));

  if (sortReview && dates.some((day, index) => index > 0 && dates[index - 1] < day)) {
    review.getRange(2, 1, rowCount, SUGGESTION_COLUMN).sort({ column: 2, ascending: false });
  }
}

function doGet() {
  const approved = PropertiesService.getScriptProperties().getProperty(PUBLIC_ITEMS_KEY);
  return ContentService.createTextOutput(approved || '{"items":[]}')
    .setMimeType(ContentService.MimeType.JSON);
}

function messageHeader_(message, name) {
  return (message.payload?.headers || [])
    .find((header) => header.name.toLowerCase() === name)?.value || "";
}

function receiptHtml_(part) {
  if (!part || part.filename) return "";
  if (part.mimeType === "text/html" && part.body?.data) {
    if (part.body.data.length > 800000) return "";
    const inlineData = part.body.data;
    try {
      if (typeof inlineData !== "string") return Utilities.newBlob(Array.from(inlineData)).getDataAsString("UTF-8");
      const padded = inlineData.padEnd(Math.ceil(inlineData.length / 4) * 4, "=");
      return Utilities.newBlob(Utilities.base64DecodeWebSafe(padded)).getDataAsString("UTF-8");
    } catch {
      return "";
    }
  }
  for (const child of part.parts || []) {
    const html = receiptHtml_(child);
    if (html) return html;
  }
  return "";
}

function receiptText_(html) {
  const entities = { amp: "&", apos: "'", quot: '"', nbsp: " ", lt: "<", gt: ">", reg: "®", trade: "™", ndash: "–" };
  return html.replace(/<!--[^]*?-->|<[^>]*>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, key) => {
      if (!key.startsWith("#")) return entities[key.toLowerCase()] ?? entity;
      const value = /^#x/i.test(key) ? parseInt(key.slice(2), 16) : Number(key.slice(1));
      return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : " ";
    }).replace(/[\s\u200b-\u200f\ufeff]+/g, " ").trim();
}

function orderMarkupNames_(html) {
  const names = [];
  for (const [, json] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([^]*?)<\/script>/gi)) {
    try {
      const root = JSON.parse(json);
      for (const order of [root?.["@graph"] || root].flat()) {
        if (![order?.["@type"]].flat().some((type) => /^(?:https?:\/\/schema\.org\/)?Order$/.test(type))) continue;
        for (const offer of [order.acceptedOffer || []].flat()) {
          if (typeof offer?.itemOffered?.name === "string") names.push(offer.itemOffered.name);
        }
      }
    } catch {
      // Ill-formed optional email markup is ignored.
    }
  }
  return names;
}

function purchaseSuggestion_(message) {
  const from = messageHeader_(message, "from").trim().match(/@([a-z0-9.-]+)>?$/i)?.[1]?.toLowerCase();
  const html = receiptHtml_(message.payload);
  if (!html) return "";

  let names = orderMarkupNames_(html);
  if (!names.length && from === "sayweee.com") {
    names = [...html.matchAll(/<div\b[^>]*class=["']item-child["'][^>]*>([^]*?)(?=<div\b[^>]*class=["']item-right["'])/gi)]
      .map(([, item]) => receiptText_(item).replace(/^Cold Pack\s+/i, ""));
  }
  if (!names.length && from === "receipts.newbalance.com") {
    names = [...html.matchAll(/<strong>\s*<span\b[^>]*>\s*([^<>]+)<\/span>\s*<\/strong>\s*<br\s*\/?\s*>\s*(?:<br\s*\/?\s*>\s*)?Style\s*#\s*:/gi)]
      .map(([, item]) => `New Balance ${receiptText_(item)}`);
  }
  if (!names.length && from === "us.mcdonalds.com") {
    names = [...html.matchAll(/<td\b[^>]*>((?:(?!<td\b|<\/tr>)[^])*?)<\/td>\s*<td\b[^>]*aria-label=["']Quantity \d+["']/gi)]
      .map(([, item]) => receiptText_(item))
      .filter((name) => !/^(?:no bag|bag|napkins?|utensils?)$/i.test(name));
  }

  const items = [...new Set(names.map((name) => receiptText_(name)))].filter((name) =>
    name.length >= 2 && name.length <= 180 && /[\p{L}\p{N}]/u.test(name) &&
    !/^[=+@-]|@|https?:|www\.|\d{3}[-. ]\d{3}[-. ]\d{4}|\d{8,}|\b(?:subtotal|shipping address|billing address|order (?:id|number))\b/i.test(name));
  if (!items.length) return "";

  const suffix = items.length > 1 ? ` +${items.length - 1}` : "";
  const limit = 90 - suffix.length;
  const first = items[0].length > limit ? items[0].slice(0, limit - 1).trimEnd() + "…" : items[0];
  return first + suffix;
}
