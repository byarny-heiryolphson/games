/**
 * Google Apps Script for The Forge request Google Form ("The Forge: Request a design or print").
 * Emails the form owner every answer plus links to the uploaded photos.
 *
 * Setup (one time):
 *   1. Open the form in edit mode → ⋮ menu → "Apps Script".
 *   2. Replace the code with this file and click Save.
 *   3. Choose "setup" in the function dropdown → Run → approve the permissions.
 *
 * Your address is never written here or shown to visitors:
 * the email goes to the Google account that ran setup().
 * Reply-To is set to the visitor's email, so clicking Reply answers them.
 */

function setup() {
  const form = FormApp.getActiveForm();
  // Remove old triggers so running setup twice doesn't send duplicate emails.
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onRequest').forForm(form).onFormSubmit().create();
}

function onRequest(e) {
  const response = e.response;
  const respondent = response.getRespondentEmail(); // needs Settings → "Collect email addresses"
  const rows = [];
  let summary = '';

  response.getItemResponses().forEach(ir => {
    const item = ir.getItem();
    const title = item.getTitle();
    let value = ir.getResponse();
    let html;

    if (item.getType() === FormApp.ItemType.FILE_UPLOAD) {
      const ids = value || [];
      html = ids.map((id, i) =>
        `<a href="https://drive.google.com/open?id=${encodeURIComponent(id)}">Photo ${i + 1}</a>`
      ).join(' &middot; ') || '(none)';
      value = ids.length + ' file(s)';
    } else {
      if (Array.isArray(value)) value = value.join(', ');
      html = escapeHtml(String(value)).replace(/\n/g, '<br>');
    }

    if (!summary && /describ|what/i.test(title)) summary = String(value).slice(0, 60);
    rows.push(`<tr><td style="padding:6px 12px;font-weight:600;vertical-align:top">${escapeHtml(title)}</td>` +
              `<td style="padding:6px 12px">${html}</td></tr>`);
  });

  const message = {
    to: Session.getEffectiveUser().getEmail(),
    subject: 'Forge request' + (summary ? ': ' + summary : ''),
    htmlBody: `<p>New Forge request${respondent ? ' from ' + escapeHtml(respondent) : ''}:</p>` +
              `<table style="border-collapse:collapse">${rows.join('')}</table>` +
              `<p><a href="${FormApp.getActiveForm().getEditUrl()}#responses">All responses</a></p>`,
  };
  if (respondent) message.replyTo = respondent;
  MailApp.sendEmail(message);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
