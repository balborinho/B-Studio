# B-Studio Online — integrated test package

This package contains an integrated test version of B-Studio with Google sign-in and a Google Sheets backend. It is intended for testing in a separate GitHub Pages folder or branch; it does not modify the current production version.

## Permission model

- **OWNER**: the Google account configured in `OWNER_EMAIL`. Can create/edit/delete projects and shots, manage templates/users/quick links, and update tasks.
- **EDITOR**: Google accounts listed in `EDITOR_EMAILS` (comma-separated). Can only change the `status` and `assigneeId` fields of existing tasks. The server rejects project creation/deletion, shot creation/deletion, project edits, template edits and user management.
- Other Google accounts are rejected.

The permission check is performed in Apps Script after verifying a Google Identity Services ID token. It is not based on hiding buttons in the browser.

## 1. Create the Google Sheet

1. Create a new Google spreadsheet, e.g. `B-Studio Database`.
2. Copy its spreadsheet ID from its URL (the part between `/d/` and `/edit`).
3. You do not need to create tabs manually; the script creates `BStudioData` on initialisation.

## 2. Create the Apps Script project

1. Open `https://script.google.com/` while signed in with the Google account that owns the spreadsheet.
2. Create a new standalone project, e.g. `B-Studio API`.
3. Replace the contents of `Code.gs` with `backend/Code.gs` from this package.
4. Open **Project Settings → Script Properties** and add:
   - `SPREADSHEET_ID` = your spreadsheet ID
   - `OWNER_EMAIL` = the exact Google account email that owns the spreadsheet
   - `EDITOR_EMAILS` = comma-separated collaborator Google account emails (can be blank initially)
   - `GOOGLE_OAUTH_CLIENT_ID` = `973725525225-e3m3rcuu44fnjreo86ao780hhoq3mts6.apps.googleusercontent.com`
5. Save the project.

## 3. Configure Google sign-in

The frontend uses Google Identity Services. The client ID is configured in `frontend/index.html`. The authorised JavaScript origins must include `https://balborinho.com` and `https://balborinho.github.io` (origins only; no `/B-Studio/` path). The same client ID must be stored in Script Properties as `GOOGLE_OAUTH_CLIENT_ID`.

Do not put a client secret in the frontend or in this repository. The client ID is public by design; the ID token is verified by Apps Script against the configured audience.

## 4. Initialise and deploy

1. In Apps Script, run `initialiseBStudio` once and authorise access to the spreadsheet.
2. Choose **Deploy → New deployment → Web app**.
3. Execute as: **Me** (the spreadsheet owner).
4. Who has access: **Anyone**. This makes the endpoint reachable; it does NOT grant data access by itself. Every request must carry a valid Google ID token, and the script enforces the owner/editor allow-list.
5. Deploy and copy the Web App URL. Keep it for the frontend configuration step.

## 5. Important security and operational notes

- Never put a spreadsheet ID, private key, client secret, or shared secret in the public frontend.
- Keep the spreadsheet private. Collaborators do not need direct access to it.
- Add collaborators only through `EDITOR_EMAILS` in Script Properties.
- The API stores the B-Studio data model as one JSON document in a single row. This preserves the existing nested data structure and makes migration easier. The spreadsheet is a storage backend, not intended for manual editing of individual task cells.
- Apps Script has execution and quota limits. This design is intended for a small production team, not high-volume concurrent editing.
- The frontend in this package is integrated with Google Identity Services and the Apps Script endpoint. Requests are sent through a hidden form/iframe bridge because Apps Script web apps do not reliably support browser CORS preflight. The server verifies each ID token and enforces OWNER/EDITOR permissions. JSON export remains available; JSON import is owner-only. Existing local IndexedDB data is not migrated automatically: export it from the old app and import it after signing in as OWNER.
- Before using real production data, make an export JSON backup.


## 6. Deploy the integrated version

1. Replace the Apps Script `Code.gs` with the version in `backend/Code.gs`.
2. Save, then choose **Deploy → Manage deployments → Edit → New version → Deploy**. Keep **Execute as: Me** and **Who has access: Anyone**. The web app URL should remain the same deployment URL.
3. In Google Cloud OAuth consent screen, ensure the app is in Testing and both `balborinho@gmail.com` and `nafergo@gmail.com` are listed as test users.
4. Upload the contents of `frontend/` to a separate test folder or branch on GitHub Pages first. Do not overwrite the current production version until both accounts have been tested.
5. Sign in as OWNER, import the JSON export from the previous B-Studio if you have existing data, then test with an EDITOR account.
