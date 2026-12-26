/**
 * Yugma forms -> one Google Sheet, with Sponsor, CommitteeVolunteer, Participant, and Teams tabs.
 *
 * Deploy as: Web app / Execute as Me / Who has access: Anyone.
 * Paste the deployment URL into VITE_GOOGLE_SHEETS_ENDPOINT.
 *
 * To update it later: paste the new code, save, then Deploy > Manage deployments > edit (pencil) >
 * Version: New version > Deploy. That keeps the same URL; "New deployment" would make another one.
 *
 * Participant has one row per payment order. It is written as "NOT PAID YET" just before the payment
 * page opens and becomes "PAID" when Cashfree confirms, whether or not the person comes back.
 * New columns (such as partner_ref) add themselves to row 1 with the first registration that has them.
 *
 * The partner report (/partner-report on the website) reads the Participant tab through PartnerReport.
 * It answers only with the right key: Project Settings > Script properties > REPORT_KEY, the same
 * value as SHARED_REPORT_KEY in Vercel. Without that property nobody can read anything.
 */
const SHEET_NAMES = ["Sponsor", "CommitteeVolunteer", "Participant", "PaymentUpdate", "PartnerReport"];
const PAYMENT_FIELDS = ["paymentStatus", "paymentAmount", "pricePerMember", "paidMemberCount"];
const REPORT_FIELDS = ["cashfreeOrderId", "partner_ref", "paymentStatus", "isTest", "fullName", "email", "phone", "linkedin", "portfolio", "teamMembers"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const body = JSON.parse(e.postData.contents || "{}");
    if (!SHEET_NAMES.includes(body.form)) return json({ ok: false, message: "Unknown form." }, 400);
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const data = body.data && typeof body.data === "object" ? body.data : {};
    const receivedAt = new Date().toISOString();
    if (body.form === "Participant") return saveParticipant(spreadsheet, data, receivedAt, true);
    if (body.form === "PaymentUpdate") return savePayment(spreadsheet, data, receivedAt);
    if (body.form === "PartnerReport") return reportRows(spreadsheet, body.key);
    const sheet = spreadsheet.getSheetByName(body.form) || spreadsheet.insertSheet(body.form);
    const headers = Object.keys(data);
    if (sheet.getLastRow() === 0) sheet.appendRow(["receivedAt", ...headers].map(flatten));
    else ensureHeaders(sheet, ["receivedAt", ...headers]);
    const finalHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    sheet.appendRow(finalHeaders.map((header) => header === "receivedAt" ? receivedAt : flatten(data[header])));
    return json({ ok: true, receivedAt });
  } catch (error) {
    return json({ ok: false, message: String(error && error.message || error) }, 500);
  } finally {
    lock.releaseLock();
  }
}

function saveParticipant(spreadsheet, data, receivedAt, withTeam) {
  const known = findRecord(spreadsheet, "Participant", "cashfreeOrderId", data.cashfreeOrderId);
  const participantId = known && known.record.participantId || nextId("P");
  const teamId = known && known.record.teamId || nextId("T");
  const teamName = data.teamStatus === "I have a team" && data.teamName ? data.teamName : data.teamStatus === "Going solo" ? "Solo participant" : "Team to be assigned";
  const participant = Object.assign({}, data, { participantId, teamId, teamName });
  if (known) {
    if (known.record.paymentStatus === "PAID" && data.paymentStatus !== "PAID") PAYMENT_FIELDS.forEach(function(field) { delete participant[field]; });
    updateRecord(spreadsheet, "Participant", known.row, participant);
  } else {
    appendRecord(spreadsheet, "Participant", Object.assign(participant, { receivedAt }));
  }
  if (withTeam && !findRecord(spreadsheet, "Teams", "participantId", participantId)) {
    const members = [{ name: data.fullName || "", github: data.portfolio || "", linkedin: data.linkedin || "", role: data.role || "" }].concat(Array.isArray(data.teamMembers) ? data.teamMembers : []);
    members.forEach(function(member, index) {
      appendRecord(spreadsheet, "Teams", { receivedAt, teamId, teamName, participantId, memberNumber: index + 1, memberName: member.name || "", github: member.github || "", linkedin: member.linkedin || "", role: member.role || "" });
    });
  }
  return json({ ok: true, receivedAt, participantId, teamId });
}

function savePayment(spreadsheet, data, receivedAt) {
  if (!data.cashfreeOrderId || data.paymentStatus !== "PAID") return json({ ok: false, message: "Not a confirmed payment." }, 400);
  const known = findRecord(spreadsheet, "Participant", "cashfreeOrderId", data.cashfreeOrderId);
  if (!known) return saveParticipant(spreadsheet, data, receivedAt, false);
  const payment = {};
  PAYMENT_FIELDS.concat("partner_ref").forEach(function(field) { if (data[field] !== undefined) payment[field] = data[field]; });
  updateRecord(spreadsheet, "Participant", known.row, payment);
  return json({ ok: true, receivedAt, participantId: known.record.participantId });
}

function reportRows(spreadsheet, key) {
  const expected = PropertiesService.getScriptProperties().getProperty("REPORT_KEY");
  if (!expected || key !== expected) return json({ ok: false, message: "Not allowed." }, 403);
  const sheet = spreadsheet.getSheetByName("Participant");
  if (!sheet || sheet.getLastRow() < 2) return json({ ok: true, rows: [] });
  const cells = sheet.getRange(1, 1, sheet.getLastRow(), sheet.getLastColumn()).getValues();
  const rows = cells.slice(1).map(function(line) {
    const row = {};
    REPORT_FIELDS.forEach(function(field) { row[field] = String(line[cells[0].indexOf(field)] === undefined ? "" : line[cells[0].indexOf(field)]); });
    return row;
  });
  return json({ ok: true, rows: rows.filter(function(row) { return row.cashfreeOrderId; }) });
}

function findRecord(spreadsheet, name, column, value) {
  const sheet = spreadsheet.getSheetByName(name);
  if (!value || !sheet || sheet.getLastRow() < 2) return null;
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const at = headers.indexOf(column);
  if (at < 0) return null;
  const index = sheet.getRange(2, at + 1, sheet.getLastRow() - 1, 1).getValues().findIndex(function(cell) { return String(cell[0]) === String(value); });
  if (index < 0) return null;
  const cells = sheet.getRange(index + 2, 1, 1, headers.length).getValues()[0];
  const record = {};
  headers.forEach(function(header, i) { record[header] = cells[i]; });
  return { row: index + 2, record };
}

function updateRecord(spreadsheet, name, row, data) {
  const sheet = spreadsheet.getSheetByName(name);
  ensureHeaders(sheet, Object.keys(data));
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  headers.forEach(function(header, i) { if (Object.prototype.hasOwnProperty.call(data, header)) sheet.getRange(row, i + 1).setValue(flatten(data[header])); });
}

function appendRecord(spreadsheet, name, data) {
  const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
  const headers = Object.keys(data);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers.map(flatten));
  else ensureHeaders(sheet, headers);
  const finalHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  sheet.appendRow(finalHeaders.map(function(header) { return flatten(data[header]); }));
}

function nextId(prefix) { return "YGM-" + prefix + "-" + Utilities.getUuid().replace(/-/g, "").slice(0, 10).toUpperCase(); }

function ensureHeaders(sheet, needed) {
  const existing = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
  const missing = needed.filter((header) => !existing.includes(header));
  if (missing.length) sheet.getRange(1, existing.length + 1, 1, missing.length).setValues([missing.map(flatten)]);
}

function flatten(value) {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /^[=+\-@']/.test(text) ? "'" + text : text;
}

function json(payload, status) { return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  if (!e || !e.parameter || e.parameter.count !== "lights") return json({ ok: false, message: "Nothing here." }, 404);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Participant");
  if (!sheet || sheet.getLastRow() < 2) return json({ ok: true, lights: 0 });
  const rows = sheet.getDataRange().getValues();
  const status = rows[0].indexOf("paymentStatus");
  return json({ ok: true, lights: rows.slice(1).filter(function(row) { return status >= 0 && String(row[status]).toUpperCase() === "PAID"; }).length });
}
