const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

/**
 * Send an email through the Brevo v3 Transactional Email HTTPS API.
 * Works on Render Free tier (port 443) and requires no custom domain —
 * just a verified sender email in Brevo.
 */
const sendEmail = async ({ senderName = 'Docify', to, subject, text, html }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || '').trim();

  if (!apiKey || !senderEmail) {
    throw new Error('Email service is not configured. Missing BREVO_API_KEY or BREVO_SENDER_EMAIL.');
  }

  const recipients = (Array.isArray(to) ? to : [to]).map((email) => ({ email }));

  const response = await fetch(BREVO_API_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: recipients,
      subject,
      htmlContent: html,
      textContent: text,
    }),
    signal: AbortSignal.timeout(15000),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || `Brevo API error (${response.status}): ${response.statusText}`);
  }

  return data;
};

/**
 * Escape HTML special characters for safe interpolation inside email templates.
 */
const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Shared table-based HTML layout matching Docify's dark obsidian + cyan aesthetic.
 * Uses inline styles only for maximum compatibility across Gmail, Outlook, and Apple Mail.
 */
const renderEmailLayout = ({
  preheader = '',
  badgeText,
  title,
  greeting,
  introHtml,
  centerpieceHtml = '',
  secondaryHtml = '',
  footerNote = '',
}) => {
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #000000; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #A1A1AA; -webkit-font-smoothing: antialiased;">
  <!-- Hidden Inbox Preheader -->
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">
    ${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #000000; padding: 36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; background-color: #111111; border: 1px solid #262626; border-radius: 16px; overflow: hidden;">
          <!-- Top Cyan Accent Gradient Bar -->
          <tr>
            <td style="height: 3px; font-size: 0; line-height: 0; background-color: #06B6D4; background-image: linear-gradient(90deg, #06B6D4 0%, #22D3EE 50%, #0E7490 100%);">&nbsp;</td>
          </tr>

          <!-- Brand Header -->
          <tr>
            <td style="padding: 28px 32px 20px 32px; border-bottom: 1px solid #1F1F1F;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <span style="font-size: 24px; font-weight: 900; letter-spacing: -0.6px; color: #FAFAFA; font-family: 'Poppins', 'Segoe UI', Arial, sans-serif;">
                      Doc<span style="color: #22D3EE;">ify</span>
                    </span>
                    <span style="display: inline-block; margin-left: 8px; padding: 3px 8px; font-size: 10px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #22D3EE; background-color: #082F49; border: 1px solid #0E7490; border-radius: 999px; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; vertical-align: middle;">
                      AI Suite
                    </span>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display: inline-block; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #A1A1AA; font-family: 'SFMono-Regular', Consolas, Menlo, monospace;">
                      ${escapeHtml(badgeText)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 32px 32px 28px 32px;">
              <h1 style="margin: 0 0 12px 0; font-size: 24px; font-weight: 800; line-height: 1.25; letter-spacing: -0.4px; color: #FAFAFA; font-family: 'Poppins', 'Segoe UI', Arial, sans-serif;">
                ${escapeHtml(title)}
              </h1>

              <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 1.65; color: #D4D4D8;">
                ${greeting}
              </p>

              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.65; color: #A1A1AA;">
                ${introHtml}
              </p>

              ${centerpieceHtml}

              ${secondaryHtml}

              <!-- Security Note Box -->
              ${
                footerNote
                  ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 24px;">
                      <tr>
                        <td style="padding: 14px 16px; background-color: #0A0A0A; border: 1px solid #262626; border-left: 3px solid #06B6D4; border-radius: 10px; font-size: 12px; line-height: 1.55; color: #A1A1AA;">
                          ${footerNote}
                        </td>
                      </tr>
                    </table>`
                  : ''
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 32px; background-color: #0A0A0A; border-top: 1px solid #1F1F1F;">
              <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #71717A;">
                One Platform. End-to-End Document &amp; Data Intelligence.
              </p>
              <p style="margin: 0; font-size: 11px; color: #52525B;">
                &copy; ${year} Docify AI Suite &middot; Automated message, please do not reply directly.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

/**
 * Reusable OTP display block for registration and password reset emails.
 */
const renderOtpBox = (otp) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 8px 0 20px 0;">
    <tr>
      <td align="center" style="padding: 26px 20px; background-color: #050505; border: 1px solid #0E7490; border-radius: 14px;">
        <div style="font-size: 11px; font-weight: 700; letter-spacing: 1.6px; text-transform: uppercase; color: #71717A; margin-bottom: 10px; font-family: 'SFMono-Regular', Consolas, Menlo, monospace;">
          One-Time Verification Code
        </div>
        <div style="font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #22D3EE; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; padding-left: 10px;">
          ${escapeHtml(otp)}
        </div>
        <div style="margin-top: 14px;">
          <span style="display: inline-block; padding: 4px 12px; font-size: 11px; font-weight: 600; color: #67E8F9; background-color: #082F49; border: 1px solid #155E75; border-radius: 999px;">
            Expires in 10 minutes
          </span>
        </div>
      </td>
    </tr>
  </table>
`;

/**
 * Send a welcome / registration confirmation email to a newly registered user.
 */
export const sendRegistrationEmail = async ({ to, name }) => {
  const safeName = escapeHtml(name || 'there');
  const safeEmail = escapeHtml(to);
  const clientUrl = (process.env.CLIENT_URL || '').trim().replace(/\/+$/, '');

  const featuresHtml = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 4px 0 20px 0;">
      <tr>
        <td style="padding: 12px 14px; background-color: #0A0A0A; border: 1px solid #262626; border-radius: 10px;">
          <div style="font-size: 13px; font-weight: 700; color: #FAFAFA; margin-bottom: 2px;">
            <span style="color: #22D3EE;">&#9679;</span>&nbsp;&nbsp;DocuMind
          </div>
          <div style="font-size: 12px; color: #A1A1AA;">Summarize PDFs, generate study notes, mind maps, quizzes &amp; flashcards.</div>
        </td>
      </tr>
      <tr><td style="height: 8px; font-size: 0; line-height: 0;">&nbsp;</td></tr>
      <tr>
        <td style="padding: 12px 14px; background-color: #0A0A0A; border: 1px solid #262626; border-radius: 10px;">
          <div style="font-size: 13px; font-weight: 700; color: #FAFAFA; margin-bottom: 2px;">
            <span style="color: #22D3EE;">&#9679;</span>&nbsp;&nbsp;DataInsight
          </div>
          <div style="font-size: 12px; color: #A1A1AA;">Analyze CSV &amp; Excel files with interactive charts and natural-language Q&amp;A.</div>
        </td>
      </tr>
      <tr><td style="height: 8px; font-size: 0; line-height: 0;">&nbsp;</td></tr>
      <tr>
        <td style="padding: 12px 14px; background-color: #0A0A0A; border: 1px solid #262626; border-radius: 10px;">
          <div style="font-size: 13px; font-weight: 700; color: #FAFAFA; margin-bottom: 2px;">
            <span style="color: #22D3EE;">&#9679;</span>&nbsp;&nbsp;SmartTools
          </div>
          <div style="font-size: 12px; color: #A1A1AA;">Merge, split, sign, watermark, convert &amp; optimize documents in seconds.</div>
        </td>
      </tr>
    </table>
  `;

  const ctaHtml = clientUrl
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 8px 0 4px 0;">
        <tr>
          <td align="center" style="border-radius: 10px; background-color: #06B6D4; background-image: linear-gradient(135deg, #06B6D4 0%, #0E7490 100%);">
            <a href="${escapeHtml(clientUrl)}" target="_blank" style="display: inline-block; padding: 13px 28px; font-size: 14px; font-weight: 700; color: #FFFFFF; text-decoration: none; border-radius: 10px;">
              Launch Docify Workspace &rarr;
            </a>
          </td>
        </tr>
      </table>`
    : '';

  const html = renderEmailLayout({
    preheader: `Welcome to Docify, ${name || 'there'}! Your account is ready.`,
    badgeText: 'Account Ready',
    title: 'Welcome to Docify',
    greeting: `Hi <strong style="color: #FAFAFA;">${safeName}</strong>,`,
    introHtml: `Your Docify account (<strong style="color: #22D3EE;">${safeEmail}</strong>) has been verified and created successfully. Here is what you can explore right away:`,
    centerpieceHtml: featuresHtml,
    secondaryHtml: ctaHtml,
    footerNote: 'If you did not create this account, please ignore this email or contact support immediately.',
  });

  return sendEmail({
    senderName: 'Docify',
    to,
    subject: 'Welcome to Docify — Account Created Successfully',
    text: `Hi ${name || 'there'},\n\nYour Docify account (${to}) has been created successfully. You can now sign in and start using DocuMind, DataInsight, and SmartTools.\n\n— The Docify Team`,
    html,
  });
};

/**
 * Send a 6-digit OTP email for password reset verification.
 */
export const sendPasswordResetOtpEmail = async ({ to, name, otp }) => {
  const safeName = escapeHtml(name || 'User');

  const html = renderEmailLayout({
    preheader: `${otp} is your Docify password reset verification code.`,
    badgeText: 'Security Code',
    title: 'Reset your password',
    greeting: `Hi <strong style="color: #FAFAFA;">${safeName}</strong>,`,
    introHtml: 'We received a request to reset the password for your Docify account. Enter the verification code below to continue:',
    centerpieceHtml: renderOtpBox(otp),
    footerNote: '<strong style="color: #FAFAFA;">Security tip:</strong> Never share this code with anyone. If you did not request a password reset, you can safely ignore this email — your password will remain unchanged.',
  });

  return sendEmail({
    senderName: 'Docify Security',
    to,
    subject: `${otp} is your Docify Password Reset OTP`,
    text: `Hi ${name || 'User'},\n\nYour Docify password reset OTP is: ${otp}\nThis code is valid for 10 minutes.\n\nIf you did not request this, please ignore this email.\n\n— The Docify Team`,
    html,
  });
};

/**
 * Send a 6-digit OTP email for new account registration verification.
 */
export const sendRegistrationOtpEmail = async ({ to, name, otp }) => {
  const safeName = escapeHtml(name || 'there');

  const html = renderEmailLayout({
    preheader: `${otp} is your Docify registration verification code.`,
    badgeText: 'Verify Email',
    title: 'Verify your email address',
    greeting: `Hi <strong style="color: #FAFAFA;">${safeName}</strong>,`,
    introHtml: 'Welcome to Docify! Enter the 6-digit verification code below on the registration page to activate your account:',
    centerpieceHtml: renderOtpBox(otp),
    footerNote: 'If you did not attempt to create a Docify account, you can safely ignore this email.',
  });

  return sendEmail({
    senderName: 'Docify',
    to,
    subject: `${otp} is your Docify Registration OTP`,
    text: `Hi ${name || 'there'},\n\nYour Docify registration OTP is: ${otp}\nThis code is valid for 10 minutes.\n\nIf you did not request this, please ignore this email.\n\n— The Docify Team`,
    html,
  });
};

export default {
  sendRegistrationEmail,
  sendRegistrationOtpEmail,
  sendPasswordResetOtpEmail,
};
