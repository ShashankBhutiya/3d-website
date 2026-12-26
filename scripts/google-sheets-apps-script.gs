/**
 * Yugma forms -> one Google Sheet, with Sponsor, CommitteeVolunteer, Participant, and Teams tabs.
 *
 * Deploy as: Web app / Execute as Me / Who has access: Anyone.
 * Paste the deployment URL into VITE_GOOGLE_SHEETS_ENDPOINT.
 */
const SHEET_NAMES = ["Sponsor", "CommitteeVolunteer", "Participant"];

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (!SHEET_NAMES.includes(body.form)) return json({ ok: false, message: "Unknown form." }, 400);

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const data = body.data && typeof body.data === "object" ? body.data : {};
    const receivedAt = new Date().toISOString();
    if (body.form === "Participant") return saveParticipant(spreadsheet, data, receivedAt);

    const sheet = spreadsheet.getSheetByName(body.form) || spreadsheet.insertSheet(body.form);
    const headers = Object.keys(data);

    if (sheet.getLastRow() === 0) sheet.appendRow(["receivedAt", ...headers]);
    else ensureHeaders(sheet, ["receivedAt", ...headers]);

    const finalHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const row = finalHeaders.map((header) => header === "receivedAt" ? receivedAt : flatten(data[header]));
    sheet.appendRow(row);
    return json({ ok: true, receivedAt });
  } catch (error) {
    return json({ ok: false, message: String(error && error.message || error) }, 500);
  }
}

/**
 * Public, read-only registration-light endpoint.
 * Returns only the number of paid participant registrations.
 * Example: .../exec?lights=1
 */
function doGet(e) {
  if (!e || !e.parameter || e.parameter.lights !== "1") {
    return json({ ok: false, message: "Nothing here." }, 404);
  }

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Participant");
  if (!sheet || sheet.getLastRow() < 2) return json({ ok: true, lights: 0 });

  const rows = sheet.getDataRange().getValues();
  const statusColumn = rows[0].indexOf("paymentStatus");
  if (statusColumn < 0) return json({ ok: true, lights: 0 });

  const paid = rows.slice(1).filter((row) => String(row[statusColumn]).toUpperCase() === "PAID").length;
  return json({ ok: true, lights: paid });
}

function saveParticipant(spreadsheet, data, receivedAt) {
  const participantId = nextId("P");
  const teamId = nextId("T");
  const teamName = data.teamStatus === "I have a team" && data.teamName ? data.teamName : data.teamStatus === "Going solo" ? "Solo participant" : "Team to be assigned";
  const participant = Object.assign({}, data, { participantId, teamId, teamName, receivedAt });
  appendRecord(spreadsheet, "Participant", participant);

  const members = [{ name: data.fullName || "", github: data.portfolio || "", linkedin: data.linkedin || "", role: data.role || "" }].concat(Array.isArray(data.teamMembers) ? data.teamMembers : []);
  members.forEach(function(member, index) {
    appendRecord(spreadsheet, "Teams", {
      receivedAt: receivedAt,
      teamId: teamId,
      teamName: teamName,
      participantId: participantId,
      memberNumber: index + 1,
      memberName: member.name || "",
      github: member.github || "",
      linkedin: member.linkedin || "",
      role: member.role || ""
    });
  });
  return json({ ok: true, receivedAt: receivedAt, participantId: participantId, teamId: teamId });
}

function appendRecord(spreadsheet, name, data) {
  const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
  const headers = Object.keys(data);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  else ensureHeaders(sheet, headers);
  const finalHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  sheet.appendRow(finalHeaders.map(function(header) { return flatten(data[header]); }));
}

function nextId(prefix) {
  return "YGM-" + prefix + "-" + Utilities.getUuid().replace(/-/g, "").slice(0, 10).toUpperCase();
}

function ensureHeaders(sheet, needed) {
  const existing = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
  const missing = needed.filter((header) => !existing.includes(header));
  if (missing.length) sheet.getRange(1, existing.length + 1, 1, missing.length).setValues([missing]);
}

function flatten(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function json(payload, status) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * The home page lights one window per registration. It only ever learns how many have paid: no names, no rows.
 * After pasting a new version of this script: Deploy > Manage deployments > Edit > New version.
 */
function doGet(e) {
  if (!e || !e.parameter || e.parameter.count !== "lights") return json({ ok: false, message: "Nothing here." }, 404);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Participant");
  if (!sheet || sheet.getLastRow() < 2) return json({ ok: true, lights: 0 });
  const rows = sheet.getDataRange().getValues();
  const status = rows[0].indexOf("paymentStatus");
  return json({ ok: true, lights: rows.slice(1).filter(function(row) { return status >= 0 && row[status] === "PAID"; }).length });
}
