import nodemailer from "nodemailer";

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHtml(resetUrl, appName) {
  const safeUrl = escapeHtml(resetUrl);
  const safeName = escapeHtml(appName);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeName} — password reset</title>
</head>
<body style="margin:0;padding:0;background:#f4f1ec;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.5;color:#1a1614;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#fff;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:28px 24px;">
              <p style="margin:0 0 12px;font-size:16px;">Hello,</p>
              <p style="margin:0 0 20px;font-size:16px;">You asked to reset your password for <strong>${safeName}</strong>.</p>
              <p style="margin:0 0 8px;">
                <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;background:#9c2c12;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Reset my password</a>
              </p>
              <p style="margin:20px 0 0;font-size:14px;color:#6b635c;">If the link does not work, copy this URL:</p>
              <p style="margin:6px 0 0;font-size:13px;word-break:break-all;"><a href="${safeUrl}" style="color:#9c2c12;">${safeUrl}</a></p>
              <p style="margin:18px 0 0;font-size:14px;color:#6b635c;">This link expires in one hour. If you did not request this, ignore this email.</p>
              <hr style="border:none;border-top:1px solid #e0d9d0;margin:24px 0;" />
              <p style="margin:0;font-size:14px;color:#6b635c;"><strong style="color:#1a1614;">Français</strong><br />
              Bonjour,<br />
              Réinitialisation du mot de passe pour <strong>${safeName}</strong>.</p>
              <p style="margin:12px 0 0;">
                <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;background:#9c2c12;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Réinitialiser mon mot de passe</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Gmail / Google Workspace: use Nodemailer well-known `service: "gmail"` (same idea as `service: 'gmail'` + auth only).
 * Other providers: set SMTP_HOST (and SMTP_PORT / SMTP_SECURE as needed).
 */
function createTransport(user, pass) {
  const host = (process.env.SMTP_HOST || "").trim().toLowerCase();
  const useGmailPreset =
    !host || host === "smtp.gmail.com";

  if (useGmailPreset) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
  }

  const port = Number(process.env.SMTP_PORT || 587) || 587;
  const secure =
    port === 465 ||
    (process.env.SMTP_SECURE === "true" &&
      port !== 587 &&
      port !== 25 &&
      port !== 2525);

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: { user, pass },
  });
}

/**
 * @param {{ to: string; resetUrl: string; appName?: string }} opts
 * @returns {Promise<{ sent: boolean; skipped?: boolean; error?: string }>}
 */
export async function sendPasswordResetEmail({ to, resetUrl, appName = "Recipy" }) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    console.warn(
      "[password-reset] SMTP_USER / SMTP_PASS are not set — reset email was not sent."
    );
    return { sent: false, skipped: true };
  }

  const transporter = createTransport(user, pass);
  const from =
    process.env.SMTP_FROM || `"${appName}" <${user}>`;
  const subject =
    process.env.PASSWORD_RESET_EMAIL_SUBJECT || `${appName} — reset your password`;

  const html = buildHtml(resetUrl, appName);
  const text =
    `Hello,\n\nReset your ${appName} password (link expires in one hour):\n${resetUrl}\n\n` +
    `—\nBonjour,\n\nRéinitialisation ${appName} (lien valable une heure) :\n${resetUrl}\n`;

  try {
    const info = await transporter.sendMail({
      from,
      to: to.trim(),
      subject,
      html,
      text,
    });
    return { sent: true, id: info.messageId };
  } catch (err) {
    console.error("[password-reset] SMTP error:", err);
    return { sent: false, error: String(err?.message || err) };
  }
}
