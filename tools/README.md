# Tools

Helper files that aren't part of the website itself.

## google-form-notify.gs

A Google Apps Script for The Forge request form ("The Forge: Request a design or print").
It runs inside Google Forms, not on this site. On each submission it emails the form owner every answer, with links to the uploaded photos. Reply-To is set to the visitor's email.

The copy that actually runs lives in the form's Apps Script editor. After you change this file, paste it in there again.

**Setup (one time):**
1. Open the form in edit mode → ⋮ menu → **Apps Script**.
2. Replace the code with `google-form-notify.gs` and click **Save**.
3. Choose `setup` in the function dropdown → **Run** → approve the permissions.
4. Make sure **Settings → Responses → Collect email addresses** is set to **Verified**.

The script contains no email address or keys: it sends to whichever Google account ran `setup`.
