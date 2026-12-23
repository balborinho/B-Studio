/**
 * B-Studio Online — Google Apps Script backend
 * Storage: one JSON document in a Google Sheet.
 * Authentication: Google Identity Services ID token (verified server-side).
 * Roles: OWNER (full access) and EDITOR (task status/assignee only).
 */

const DATA_SHEET = 'BStudioData';
const DATA_KEY = 'main';
const ALLOWED_TASK_STATUSES = ['na', 'todo', 'doing', 'review', 'done'];

function doGet() {
  return json_({ ok: true, service: 'B-Studio API', version: '0.1.0' });
}

function doPost(e) {
  let nonce = '';
  try {
    const raw = e && e.parameter && e.parameter.payload ? e.parameter.payload : (e && e.postData && e.postData.contents) || '{}';
    const body = JSON.parse(raw);
    nonce = String(body.nonce || '');
    const user = authenticate_(body.idToken);
    let result;
    if (body.action === 'load') {
      result = { ok: true, role: roleFor_(user.email), email: user.email, db: loadDb_() };
    } else if (body.action === 'save') {
      const lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        const current = loadDb_();
        const incoming = body.db;
        if (!incoming || !Array.isArray(incoming.projects) || !Array.isArray(incoming.templates)) throw new Error('Invalid database payload.');
        const role = roleFor_(user.email);
        if (role !== 'OWNER') validateEditorChanges_(current, incoming);
        saveDb_(incoming);
        result = { ok: true, role: role, email: user.email, savedAt: new Date().toISOString() };
      } finally { lock.releaseLock(); }
    } else throw new Error('Unknown action.');
    return bridgeResponse_(result, nonce);
  } catch (err) {
    return bridgeResponse_({ ok: false, error: String(err && err.message ? err.message : err) }, nonce);
  }
}

// A hidden cross-origin form/iframe bridge avoids browser CORS preflight limitations
// of Apps Script web apps. The server still authenticates and authorises every request.
function bridgeResponse_(payload, nonce) {
  const safePayload = JSON.stringify(JSON.stringify(payload)).replace(/</g, '\\u003c');
  const safeNonce = JSON.stringify(String(nonce || '')).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body><script>' +
    'window.parent.postMessage({channel:"BStudio",nonce:' + safeNonce + ',payload:JSON.parse(' + safePayload + ')},"*");' +
    '</script></body></html>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function authenticate_(idToken) {
  if (!idToken) throw new Error('Google sign-in required.');
  const response = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), {
    muteHttpExceptions: true
  });
  if (response.getResponseCode() !== 200) throw new Error('Google authentication failed.');
  const claims = JSON.parse(response.getContentText());
  const props = PropertiesService.getScriptProperties();
  const clientId = props.getProperty('GOOGLE_OAUTH_CLIENT_ID');
  if (!clientId || claims.aud !== clientId) throw new Error('Invalid Google OAuth audience.');
  if (claims.email_verified !== 'true' && claims.email_verified !== true) throw new Error('Google email is not verified.');
  if (!claims.email) throw new Error('Google account email unavailable.');
  return { email: String(claims.email).toLowerCase() };
}

function roleFor_(email) {
  const props = PropertiesService.getScriptProperties();
  const owner = String(props.getProperty('OWNER_EMAIL') || '').trim().toLowerCase();
  const editors = String(props.getProperty('EDITOR_EMAILS') || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  if (!owner) throw new Error('OWNER_EMAIL is not configured in Script Properties.');
  if (email === owner) return 'OWNER';
  if (editors.indexOf(email) !== -1) return 'EDITOR';
  throw new Error('This Google account is not authorised to use B-Studio.');
}

function getSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('SPREADSHEET_ID is not configured in Script Properties.');
  const ss = SpreadsheetApp.openById(id);
  let sheet = ss.getSheetByName(DATA_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(DATA_SHEET);
    sheet.getRange(1, 1, 1, 2).setValues([['key', 'json']]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function loadDb_() {
  const sheet = getSheet_();
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === DATA_KEY && values[i][1]) return JSON.parse(values[i][1]);
  }
  return {
    templates: [
      { id: 'tpl-2d-default', name: '2D Animation', description: 'Pipeline for 2D animation', tasks: ['Script','Design','Storyboard','Audio Pre','Animatic','Layout','Animation','Polish','VFX','Render','Compositing','Audio Post','Editing'] },
      { id: 'tpl-3d-default', name: '3D Animation', description: 'Pipeline for 3D animation', tasks: ['Script','Design','Storyboard','Audio Pre','Animatic','Layout','Modelling','Shading','Rigging','Animation','Polish','VFX','Lighting','Render','Compositing','Audio Post','Editing'] }
    ],
    projects: [], users: [], quickLinks: []
  };
}

function saveDb_(db) {
  const sheet = getSheet_();
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === DATA_KEY) {
      sheet.getRange(i + 1, 2).setValue(JSON.stringify(db));
      return;
    }
  }
  sheet.appendRow([DATA_KEY, JSON.stringify(db)]);
}

/** Editors may only change task.status and task.assigneeId on existing tasks. */
function validateEditorChanges_(oldDb, newDb) {
  // Editors may change only status and assigneeId on tasks that already exist.
  if (!oldDb || !newDb || !sameJson_(oldDb.templates || [], newDb.templates || []) ||
      !sameJson_(oldDb.users || [], newDb.users || []) ||
      !sameJson_(oldDb.quickLinks || [], newDb.quickLinks || [])) {
    throw new Error('Only the owner can change templates, users or quick links.');
  }
  const oldProjects = oldDb.projects || [];
  const newProjects = newDb.projects || [];
  if (oldProjects.length !== newProjects.length) throw new Error('Only the owner can create or delete projects.');

  const oldCopy = JSON.parse(JSON.stringify(oldDb));
  const newCopy = JSON.parse(JSON.stringify(newDb));
  oldCopy.projects.forEach((project, pi) => {
    const incomingProject = newCopy.projects[pi];
    if (!incomingProject || !sameJson_(project.id, incomingProject.id)) throw new Error('Project structure cannot be changed by editors.');
    const oldShots = project.shots || [];
    const newShots = incomingProject.shots || [];
    if (oldShots.length !== newShots.length) throw new Error('Only the owner can create or delete shots.');
    oldShots.forEach((shot, si) => {
      const incomingShot = newShots[si];
      if (!incomingShot || !sameJson_(shot.id, incomingShot.id)) throw new Error('Shot structure cannot be changed by editors.');
      const oldTasks = shot.tasks || [];
      const newTasks = incomingShot.tasks || [];
      if (oldTasks.length !== newTasks.length) throw new Error('Task structure cannot be changed by editors.');
      oldTasks.forEach((task, ti) => {
        const incomingTask = newTasks[ti];
        if (!incomingTask || !sameJson_(task.id, incomingTask.id)) throw new Error('Task structure cannot be changed by editors.');
        if (ALLOWED_TASK_STATUSES.indexOf(incomingTask.status) === -1) throw new Error('Invalid task status.');
        const assignee = incomingTask.assigneeId || null;
        if (assignee && !(newDb.users || []).some(u => u.id === assignee)) throw new Error('Assignee does not exist.');
        delete task.status; delete task.assigneeId;
        delete incomingTask.status; delete incomingTask.assigneeId;
      });
    });
  });
  if (!sameJson_(oldCopy, newCopy)) throw new Error('Editors may only change task status and assignment.');
}

function indexById_(arr) {
  const out = {};
  (arr || []).forEach(x => { if (!x || !x.id || out[x.id]) throw new Error('Missing or duplicate record ID.'); out[x.id] = x; });
  return out;
}
function sameJson_(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the Apps Script editor to initialise the storage sheet. */
function initialiseBStudio() {
  const sheet = getSheet_();
  if (sheet.getLastRow() < 1) sheet.getRange(1, 1, 1, 2).setValues([['key', 'json']]);
  loadDb_();
}
