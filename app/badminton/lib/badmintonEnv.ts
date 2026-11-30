/**
 * Environment checklist (Badminton Club Finance):
 * - BADMINTON_SPREADSHEET_ID - Google Spreadsheet ID (tabs created on first run)
 * Reuse existing GOOGLE_SERVICE_ACCOUNT_EMAIL + GOOGLE_PRIVATE_KEY for Sheets API.
 */

export function getBadmintonSpreadsheetId(): string {
  const id =
    process.env.BADMINTON_SPREADSHEET_ID?.trim() ||
    process.env.GOOGLE_SHEET_ID?.trim() ||
    '';
  if (!id) {
    throw new Error('Missing BADMINTON_SPREADSHEET_ID environment variable');
  }
  return id;
}

/** Admin login for the badminton pages. Override both via env in production. */
export function getBadmintonAdminUsername(): string {
  return process.env.BADMINTON_ADMIN_USERNAME?.trim() || 'admin';
}

export function getBadmintonAdminPassword(): string {
  return process.env.BADMINTON_PASSWORD?.trim() || 'badminton123';
}

export function getBadmintonSessionSecret(): string {
  return (
    process.env.BADMINTON_SESSION_SECRET?.trim() ||
    process.env.BADMINTON_PASSWORD?.trim() ||
    'badminton-dev-secret-change-me'
  );
}
