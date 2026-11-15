// Input checks used by the Upload screen.

// ---- presentations ----------------------------------------------------------

const PRESENTATION_EXTENSIONS = ['.ppt', '.pptx', '.pdf'];

// Checks the file name's extension. (Phones don't always report the type
// reliably, so the extension is the safer check.)
export function isPresentationFile(name = '') {
  const lower = String(name).trim().toLowerCase();
  return PRESENTATION_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

// ---- exercise links ---------------------------------------------------------

const FORMS_HOSTS = [
  'forms.gle', // Google Forms short links
  'forms.office.com', // Microsoft Forms
  'forms.microsoft.com', // Microsoft Forms (older)
  'forms.cloud.microsoft', // Microsoft Forms (newer domain)
];

// Returns { ok: true, url } or { ok: false, error }.
// Only https links on the hosts above, or docs.google.com/forms..., are accepted.
export function validateFormsLink(input) {
  const text = String(input ?? '').trim();
  if (!text) return { ok: false, error: 'Paste a link to a Google Forms or Microsoft Forms form.' };

  // https://<host><optional path/query>, no spaces
  const match = text.match(/^https:\/\/([^/?#\s]+)(\/[^\s]*)?$/i);
  if (!match) return { ok: false, error: 'Enter a full link starting with https://' };

  const host = match[1].toLowerCase();
  const path = match[2] || '/';
  const isGoogleForm = host === 'docs.google.com' && /^\/forms(\/|\?|#|$)/i.test(path);

  if (FORMS_HOSTS.includes(host) || isGoogleForm) return { ok: true, url: text };
  return { ok: false, error: 'Only Google Forms and Microsoft Forms links are accepted.' };
}
